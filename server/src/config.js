import 'dotenv/config';

const bool = (v, def = false) => (v === undefined ? def : String(v).toLowerCase() === 'true');

/**
 * Cấu hình môi trường. Mọi giá trị có mặc định an toàn cho dev.
 */
export const config = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  isDev: (process.env.NODE_ENV || 'development') === 'development',

  database: {
    // Dev/prod dùng file .db; test gọi createStore({ path: ':memory:' }) trực tiếp.
    path: process.env.DATABASE_PATH || 'data/sacviet.db',
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-change-me',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  otp: {
    ttlMs: 10 * 60 * 1000, // 10 phút
    resendAfterMs: 60 * 1000, // gửi lại sau 60s
    maxAttempts: 5, // chặn brute-force
    lockoutMs: 5 * 60 * 1000, // sau khi đủ 5 lần sai: khóa cấp mã mới 5 phút
  },

  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    secure: bool(process.env.SMTP_SECURE, false),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.MAIL_FROM || 'Sắc Việt <no-reply@sacviet.local>',
    configured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER),
  },

  cors: {
    origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  },

  cookie: {
    secure: bool(process.env.COOKIE_SECURE, false),
  },
};
