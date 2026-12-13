const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function getToken(): string | null {
  return localStorage.getItem('bookora_token');
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem('bookora_token', token);
  else localStorage.removeItem('bookora_token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  // Auth
  register: (body: { fullName: string; email: string; password: string; phone?: string }) =>
    request<{ user: any; token: string }>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    request<{ user: any; token: string }>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request<{ message: string }>('/auth/logout', { method: 'POST' }),
  me: () => request<{ user: any }>('/auth/me'),
  updateProfile: (body: { fullName: string; phone?: string; bio?: string }) =>
    request<{ user: any }>('/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),
  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    request<{ message: string }>('/auth/change-password', { method: 'PUT', body: JSON.stringify(body) }),
  forgotPassword: (email: string) =>
    request<{ message: string }>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (body: { token: string; newPassword: string }) =>
    request<{ message: string }>('/auth/reset-password', { method: 'POST', body: JSON.stringify(body) }),

  // Books & Categories
  getHome: () => request<any>('/books/home'),
  getBooks: (params: Record<string, string | number | undefined>) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') sp.set(k, String(v));
    });
    return request<any>(`/books?${sp.toString()}`);
  },
  getBookDetails: (idOrSlug: string) => request<any>(`/books/${idOrSlug}`),
  getPreviewUrl: (bookId: number) => `${API_BASE}/books/${bookId}/preview`,
  submitReview: (bookId: number, body: { rating: number; comment: string }) =>
    request<{ message: string }>(`/books/${bookId}/reviews`, { method: 'POST', body: JSON.stringify(body) }),
  getCategories: () => request<{ categories: any[] }>('/categories'),

  // Cart & Wishlist
  getCart: (coupon?: string) => request<any>(`/cart${coupon ? `?coupon=${encodeURIComponent(coupon)}` : ''}`),
  addToCart: (bookId: number) => request<any>('/cart', { method: 'POST', body: JSON.stringify({ bookId }) }),
  removeFromCart: (bookId: number) => request<any>(`/cart/${bookId}`, { method: 'DELETE' }),
  getWishlist: () => request<{ items: any[] }>('/wishlist'),
  toggleWishlist: (bookId: number) => request<{ wishlisted: boolean }>('/wishlist/toggle', { method: 'POST', body: JSON.stringify({ bookId }) }),

  // Orders & Razorpay
  createCheckout: (couponCode?: string) =>
    request<any>('/orders/create-checkout', { method: 'POST', body: JSON.stringify({ couponCode }) }),
  verifyPayment: (body: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) =>
    request<any>('/orders/verify-payment', { method: 'POST', body: JSON.stringify(body) }),
  reportPaymentFailure: (body: { razorpay_order_id?: string; reason?: string }) =>
    request<any>('/orders/payment-failed', { method: 'POST', body: JSON.stringify(body) }),
  getMyOrders: () => request<{ orders: any[] }>('/orders/my-orders'),

  // Digital Library
  getLibrary: (shelf?: string) => request<any>(`/library${shelf ? `?shelf=${encodeURIComponent(shelf)}` : ''}`),
  getStreamUrl: (bookId: number) => `${API_BASE}/library/${bookId}/stream`,
  getDownloadUrl: (bookId: number) => `${API_BASE}/library/${bookId}/download`,
  saveProgress: (bookId: number, lastPage: number, totalPages: number) =>
    request<any>(`/library/${bookId}/progress`, { method: 'PUT', body: JSON.stringify({ lastPage, totalPages }) }),
  updateShelf: (bookId: number, shelfName: string) =>
    request<any>(`/library/${bookId}/shelf`, { method: 'PUT', body: JSON.stringify({ shelfName }) }),
  getBookmarks: (bookId: number) => request<{ bookmarks: any[] }>(`/library/${bookId}/bookmarks`),
  addBookmark: (bookId: number, pageNumber: number, note?: string) =>
    request<any>(`/library/${bookId}/bookmarks`, { method: 'POST', body: JSON.stringify({ pageNumber, note }) }),
  deleteBookmark: (bookId: number, bookmarkId: number) =>
    request<any>(`/library/${bookId}/bookmarks/${bookmarkId}`, { method: 'DELETE' }),

  // Notifications & Support
  getNotifications: () => request<{ notifications: any[] }>('/notifications'),
  markNotificationRead: (id: number) => request<any>(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllNotificationsRead: () => request<any>('/notifications/read-all', { method: 'PUT' }),
  submitSupport: (body: { name: string; email: string; subject: string; message: string }) =>
    request<any>('/support', { method: 'POST', body: JSON.stringify(body) }),
  getMyTickets: () => request<{ tickets: any[] }>('/support/my-tickets'),

  // Admin
  adminGetStats: () => request<any>('/admin/stats'),
  adminGetBooks: () => request<any>('/admin/books'),
  adminAddBook: (formData: FormData) => request<any>('/admin/books', { method: 'POST', body: formData }),
  adminUpdateBook: (id: number, formData: FormData | Record<string, any>) =>
    formData instanceof FormData
      ? request<any>(`/admin/books/${id}`, { method: 'PUT', body: formData })
      : request<any>(`/admin/books/${id}`, { method: 'PUT', body: JSON.stringify(formData) }),
  adminDeleteBook: (id: number) => request<any>(`/admin/books/${id}`, { method: 'DELETE' }),
  adminAddCategory: (body: { name: string; description?: string; accentColor?: string }) =>
    request<any>('/admin/categories', { method: 'POST', body: JSON.stringify(body) }),
  adminDeleteCategory: (id: number) => request<any>(`/admin/categories/${id}`, { method: 'DELETE' }),
  adminGetCoupons: () => request<{ coupons: any[] }>('/admin/coupons'),
  adminAddCoupon: (body: { code: string; discountType: string; discountValue: number; minOrderAmount: number }) =>
    request<any>('/admin/coupons', { method: 'POST', body: JSON.stringify(body) }),
  adminToggleCoupon: (id: number) => request<any>(`/admin/coupons/${id}/toggle`, { method: 'PUT' }),
  adminGetCustomers: () => request<{ customers: any[] }>('/admin/customers'),
  adminToggleCustomer: (id: number) => request<any>(`/admin/customers/${id}/toggle`, { method: 'PUT' }),
  adminGetOrders: () => request<{ orders: any[] }>('/admin/orders'),
  adminGetReviews: () => request<{ reviews: any[] }>('/admin/reviews'),
  adminDeleteReview: (id: number) => request<any>(`/admin/reviews/${id}`, { method: 'DELETE' }),
  adminBroadcastNotification: (body: { title: string; message: string; type: string }) =>
    request<any>('/admin/notifications', { method: 'POST', body: JSON.stringify(body) }),
};
