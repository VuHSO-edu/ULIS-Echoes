import { createApp } from '../src/app.js';
import { createStore } from '../src/store.js';

/**
 * Fixture test: app Express với SQLite in-memory mới cho từng test.
 * `boot` cho phép test đăng ký route "thử" trước terminal 404/error handler.
 */
export function createTestApp(boot) {
  const db = createStore({ path: ':memory:' });
  const app = createApp({ db, boot });
  return { app, db };
}
