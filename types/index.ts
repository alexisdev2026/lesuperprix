// ─── PRODUCT ────────────────────────────────────────────────────
export interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  originalPrice?: number;
  badge?: "SALE" | "NEW" | "TOP";
  category: Category;
  brand: string;
  avgRating: number;
  reviewCount: number;
  soldCount: number;
  stock: number;
  images: string[];
  description: string;
  specs?: Record<string, string>;
  isFlashSale?: boolean;
  flashSaleEndsAt?: string;
  reviews?: Review[];
  vendor?: { id: string; shopName: string; city: string } | null;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  parentId?: string | null;
  children?: Category[];
  productCount?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  couponCode?: string;
}

export interface Address {
  id: string;
  label: string;
  quartier: string;
  commune: string;
  city: string;
  phone: string;
  instructions?: string;
  isDefault: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  addresses: Address[];
  role: "USER" | "VENDOR" | "ADMIN";
}

export type OrderStatus =
  | "PENDING_CASH" | "CONFIRMED" | "PROCESSING"
  | "SHIPPED" | "DELIVERED" | "CANCELLED"
  | "RETURN_REQUESTED" | "CASH_REFUNDED";

export interface OrderItem {
  product: Product;
  quantity: number;
  unitPrice: number;
}

export interface TrackingEvent {
  status: OrderStatus;
  label: string;
  timestamp: string;
  done: boolean;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  status: OrderStatus;
  address: Address;
  paymentMethod: PaymentMethod;
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  createdAt: string;
  updatedAt: string;
  trackingEvents: TrackingEvent[];
}

// Ofonanci CI — Cash à la livraison uniquement
export type PaymentMethod = "CASH";

export interface Banner {
  id: string;
  type: "HERO" | "MINI" | "STRIP" | "PROMO" | "SIDEBAR" | "FLASH";
  bg: string;
  title: string;
  subtitle?: string;
  ctaLabel?: string;
  link: string;
  emoji?: string;
  imageUrl?: string;
  active?: boolean;
  order?: number;
}

export interface Review {
  id: string;
  userId: string;
  user: { name: string };
  rating: number;
  comment: string;
  reply?: string | null;
  helpful?: number;
  createdAt: string;
  verified: boolean;
}

export interface Vendor {
  id: string;
  shopName: string;
  email: string;
  phone: string;
  status: "PENDING" | "VALIDATED" | "SUSPENDED";
  commission: number;
  totalRevenue: number;
  productCount: number;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: { total: number; page: number; pages: number; limit: number };
}
