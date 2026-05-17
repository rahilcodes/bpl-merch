import { z } from 'zod';

// ============================================================
// AUTH
// ============================================================

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

// ============================================================
// ADDRESS
// ============================================================

export const addressSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  line1: z.string().min(5, 'Address is required'),
  line2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  postalCode: z.string().min(4, 'Postal code is required'),
  country: z.string().default('US'),
  phone: z.string().optional(),
});

// ============================================================
// CHECKOUT
// ============================================================

export const checkoutSchema = z.object({
  shippingAddress: addressSchema,
  billingAddress: addressSchema.optional(),
  sameAsBilling: z.boolean().default(true),
  shippingRuleId: z.string().uuid('Please select a shipping method'),
  couponCode: z.string().optional(),
});

// ============================================================
// PRODUCT (Admin)
// ============================================================

export const productSchema = z.object({
  name: z.string().min(2, 'Product name is required').max(255),
  slug: z
    .string()
    .min(2)
    .max(255)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens only'),
  description: z.string().optional(),
  shortDescription: z.string().max(300).optional(),
  basePrice: z.coerce.number().positive('Price must be positive'),
  compareAtPrice: z.coerce.number().positive().optional(),
  status: z.enum(['draft', 'active', 'preorder', 'sold_out', 'archived']),
  teamId: z.string().uuid().optional(),
  collectionId: z.string().uuid().optional(),
  isPreorder: z.boolean().default(false),
  preorderStartDate: z.string().datetime().optional(),
  preorderEndDate: z.string().datetime().optional(),
  estimatedShipDate: z.string().optional(),
  preorderMessage: z.string().optional(),
  isFeatured: z.boolean().default(false),
  isLimitedEdition: z.boolean().default(false),
  tags: z.array(z.string()).optional(),
  metaTitle: z.string().max(70).optional(),
  metaDescription: z.string().max(160).optional(),
});

// ============================================================
// PRODUCT VARIANT (Admin)
// ============================================================

export const productVariantSchema = z.object({
  sku: z.string().min(2, 'SKU is required').max(100),
  size: z.string().optional(),
  color: z.string().optional(),
  colorHex: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .optional(),
  material: z.string().optional(),
  price: z.coerce.number().positive('Price must be positive'),
  compareAtPrice: z.coerce.number().positive().optional(),
  stockQuantity: z.coerce.number().int().min(0).default(0),
  isAvailable: z.boolean().default(true),
  imageUrl: z.string().url().optional(),
});

// ============================================================
// TEAM (Admin)
// ============================================================

export const teamSchema = z.object({
  name: z.string().min(2, 'Team name is required').max(100),
  slug: z
    .string()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens only'),
  city: z.string().optional(),
  abbreviation: z.string().max(5).optional(),
  primaryColor: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .optional(),
  secondaryColor: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .optional(),
  logoUrl: z.string().url().optional(),
  bannerUrl: z.string().url().optional(),
  description: z.string().optional(),
});

// ============================================================
// PREORDER BATCH (Admin)
// ============================================================

export const preorderBatchSchema = z.object({
  name: z.string().min(2, 'Batch name is required').max(255),
  description: z.string().optional(),
  productId: z.string().uuid().optional(),
  teamId: z.string().uuid().optional(),
  closeDate: z.string().datetime().optional(),
  estimatedProductionDate: z.string().datetime().optional(),
  estimatedShipDate: z.string().datetime().optional(),
  notes: z.string().optional(),
});

// ============================================================
// COUPON (Admin)
// ============================================================

export const couponSchema = z.object({
  code: z
    .string()
    .min(3, 'Code must be at least 3 characters')
    .max(50)
    .toUpperCase()
    .regex(/^[A-Z0-9_-]+$/, 'Code can only contain letters, numbers, hyphens, and underscores'),
  description: z.string().optional(),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.coerce.number().positive('Discount value must be positive'),
  minimumOrderAmount: z.coerce.number().positive().optional(),
  maximumDiscountAmount: z.coerce.number().positive().optional(),
  usageLimit: z.coerce.number().int().positive().optional(),
  isActive: z.boolean().default(true),
  startsAt: z.string().datetime().optional(),
  expiresAt: z.string().datetime().optional(),
});

// ============================================================
// SHIPPING RULE (Admin)
// ============================================================

export const shippingRuleSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  description: z.string().optional(),
  price: z.coerce.number().min(0, 'Price cannot be negative'),
  minimumOrderAmount: z.coerce.number().min(0).optional(),
  estimatedDays: z.string().optional(),
  isFreeShipping: z.boolean().default(false),
  freeShippingThreshold: z.coerce.number().positive().optional(),
});

// ============================================================
// BANNER (Admin)
// ============================================================

export const bannerSchema = z.object({
  title: z.string().min(2, 'Title is required').max(255),
  subtitle: z.string().optional(),
  imageUrl: z.string().url().optional(),
  mobileImageUrl: z.string().url().optional(),
  ctaText: z.string().optional(),
  ctaUrl: z.string().url().optional(),
  position: z.enum(['hero', 'announcement', 'mid_page', 'promotional']).default('hero'),
  isActive: z.boolean().default(true),
  startsAt: z.string().datetime().optional(),
  endsAt: z.string().datetime().optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

// ============================================================
// INFERRED TYPES
// ============================================================

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type AddressInput = z.infer<typeof addressSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type ProductVariantInput = z.infer<typeof productVariantSchema>;
export type TeamInput = z.infer<typeof teamSchema>;
export type PreorderBatchInput = z.infer<typeof preorderBatchSchema>;
export type CouponInput = z.infer<typeof couponSchema>;
export type ShippingRuleInput = z.infer<typeof shippingRuleSchema>;
export type BannerInput = z.infer<typeof bannerSchema>;
