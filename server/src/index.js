import { createStore } from './store.js';
import { createApp } from './app.js';
import { config } from './config.js';
import { bootAuth } from './auth/auth.js';
import { bootCatalog } from './content/catalog.js';
import { bootItem } from './content/item.js';
import { bootScripts } from './content/scripts.js';
import { bootSearch } from './content/search.js';
import { bootLibrary } from './library/library.js';
import { bootCommunity } from './community/community.js';
import { bootPartners } from './partners/partners.js';

// Dev/prod dùng DB file (ticket 3 sẽ seed); test dùng ':memory:' qua createStore riêng.
const db = createStore({ path: config.database.path });
// Auth trước (đăng ký authUser để mọi route gating nhận req.user) rồi nội dung.
const app = createApp({
  db,
  config,
  boot: (a) => {
    bootAuth(a);
    bootCatalog(a);
    bootItem(a);
    bootScripts(a);
    bootSearch(a);
    bootLibrary(a);
    bootCommunity(a);
    bootPartners(a);
  },
});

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
