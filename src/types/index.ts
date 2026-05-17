import type { InferSelectModel, InferInsertModel } from 'drizzle-orm';
import type {
  users,
  teams,
  collections,
  products,
  productImages,
  productVariants,
  preorderBatches,
  orders,
  orderItems,
  coupons,
  addresses,
  shippingRules,
  banners,
  exportLogs,
  cartItems,
} from '@/lib/db/schema';

// ============================================================
// INFERRED TYPES FROM SCHEMA
// ============================================================

export type User = InferSelectModel<typeof users>;
export type NewUser = InferInsertModel<typeof users>;

export type Team = InferSelectModel<typeof teams>;
export type NewTeam = InferInsertModel<typeof teams>;

export type Collection = InferSelectModel<typeof collections>;
export type NewCollection = InferInsertModel<typeof collections>;

export type Product = InferSelectModel<typeof products>;
export type NewProduct = InferInsertModel<typeof products>;

export type ProductImage = InferSelectModel<typeof productImages>;
export type NewProductImage = InferInsertModel<typeof productImages>;

export type ProductVariant = InferSelectModel<typeof productVariants>;
export type NewProductVariant = InferInsertModel<typeof productVariants>;

export type PreorderBatch = InferSelectModel<typeof preorderBatches>;
export type NewPreorderBatch = InferInsertModel<typeof preorderBatches>;

export type Order = InferSelectModel<typeof orders>;
export type NewOrder = InferInsertModel<typeof orders>;

export type OrderItem = InferSelectModel<typeof orderItems>;
export type NewOrderItem = InferInsertModel<typeof orderItems>;

export type Coupon = InferSelectModel<typeof coupons>;
export type NewCoupon = InferInsertModel<typeof coupons>;

export type Address = InferSelectModel<typeof addresses>;
export type NewAddress = InferInsertModel<typeof addresses>;

export type ShippingRule = InferSelectModel<typeof shippingRules>;
export type NewShippingRule = InferInsertModel<typeof shippingRules>;

export type Banner = InferSelectModel<typeof banners>;
export type NewBanner = InferInsertModel<typeof banners>;

export type ExportLog = InferSelectModel<typeof exportLogs>;
export type NewExportLog = InferInsertModel<typeof exportLogs>;

export type CartItem = InferSelectModel<typeof cartItems>;
export type NewCartItem = InferInsertModel<typeof cartItems>;

// ============================================================
// COMPOSITE / JOINED TYPES
// ============================================================

export type ProductWithDetails = Product & {
  team: Team | null;
  collection: Collection | null;
  images: ProductImage[];
  variants: ProductVariant[];
};

export type OrderWithDetails = Order & {
  items: (OrderItem & {
    product: Product | null;
    variant: ProductVariant | null;
  })[];
  user: User | null;
  batch: PreorderBatch | null;
};

export type CartItemWithDetails = CartItem & {
  product: Product;
  variant: ProductVariant;
};

// ============================================================
// CART
// ============================================================

export interface CartState {
  items: LocalCartItem[];
  total: number;
  subtotal: number;
  itemCount: number;
}

export interface LocalCartItem {
  productId: string;
  variantId: string;
  productName: string;
  variantSku: string;
  variantSize: string | null;
  variantColor: string | null;
  imageUrl: string | null;
  price: number;
  quantity: number;
  isPreorder: boolean;
  estimatedShipDate: string | null;
}

// ============================================================
// CHECKOUT
// ============================================================

export interface CheckoutAddress {
  fullName: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string;
}

export interface CheckoutSession {
  items: LocalCartItem[];
  shippingAddress: CheckoutAddress;
  billingAddress?: CheckoutAddress;
  shippingRuleId: string;
  couponCode?: string;
  subtotal: number;
  shippingAmount: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
}

// ============================================================
// ADMIN ANALYTICS
// ============================================================

export interface DashboardMetrics {
  totalRevenue: number;
  totalOrders: number;
  totalPreorders: number;
  activeCustomers: number;
  revenueGrowth: number;
  orderGrowth: number;
  openBatches: number;
  pendingShipments: number;
}

// ============================================================
// API RESPONSES
// ============================================================

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ============================================================
// ENUM TYPES (mirrored for type safety)
// ============================================================

export type OrderStatus = 'pending' | 'confirmed' | 'in_production' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
export type ProductStatus = 'draft' | 'active' | 'preorder' | 'sold_out' | 'archived';
export type BatchStatus = 'open' | 'closed' | 'in_production' | 'completed' | 'shipped';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded';
export type UserRole = 'customer' | 'admin' | 'super_admin';
export type ShippingStatus = 'not_shipped' | 'processing' | 'shipped' | 'in_transit' | 'delivered' | 'returned';
export type BannerPosition = 'hero' | 'announcement' | 'mid_page' | 'promotional';
export type ExportType = 'batch_orders' | 'all_orders' | 'production_manifest';
export type DiscountType = 'percentage' | 'fixed';
