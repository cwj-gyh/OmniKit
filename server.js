import { loadConfig } from './src/config.js';
import { createAppServer } from './src/app.js';

const config = loadConfig(process.env);
const instance = createAppServer(config);

const address = await instance.listen(config.port, config.host);
const shownHost = config.host === '0.0.0.0' || config.host === '::' ? 'localhost' : config.host;
console.log(`[cliprelay] 服务已启动: http://${shownHost}:${address.port}`);
console.log(`[cliprelay] 数据目录: ${config.dataDir}`);

function runCleanupSafely() {
  try {
    const { removedItems, removedRooms } = instance.runCleanup();
    if (removedItems.length > 0 || removedRooms.length > 0) {
      console.log(
        `[cliprelay] 清理完成: 删除 ${removedItems.length} 条过期内容，${removedRooms.length} 个空闲房间`,
      );
    }
  } catch (err) {
    console.error('[cliprelay] 清理任务失败:', err);
  }
}

runCleanupSafely();
const cleanupTimer = setInterval(runCleanupSafely, config.cleanupIntervalMs);
cleanupTimer.unref();

let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`[cliprelay] 收到 ${signal}，正在关闭...`);
  clearInterval(cleanupTimer);
  try {
    await instance.close();
  } finally {
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
