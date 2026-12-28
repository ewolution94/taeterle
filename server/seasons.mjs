// The seasons' doors. A season is closed to everybody, open with a code, or open to all, and Dashboard says
// which (public/ewo.config.json: `island`, `islandCode`). The page is told which of the three it is and never
// the code: `inject` writes Dashboard's values into the page the way Folio's config-server does, without it.
//
//   POST /api/season {"code": "…"}  →  200 {"season": "island"} when it's right, 403 when it isn't,
//                                      (with what the door is: `code`, or `closed` without one),
//                                      429 after ten wrong ones in ten minutes from one address
//
// What's behind the door is a game, not a secret (the repo is public): the code keeps a season out of the way
// of people who haven't been told about it.

import { createHash, timingSafeEqual } from 'node:crypto';

const TRIES = 10;
const WINDOW = 10 * 60_000;
const MOST = 5000;

/** Typed on a phone: capitals, spaces and hyphens don't matter. */
export const plain = (code) => String(code ?? '').normalize('NFKC').toLowerCase().replace(/[\s\-–]/g, '');
const digest = (text) => createHash('sha256').update(text).digest();

/** The body of a small request, or null when it's too long or not JSON. */
async function read(req) {
  let text = '';
  for await (const chunk of req) {
    text += chunk;
    if (text.length > 500) return null;
  }
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** @param {{config: {get(): {values: Record<string, any>}}, code?: string, now?: () => number}} options `code`: used while Dashboard has none (local tests) */
export function createSeasons({ config, code: fallback = '', now = Date.now }) {
  /** Wrong tries by address: how many, and since when. */
  const wrong = new Map();
  const code = () => plain(config.get().values.islandCode) || plain(fallback);
  const state = () => (config.get().values.island === true ? 'open' : code() ? 'code' : 'closed');

  return {
    state,
    inject(html) {
      const { islandCode: _, ...values } = config.get().values;
      const json = JSON.stringify({ ...values, island: state() }).replace(/</g, '\\u003c');
      return html.replace(/<head(\s[^>]*)?>/i, (head) => `${head}\n    <script type="application/json" id="ewo-config">${json}</script>`);
    },
    async handle(req, res) {
      if (new URL(req.url, 'http://localhost').pathname !== '/api/season') return false;
      const answer = (status, body = {}) => {
        res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(body));
        return true;
      };
      if (req.method !== 'POST') return answer(405);
      const from = req.headers['cf-connecting-ip'] ?? req.socket.remoteAddress ?? '';
      const at = now();
      for (const [key, entry] of wrong) if (at - entry.since > WINDOW || wrong.size > MOST) wrong.delete(key);
      if ((wrong.get(from)?.count ?? 0) >= TRIES) return answer(429);
      const body = await read(req);
      const right = code();
      if (state() === 'open' || (right && timingSafeEqual(digest(plain(body?.code)), digest(right)))) return answer(200, { season: 'island' });
      const entry = wrong.get(from) ?? { count: 0, since: at };
      entry.count++;
      wrong.set(from, entry);
      return answer(403, { door: state() });
    },
  };
}
