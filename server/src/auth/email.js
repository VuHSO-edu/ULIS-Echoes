/**
 * Transport email — ticket 11 (auth OTP).
 *
 * - Khi SMTP đã cấu hình (SMTP_HOST + SMTP_USER) → gửi qua nodemailer thật.
 * - Khi CHƯA cấu hình (dev/test — .env.example): KHÔNG gửi mail thật; mã OTP được
 *   in ra console server + lưu vào "mailbox ảo" trong bộ nhớ để test/dev đọc qua
 *   `getLastOtp()` (transport email giả theo spec — không phụ thuộc mail server).
 */
import nodemailer from 'nodemailer';

/** Mailbox ảo: email → danh sách OTP đã "gửi" (chỉ dev/test). */
const fakeMailbox = new Map();

/**
 * "Gửi" OTP. Luôn trả về Promise (không ném — nếu gửi thật lỗi thì log, không chặn luồng).
 */
export function sendOtpEmail({ to, otp, config }) {
  if (config.smtp.configured) {
    const transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      auth: config.smtp.user
        ? { user: config.smtp.user, pass: config.smtp.pass }
        : undefined,
    });
    return transporter
      .sendMail({
        from: config.smtp.from,
        to,
        subject: 'Sắc Việt — mã đăng nhập của bạn',
        text: `Mã đăng nhập của bạn là: ${otp}\nMã hết hạn sau 10 phút.`,
      })
      .catch((err) => {
        console.error('[sac-viet] Gửi mail thất bại:', err.message);
      });
  }

  // Transport giả (dev/test): log console + lưu mailbox để getLastOtp đọc.
  console.log(`[sac-viet][OTP] ${to}: ${otp}`);
  const arr = fakeMailbox.get(to) || [];
  arr.push(otp);
  fakeMailbox.set(to, arr);
  return Promise.resolve();
}

/**
 * Lấy OTP gần nhất đã "gửi" cho email (chỉ có khi transport giả hoạt động —
 * tức SMTP chưa cấu hình). Dùng trong test + tiện ích dev.
 */
export function getLastOtp(to) {
  const arr = fakeMailbox.get(to);
  return arr && arr.length ? arr[arr.length - 1] : undefined;
}

/** Xóa mailbox ảo (dọn giữa các test). */
export function clearFakeMailbox(to) {
  if (to) fakeMailbox.delete(to);
  else fakeMailbox.clear();
}
