export const ENDPOINTS = {
  reset: '/api/test/reset',
  login: '/api/login',
  discount: (id: string) => `/api/invoices/${id}/discount`,
  pay: (id: string) => `/api/invoices/${id}/pay`,
} as const;
