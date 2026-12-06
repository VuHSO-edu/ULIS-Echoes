import { http, type ApiError } from './api';

// Re-export cho tầng UI dùng chung (unwrap lỗi envelope → ApiError).
export { ApiError };

/**
 * Partners API client (ticket 27 · §6.17/§7.9) — form "Đồng hành cùng dự án"
 * (CTA cuối landing). CÔNG KHAI (không cần login — join project, không phải
 * tài khoản). Đồng bộ với `POST /api/partners` ticket 27: họ tên bắt buộc ·
 * email bắt buộc + đúng định dạng · vai trò trong đúng 5 giá trị spec ·
 * lời nhắn ≤500 (chỉ ghi nhận, không gửi email thật — US70).
 */

/** Lời nhắn/đề xuất tối đa 500 ký tự (spec §15 — đồng bộ server). */
export const PARTNER_MESSAGE_MAX = 500;

/** Đúng 5 giá trị vai trò spec (US35) — UI hiện nhãn dịch theo locale. */
export const PARTNER_ROLE_CODES = [
  'nguoi-dung-thu',
  'dong-gop-noi-dung',
  'kiem-tra-ban-dich',
  'huong-dan-vien-du-lich',
  'khac',
] as const;

export type PartnerRole = (typeof PARTNER_ROLE_CODES)[number];

export interface PartnerRecord {
  id: number;
  fullName: string;
  email: string;
  role: PartnerRole;
  message: string;
  createdAt: string;
}

export interface PartnerInput {
  fullName: string;
  email: string;
  role: PartnerRole;
  message: string;
}

/** POST /api/partners — ghi nhận đăng ký đồng hành (công khai; US35–36). */
export function submitPartner(input: PartnerInput): Promise<{ partner: PartnerRecord }> {
  return http.post<{ partner: PartnerRecord }>('/partners', {
    fullName: input.fullName,
    email: input.email,
    role: input.role,
    message: input.message,
  });
}
