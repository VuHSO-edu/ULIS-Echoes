import axios, { AxiosError } from 'axios';

/**
 * Lớp gọi API — axios instance trỏ tới backend qua proxy dev `/api`.
 * Mọi response dùng chung envelope server: { ok: true, data } | { ok: false, error: {...} }.
 */
export const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  withCredentials: true,
});

export interface ApiErrorBody {
  code: string;
  message: string;
  detail?: unknown;
}

/** Hàm unwrap envelope — trả `data` hoặc ném `HttpError` chứa body lỗi. */
export class ApiError extends Error {
  code: string;
  status: number;
  detail?: unknown;

  constructor(status: number, body: ApiErrorBody) {
    super(body.message || 'Đã có lỗi xảy ra.');
    this.name = 'ApiError';
    this.code = body.code || 'INTERNAL';
    this.status = status;
    this.detail = body.detail;
  }
}

type Envelope<T> = { ok: true; data: T } | { ok: false; error: ApiErrorBody };

async function unwrap<T>(promise: Promise<{ status: number; data: Envelope<T> }>): Promise<T> {
  const response = await promise;
  const body = response.data;
  if (body.ok) return body.data;
  throw new ApiError(response.status, body.error);
}

export const http = {
  get<T>(url: string, config?: Parameters<typeof api.get>[1]): Promise<T> {
    return unwrap<T>(api.get<Envelope<T>>(url, config));
  },
  post<T>(url: string, data?: unknown, config?: Parameters<typeof api.post>[2]): Promise<T> {
    return unwrap<T>(api.post<Envelope<T>>(url, data, config));
  },
  put<T>(url: string, data?: unknown, config?: Parameters<typeof api.put>[2]): Promise<T> {
    return unwrap<T>(api.put<Envelope<T>>(url, data, config));
  },
  patch<T>(url: string, data?: unknown, config?: Parameters<typeof api.patch>[2]): Promise<T> {
    return unwrap<T>(api.patch<Envelope<T>>(url, data, config));
  },
  delete<T>(url: string, config?: Parameters<typeof api.delete>[1]): Promise<T> {
    return unwrap<T>(api.delete<Envelope<T>>(url, config));
  },
};

/** Lỗi mạng/hạ tầng (không phải envelope) → gói gọn để UI dùng chung. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (axios.isAxiosError(error)) {
    const err = error as AxiosError<{ error?: ApiErrorBody }>;
    const status = err.response?.status ?? 0;
    const body = err.response?.data?.error;
    if (body) return new ApiError(status, body);
    return new ApiError(status, { code: 'NETWORK', message: 'Không kết nối được máy chủ.' });
  }
  return new ApiError(0, { code: 'UNKNOWN', message: 'Đã có lỗi xảy ra.' });
}
