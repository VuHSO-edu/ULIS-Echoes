import { createStore } from './store.js';
import { createApp } from './app.js';
import { config } from './config.js';
import { bootCatalog } from './content/catalog.js';

// Dev/prod dùng DB file (ticket 3 sẽ seed); test dùng ':memory:' qua createStore riêng.
const db = createStore({ path: config.database.path });
const app = createApp({ db, config, boot: bootCatalog });

const server = app.listen(config.port, () => {
  console.log(`[sac-viet] API sẵn sàng tại http://localhost:${config.port} (${config.nodeEnv})`);
});

// Dừng sạch khi nhận tín hiệu tắt
for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    server.close(() => {
      db.close();
      process.exit(0);
    });
  });
}
