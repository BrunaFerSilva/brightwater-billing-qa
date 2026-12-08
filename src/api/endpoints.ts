/**
 * Single place for API paths, discovered with the browser Network tab (black box).
 * Authentication is a cookie session (bw_session, httpOnly) set by POST /api/login.
 */
export const ENDPOINTS = {
  reset: '/api/test/reset',
  login: '/api/login',
  invoices: '/api/invoices',
  invoice: (id: string) => `/api/invoices/${id}`,
  discount: (id: string) => `/api/invoices/${id}/discount`, // POST apply, DELETE remove
  pay: (id: string) => `/api/invoices/${id}/pay`,
} as const;
