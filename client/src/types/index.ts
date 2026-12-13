export interface User {
  id: number;
  full_name: string;
  email: string;
  role: 'customer' | 'admin' | 'author';
  phone?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  subscription_tier?: string;
  created_at?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  icon: string;
  accent_color: string;
  book_count?: number;
}

export interface Book {
  id: number;
  title: string;
  slug: string;
  author_name: string;
  author_bio?: string;
  category_id?: number;
  category_name?: string;
  category_slug?: string;
  accent_color?: string;
  description: string;
  price: number;
  discount_percent: number;
  final_price: number;
  is_free: boolean;
  format: 'PDF' | 'EPUB';
  preview_pages: number;
  cover_url?: string | null;
  cover_gradient: string;
  page_count: number;
  language: string;
  isbn?: string;
  published_year: number;
  allow_download: boolean;
  is_featured: boolean;
  is_trending: boolean;
  is_bestseller: boolean;
  sales_count: number;
  avg_rating: number;
  review_count: number;
  created_at: string;
}

export interface Review {
  id: number;
  rating: number;
  comment: string;
  reviewer_name: string;
  created_at: string;
}

export interface LibraryBook extends Book {
  library_id: number;
  shelf_name: string;
  last_page: number;
  total_pages_read: number;
  progress_percent: number;
  last_read_at?: string | null;
  acquired_at: string;
}

export interface Bookmark {
  id: number;
  page_number: number;
  note: string;
  created_at: string;
}

export interface OrderItem {
  book_id: number;
  title: string;
  slug: string;
  author_name: string;
  price_paid: number;
  cover_url?: string | null;
  cover_gradient: string;
}

export interface Order {
  id: number;
  order_number: string;
  subtotal_amount: number;
  discount_amount: number;
  total_amount: number;
  currency: string;
  coupon_code?: string | null;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  razorpay_payment_id?: string | null;
  gateway?: string;
  created_at: string;
  items?: OrderItem[];
}

export interface NotificationItem {
  id: number;
  user_id: number | null;
  title: string;
  message: string;
  type: 'promo' | 'order' | 'system' | 'release';
  is_read: boolean;
  created_at: string;
}

export interface AuthorSummary {
  author_name: string;
  author_bio?: string;
  book_count: number;
  total_sales: number;
}
