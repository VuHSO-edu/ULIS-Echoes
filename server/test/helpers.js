import { createApp } from '../src/app.js';
import { createStore } from '../src/store.js';
import { config as defaultConfig } from '../src/config.js';

/**
 * Fixture test: app Express với SQLite in-memory mới cho từng test.
 * `boot` cho phép test đăng ký route "thử" trước terminal 404/error handler.
 * `overrides` cho phép đè config (vd: otp.ttlMs ngắn để test hết hạn nhanh) —
 * merge nông với default, riêng `otp` merge sâu để giữ các trường còn lại.
 */
export function createTestApp(boot, overrides = {}) {
  const db = createStore({ path: ':memory:' });
  const config = {
    ...defaultConfig,
    ...overrides,
    otp: { ...defaultConfig.otp, ...(overrides.otp || {}) },
  };
  const app = createApp({ db, config, boot });
  return { app, db };
}
