import { http, ApiError, toApiError } from './api';

// Re-export cho tầng UI dùng chung (unwrap lỗi envelope → ApiError).
export { ApiError, toApiError };

/**
 * API auth (ticket 11–12) — các hàm typed trả thẳng `data` (envelope đã unwrap),
 * lỗi → ném `ApiError` (code: OTP_INVALID / OTP_EXPIRED / RESEND_TOO_SOON … ).
 * Session = cookie httpOnly `sacviet_session` (axios withCredentials — lib/api.ts).
 */
export interface User {
  id: number;
  email: string;
  displayName: string;
  isDemo: boolean;
}

/** POST request-otp — 200 (đã gửi) hoặc chưa đủ 60s (RESEND_TOO_SOON kèm detail.resendAfter). */
export interface OtpState {
  email: string;
  pending: boolean;
  otpExpiresIn: number;
  resendAfter: number;
}

/** GET /auth/pending — reload-recovery (US68): OTP+email còn hiệu lực không. */
export interface PendingState {
  pending: boolean;
  otpExpiresIn?: number;
  resendAfter?: number;
}

/** User hiện tại từ cookie (null khi guest) — phục hồi session khi load lại. */
export function fetchMe(): Promise<{ user: User | null }> {
  return http.get<{ user: User | null }>('/auth/me');
}

export function requestOtp(email: string): Promise<OtpState> {
  return http.post<OtpState>('/auth/request-otp', { email });
}

export function fetchPending(email: string): Promise<PendingState> {
  return http.get<PendingState>('/auth/pending', { params: { email } });
}

export function verifyOtp(email: string, code: string): Promise<{ user: User }> {
  return http.post<{ user: User }>('/auth/verify-otp', { email, code });
}

/** CHỈ dev (server trả 404 ngoài development — US40). */
export function loginDemo(): Promise<{ user: User }> {
  return http.post<{ user: User }>('/auth/login-demo');
}

export function logout(): Promise<{ loggedOut: boolean }> {
  return http.post<{ loggedOut: boolean }>('/auth/logout');
}

export function updateDisplayName(displayName: string): Promise<{ user: User }> {
  return http.patch<{ user: User }>('/auth/me', { displayName });
}
