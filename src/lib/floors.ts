/** Two tones per floor: what it's laid with, and its joints. */
export const FLOORS: Record<string, { base: string; joint: string; size: [number, number]; d: string; fill?: string }> = {
  wood: { base: '#efdcb6', joint: '#d8bd8b', size: [200, 100], d: 'M0 0H200M0 25H200M0 50H200M0 75H200M60 0V25M160 25V50M20 50V75M120 75V100' },
  parquet: { base: '#e6cda2', joint: '#cfae78', size: [50, 50], d: 'M0 0H50V50M0 0V50M0 12.5H25M0 25H50M0 37.5H25M25 0V50M37.5 0V25M12.5 25V50M25 37.5H50' },
  tile: { base: '#edf2ef', joint: '#c9d8d5', size: [50, 50], d: 'M0 0H50M0 0V50' },
  checker: { base: '#f4f0e5', joint: '#e2dccd', size: [50, 50], d: '', fill: 'M0 0H25V25H0ZM25 25H50V50H25Z' },
  stone: { base: '#e4e0d5', joint: '#c5bfae', size: [200, 100], d: 'M0 0H200M0 50H200M70 0V50M150 0V50M30 50V100M110 50V100M180 50V100' },
  concrete: { base: '#dcddd9', joint: '#c3c6c2', size: [100, 100], d: 'M0 100L100 0M12 30h1M62 14h1M80 66h1M34 78h1M48 46h1' },
  pool: { base: '#bfe0e6', joint: '#8fc3cf', size: [100, 50], d: 'M0 14q12.5 -9 25 0t25 0t25 0t25 0M-25 39q12.5 -9 25 0t25 0t25 0t25 0t25 0' },
  // The island's. The last two aren't ground: nobody can be there.
  sand: { base: '#f0e1b7', joint: '#d3bc85', size: [100, 100], d: 'M14 22h1M46 10h1M82 34h1M30 62h1M64 80h1M92 72h1M8 92h1M55 45h1' },
  sea: { base: '#9fd0d8', joint: '#e4f3f3', size: [100, 50], d: 'M0 14q12.5 -9 25 0t25 0t25 0t25 0M-25 39q12.5 -9 25 0t25 0t25 0t25 0t25 0' },
  rocks: { base: '#b9b6ac', joint: '#7f7c72', size: [100, 100], d: 'M8 60L22 30L48 22L66 44L60 74L30 84ZM22 30L40 52L60 74M40 52L48 22M66 44L88 34L96 60L78 84L60 74' },
  grass: { base: '#d3dfb8', joint: '#a3b880', size: [100, 100], d: 'M18 30l-4 -10M18 30v-13M18 30l4 -10M68 74l-4 -10M68 74v-13M68 74l4 -10M80 22l-3 -7M80 22l3 -7M34 84l-3 -7M34 84l3 -7' },
  red: { base: '#ecc7ba', joint: '#dba594', size: [50, 50], d: 'M25 8L42 25L25 42L8 25Z M25 20L30 25L25 30L20 25Z' },
  green: { base: '#cddbc1', joint: '#adc39d', size: [50, 50], d: 'M0 0L50 50M50 0L0 50' },
  blue: { base: '#c9d8e3', joint: '#a6bdce', size: [50, 50], d: 'M25 25m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0' },
  plum: { base: '#e2ccd6', joint: '#cba9b9', size: [34, 50], d: 'M0 0V50M17 0V50' },
};
