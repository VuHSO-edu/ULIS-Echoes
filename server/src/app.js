import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { config as defaultConfig } from './config.js';
import { ok, fail } from './lib/envelope.js';
import { HttpError } from './lib/errors.js';

/**
 * Factory tạo Express app — KHÔNG listen, nên test (supertest) gọi trực tiếp
 * được với SQLite in-memory. Các ticket sau đăng ký route của mình qua `boot`.
 *
 * @param {object}   opts
 * @param {object}   [opts.db]      DatabaseSync (bắt buộc khi mount các route cần DB)
 * @param {object}   [opts.config]  Cấu hình (mặc định: config.js)
 * @param {Function} [opts.boot]    (app) => void — đăng ký route giữa middleware chung và 404/error
 */
export function createApp({ db, config = defaultConfig, boot } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('config', config);
  if (db) app.set('db', db);

  app.use(express.json());
  app.use(cookieParser());
  app.use(cors({ origin: config.cors.origin, credentials: true }));

  // Đường health luôn có — ticket 1
  app.get('/api/health', (req, res) => {
    ok(res, {
      status: 'ok',
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      env: config.nodeEnv,
    });
  });

  // Route của từng ticket
  if (typeof boot === 'function') boot(app);

  // Phục vụ frontend SPA khi chạy production (trong container hoặc sau build)
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const staticDir = [
    path.resolve(__dirname, '../public'),
    path.resolve(__dirname, '../../client/dist'),
  ].find((dir) => fs.existsSync(path.join(dir, 'index.html')));

  if (staticDir) {
    app.use(express.static(staticDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(staticDir, 'index.html'));
    });
  }

  // Mọi request chưa khớp route → 404 theo envelope
  app.use((req, res, next) => {
    next(new HttpError(404, 'NOT_FOUND', `Không tìm thấy: ${req.method} ${req.path}`));
  });

  // Error handler tập trung cuối cùng
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    fail(res, err);
  });

  return app;
}
