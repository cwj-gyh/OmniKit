import path from 'node:path';

const KB = 1024;
const MB = 1024 * KB;
const DAY_MS = 24 * 60 * 60 * 1000;

function positiveInt(raw, fallback) {
  if (raw === undefined || raw === '') return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.floor(n);
}

export function loadConfig(env = process.env) {
  return {
    port: positiveInt(env.PORT, 3000),
    host: env.HOST || '0.0.0.0',
    dataDir: path.resolve(env.DATA_DIR || 'data'),
    maxFileBytes: positiveInt(env.MAX_FILE_MB, 20) * MB,
    maxTextBytes: positiveInt(env.MAX_TEXT_KB, 256) * KB,
    maxItemsPerRoom: positiveInt(env.MAX_ITEMS_PER_ROOM, 50),
    itemTtlMs: positiveInt(env.ITEM_TTL_DAYS, 7) * DAY_MS,
    roomIdleTtlMs: positiveInt(env.ROOM_IDLE_TTL_DAYS, 30) * DAY_MS,
    cleanupIntervalMs: positiveInt(env.CLEANUP_INTERVAL_MS, 10 * 60 * 1000),
  };
}
