import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  integer,
  numeric,
  jsonb,
  pgEnum,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ============================================================
// ENUMS
// ============================================================

export const orderStatusEnum = pgEnum('order_status', [
  'pending',
  'confirmed',
  'in_production',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
]);

export const productStatusEnum = pgEnum('product_status', [
  'draft',
  'active',
  'preorder',
  'sold_out',
  'archived',
]);

export const batchStatusEnum = pgEnum('batch_status', [
  'open',
  'closed',
  'in_production',
  'completed',
  'shipped',
]);

export const paymentStatusEnum = pgEnum('payment_status', [
  'pending',
  'paid',
  'failed',
  'refunded',
  'partially_refunded',
]);

export const userRoleEnum = pgEnum('user_role', ['customer', 'admin', 'super_admin']);

export const shippingStatusEnum = pgEnum('shipping_status', [
  'not_shipped',
  'processing',
  'shipped',
  'in_transit',
  'delivered',
  'returned',
]);

export const dropStatusEnum = pgEnum('drop_status', [
  'scheduled',
  'live',
  'sold_out',
  'ended',
]);

// ============================================================
// USERS
// ============================================================

export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    supabaseId: uuid('supabase_id').unique().notNull(),
    email: text('email').unique().notNull(),
    fullName: text('full_name'),
    avatarUrl: text('avatar_url'),
    phone: text('phone'),
    role: userRoleEnum('role').default('customer').notNull(),
    isActive: boolean('is_active').default(true).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('users_email_idx').on(table.email),
    index('users_supabase_id_idx').on(table.supabaseId),
  ]
);

// ============================================================
// TEAMS
// ============================================================

export const teams = pgTable(
  'teams',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    slug: text('slug').unique().notNull(),
    city: text('city'),
    abbreviation: text('abbreviation'),
    primaryColor: text('primary_color'),
    secondaryColor: text('secondary_color'),
    logoUrl: text('logo_url'),
    bannerUrl: text('banner_url'),
    description: text('description'),
    managerName: text('manager_name'),
    playerCount: integer('player_count'),
    wins: integer('wins').default(0),
    losses: integer('losses').default(0),
    isActive: boolean('is_active').default(true).notNull(),
    sortOrder: integer('sort_order').default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('teams_slug_idx').on(table.slug),
    index('teams_active_idx').on(table.isActive),
  ]
);

// ============================================================
// CATEGORIES
// ============================================================

export const categories = pgTable(
  'categories',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    slug: text('slug').unique().notNull(),
    description: text('description'),
    sortOrder: integer('sort_order').default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('categories_slug_idx').on(table.slug),
  ]
);

// ============================================================
// COLLECTIONS
// ============================================================

export const collections = pgTable(
  'collections',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    slug: text('slug').unique().notNull(),
    description: text('description'),
    imageUrl: text('image_url'),
    teamId: uuid('team_id').references(() => teams.id, { onDelete: 'set null' }),
    isActive: boolean('is_active').default(true).notNull(),
    isFeatured: boolean('is_featured').default(false).notNull(),
    sortOrder: integer('sort_order').default(0),
    metaTitle: text('meta_title'),
    metaDescription: text('meta_description'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('collections_slug_idx').on(table.slug),
    index('collections_team_idx').on(table.teamId),
  ]
);

// ============================================================
// PRODUCTS
// ============================================================

export const products = pgTable(
  'products',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    slug: text('slug').unique().notNull(),
    categoryId: uuid('category_id').references(() => categories.id, { onDelete: 'set null' }),
    category: text('category').default('jerseys'), // Legacy, to prevent drop prompt
    description: text('description'),
    shortDescription: text('short_description'),
    basePrice: numeric('base_price', { precision: 10, scale: 2 }).notNull(),
    compareAtPrice: numeric('compare_at_price', { precision: 10, scale: 2 }),
    status: productStatusEnum('status').default('draft').notNull(),
    teamId: uuid('team_id').references(() => teams.id, { onDelete: 'set null' }),
    collectionId: uuid('collection_id').references(() => collections.id, { onDelete: 'set null' }),
    dropId: uuid('drop_id').references(() => drops.id, { onDelete: 'set null' }),
    isPreorder: boolean('is_preorder').default(false).notNull(),
    preorderStartDate: timestamp('preorder_start_date', { withTimezone: true }),
    preorderEndDate: timestamp('preorder_end_date', { withTimezone: true }),
    estimatedShipDate: text('estimated_ship_date'),
    preorderMessage: text('preorder_message'),
    isFeatured: boolean('is_featured').default(false).notNull(),
    isLimitedEdition: boolean('is_limited_edition').default(false).notNull(),
    isPersonalizable: boolean('is_personalizable').default(false).notNull(),
    tags: text('tags').array(),
    metaTitle: text('meta_title'),
    metaDescription: text('meta_description'),
    sortOrder: integer('sort_order').default(0),
    totalSold: integer('total_sold').default(0).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('products_slug_idx').on(table.slug),
    index('products_status_idx').on(table.status),
    index('products_team_idx').on(table.teamId),
    index('products_category_idx').on(table.categoryId),
    index('products_collection_idx').on(table.collectionId),
    index('products_drop_idx').on(table.dropId),
    index('products_featured_idx').on(table.isFeatured),
    index('products_preorder_idx').on(table.isPreorder),
  ]
);

// ============================================================
// PRODUCT IMAGES
// ============================================================

export const productImages = pgTable(
  'product_images',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    productId: uuid('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    url: text('url').notNull(),
    altText: text('alt_text'),
    isPrimary: boolean('is_primary').default(false).notNull(),
    sortOrder: integer('sort_order').default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('product_images_product_idx').on(table.productId)]
);

// ============================================================
// PRODUCT VARIANTS
// ============================================================

export const productVariants = pgTable(
  'product_variants',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    productId: uuid('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    sku: text('sku').unique().notNull(),
    size: text('size'),
    color: text('color'),
    colorHex: text('color_hex'),
    material: text('material'),
    price: numeric('price', { precision: 10, scale: 2 }).notNull(),
    compareAtPrice: numeric('compare_at_price', { precision: 10, scale: 2 }),
    stockQuantity: integer('stock_quantity').default(0).notNull(),
    isAvailable: boolean('is_available').default(true).notNull(),
    imageUrl: text('image_url'),
    sortOrder: integer('sort_order').default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('variants_product_idx').on(table.productId),
    index('variants_sku_idx').on(table.sku),
  ]
);

// ============================================================
// PREORDER BATCHES
// ============================================================

export const preorderBatches = pgTable(
  'preorder_batches',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    description: text('description'),
    status: batchStatusEnum('status').default('open').notNull(),
    productId: uuid('product_id').references(() => products.id, { onDelete: 'set null' }),
    teamId: uuid('team_id').references(() => teams.id, { onDelete: 'set null' }),
    openDate: timestamp('open_date', { withTimezone: true }).defaultNow().notNull(),
    closeDate: timestamp('close_date', { withTimezone: true }),
    estimatedProductionDate: timestamp('estimated_production_date', { withTimezone: true }),
    estimatedShipDate: timestamp('estimated_ship_date', { withTimezone: true }),
    actualShipDate: timestamp('actual_ship_date', { withTimezone: true }),
    totalOrders: integer('total_orders').default(0).notNull(),
    totalUnits: integer('total_units').default(0).notNull(),
    totalRevenue: numeric('total_revenue', { precision: 10, scale: 2 }).default('0').notNull(),
    notes: text('notes'),
    productionNotes: text('production_notes'),
    createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('batches_status_idx').on(table.status),
    index('batches_product_idx').on(table.productId),
    index('batches_team_idx').on(table.teamId),
  ]
);

// ============================================================
// ADDRESSES
// ============================================================

export const addresses = pgTable(
  'addresses',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
    fullName: text('full_name').notNull(),
    line1: text('line1').notNull(),
    line2: text('line2'),
    city: text('city').notNull(),
    state: text('state').notNull(),
    postalCode: text('postal_code').notNull(),
    country: text('country').default('US').notNull(),
    phone: text('phone'),
    isDefault: boolean('is_default').default(false).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('addresses_user_idx').on(table.userId)]
);

// ============================================================
// COUPONS
// ============================================================

export const coupons = pgTable(
  'coupons',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    code: text('code').unique().notNull(),
    description: text('description'),
    discountType: text('discount_type', { enum: ['percentage', 'fixed'] }).notNull(),
    discountValue: numeric('discount_value', { precision: 10, scale: 2 }).notNull(),
    minimumOrderAmount: numeric('minimum_order_amount', { precision: 10, scale: 2 }),
    maximumDiscountAmount: numeric('maximum_discount_amount', { precision: 10, scale: 2 }),
    usageLimit: integer('usage_limit'),
    usedCount: integer('used_count').default(0).notNull(),
    isActive: boolean('is_active').default(true).notNull(),
    startsAt: timestamp('starts_at', { withTimezone: true }),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('coupons_code_idx').on(table.code)]
);

// ============================================================
// ORDERS
// ============================================================

export const orders = pgTable(
  'orders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orderNumber: text('order_number').unique().notNull(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    status: orderStatusEnum('status').default('pending').notNull(),
    paymentStatus: paymentStatusEnum('payment_status').default('pending').notNull(),
    shippingStatus: shippingStatusEnum('shipping_status').default('not_shipped').notNull(),

    // Pricing
    subtotal: numeric('subtotal', { precision: 10, scale: 2 }).notNull(),
    discountAmount: numeric('discount_amount', { precision: 10, scale: 2 }).default('0').notNull(),
    shippingAmount: numeric('shipping_amount', { precision: 10, scale: 2 }).default('0').notNull(),
    taxAmount: numeric('tax_amount', { precision: 10, scale: 2 }).default('0').notNull(),
    total: numeric('total', { precision: 10, scale: 2 }).notNull(),

    // Coupon
    couponId: uuid('coupon_id').references(() => coupons.id, { onDelete: 'set null' }),
    couponCode: text('coupon_code'),

    // Addresses (snapshot at order time)
    shippingAddress: jsonb('shipping_address'),
    billingAddress: jsonb('billing_address'),

    // Stripe
    stripePaymentIntentId: text('stripe_payment_intent_id').unique(),
    stripeCheckoutSessionId: text('stripe_checkout_session_id'),

    // Batch
    batchId: uuid('batch_id').references(() => preorderBatches.id, { onDelete: 'set null' }),

    // Drop
    dropId: uuid('drop_id').references(() => drops.id, { onDelete: 'set null' }),

    // Preorder
    isPreorder: boolean('is_preorder').default(false).notNull(),
    estimatedShipDate: text('estimated_ship_date'),

    // Shipping
    trackingNumber: text('tracking_number'),
    trackingUrl: text('tracking_url'),
    shippedAt: timestamp('shipped_at', { withTimezone: true }),
    deliveredAt: timestamp('delivered_at', { withTimezone: true }),

    // Customer info (guest checkout)
    customerEmail: text('customer_email').notNull(),
    customerName: text('customer_name').notNull(),
    customerPhone: text('customer_phone'),

    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('orders_user_idx').on(table.userId),
    index('orders_status_idx').on(table.status),
    index('orders_payment_status_idx').on(table.paymentStatus),
    index('orders_batch_idx').on(table.batchId),
    index('orders_number_idx').on(table.orderNumber),
    index('orders_stripe_intent_idx').on(table.stripePaymentIntentId),
    index('orders_created_at_idx').on(table.createdAt),
  ]
);

// ============================================================
// ORDER ITEMS
// ============================================================

export const orderItems = pgTable(
  'order_items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orderId: uuid('order_id')
      .references(() => orders.id, { onDelete: 'cascade' })
      .notNull(),
    productId: uuid('product_id').references(() => products.id, { onDelete: 'set null' }),
    variantId: uuid('variant_id').references(() => productVariants.id, { onDelete: 'set null' }),

    // Snapshot at order time
    productName: text('product_name').notNull(),
    variantSku: text('variant_sku'),
    variantSize: text('variant_size'),
    variantColor: text('variant_color'),
    imageUrl: text('image_url'),

    quantity: integer('quantity').notNull(),
    unitPrice: numeric('unit_price', { precision: 10, scale: 2 }).notNull(),
    totalPrice: numeric('total_price', { precision: 10, scale: 2 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('order_items_order_idx').on(table.orderId),
    index('order_items_product_idx').on(table.productId),
    index('order_items_variant_idx').on(table.variantId),
  ]
);

// ============================================================
// SHIPPING RULES
// ============================================================

export const shippingRules = pgTable('shipping_rules', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  description: text('description'),
  price: numeric('price', { precision: 10, scale: 2 }).notNull(),
  minimumOrderAmount: numeric('minimum_order_amount', { precision: 10, scale: 2 }),
  estimatedDays: text('estimated_days'),
  isActive: boolean('is_active').default(true).notNull(),
  isFreeShipping: boolean('is_free_shipping').default(false).notNull(),
  freeShippingThreshold: numeric('free_shipping_threshold', { precision: 10, scale: 2 }),
  sortOrder: integer('sort_order').default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// ============================================================
// BANNERS
// ============================================================

export const banners = pgTable('banners', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull(),
  subtitle: text('subtitle'),
  imageUrl: text('image_url'),
  mobileImageUrl: text('mobile_image_url'),
  ctaText: text('cta_text'),
  ctaUrl: text('cta_url'),
  position: text('position', {
    enum: ['hero', 'announcement', 'mid_page', 'promotional'],
  })
    .default('hero')
    .notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  startsAt: timestamp('starts_at', { withTimezone: true }),
  endsAt: timestamp('ends_at', { withTimezone: true }),
  sortOrder: integer('sort_order').default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// ============================================================
// EXPORT LOGS
// ============================================================

export const exportLogs = pgTable(
  'export_logs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    batchId: uuid('batch_id').references(() => preorderBatches.id, { onDelete: 'set null' }),
    exportedBy: uuid('exported_by').references(() => users.id, { onDelete: 'set null' }),
    fileName: text('file_name').notNull(),
    fileUrl: text('file_url'),
    rowCount: integer('row_count').default(0).notNull(),
    exportType: text('export_type', {
      enum: ['batch_orders', 'all_orders', 'production_manifest'],
    })
      .default('batch_orders')
      .notNull(),
    filters: jsonb('filters'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('export_logs_batch_idx').on(table.batchId),
    index('export_logs_created_at_idx').on(table.createdAt),
  ]
);

// ============================================================
// CART ITEMS (for persistent cart)
// ============================================================

export const cartItems = pgTable(
  'cart_items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    productId: uuid('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    variantId: uuid('variant_id')
      .references(() => productVariants.id, { onDelete: 'cascade' })
      .notNull(),
    quantity: integer('quantity').default(1).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('cart_items_user_idx').on(table.userId),
    uniqueIndex('cart_items_user_variant_unique').on(table.userId, table.variantId),
  ]
);

// ============================================================
// DROPS
// ============================================================

export const drops = pgTable(
  'drops',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    slug: text('slug').unique().notNull(),
    description: text('description'),
    coverImageUrl: text('cover_image_url'),
    status: dropStatusEnum('status').default('scheduled').notNull(),
    startTime: timestamp('start_time', { withTimezone: true }).notNull(),
    endTime: timestamp('end_time', { withTimezone: true }),
    maxInventory: integer('max_inventory'),
    reservedInventory: integer('reserved_inventory').default(0).notNull(),
    isMemberEarlyAccess: boolean('is_member_early_access').default(false).notNull(),
    memberEarlyAccessHours: integer('member_early_access_hours').default(48),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('drops_slug_idx').on(table.slug),
    index('drops_status_idx').on(table.status),
    index('drops_start_time_idx').on(table.startTime),
  ]
);

export const dropProducts = pgTable(
  'drop_products',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    dropId: uuid('drop_id')
      .references(() => drops.id, { onDelete: 'cascade' })
      .notNull(),
    productId: uuid('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    dropPrice: numeric('drop_price', { precision: 10, scale: 2 }),
    dropInventory: integer('drop_inventory'),
    soldCount: integer('sold_count').default(0).notNull(),
    sortOrder: integer('sort_order').default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('drop_products_drop_idx').on(table.dropId),
    index('drop_products_product_idx').on(table.productId),
    uniqueIndex('drop_products_unique').on(table.dropId, table.productId),
  ]
);

export const waitlistEntries = pgTable(
  'waitlist_entries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    dropId: uuid('drop_id')
      .references(() => drops.id, { onDelete: 'cascade' })
      .notNull(),
    email: text('email').notNull(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('waitlist_drop_idx').on(table.dropId),
    uniqueIndex('waitlist_drop_email_unique').on(table.dropId, table.email),
  ]
);

// ============================================================
// RELATIONS
// ============================================================

export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
  addresses: many(addresses),
  cartItems: many(cartItems),
}));

export const teamsRelations = relations(teams, ({ many }) => ({
  products: many(products),
  collections: many(collections),
  batches: many(preorderBatches),
}));

export const collectionsRelations = relations(collections, ({ one, many }) => ({
  team: one(teams, { fields: [collections.teamId], references: [teams.id] }),
  products: many(products),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  team: one(teams, { fields: [products.teamId], references: [teams.id] }),
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  drop: one(drops, { fields: [products.dropId], references: [drops.id] }),
  collection: one(collections, { fields: [products.collectionId], references: [collections.id] }),
  images: many(productImages),
  variants: many(productVariants),
  orderItems: many(orderItems),
  dropProducts: many(dropProducts),
}));

export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, { fields: [productImages.productId], references: [products.id] }),
}));

export const productVariantsRelations = relations(productVariants, ({ one, many }) => ({
  product: one(products, { fields: [productVariants.productId], references: [products.id] }),
  orderItems: many(orderItems),
  cartItems: many(cartItems),
}));

export const preorderBatchesRelations = relations(preorderBatches, ({ one, many }) => ({
  product: one(products, { fields: [preorderBatches.productId], references: [products.id] }),
  team: one(teams, { fields: [preorderBatches.teamId], references: [teams.id] }),
  orders: many(orders),
  exportLogs: many(exportLogs),
}));

export const dropsRelations = relations(drops, ({ many }) => ({
  dropProducts: many(dropProducts),
  products: many(products),
  waitlistEntries: many(waitlistEntries),
  orders: many(orders),
}));

export const dropProductsRelations = relations(dropProducts, ({ one }) => ({
  drop: one(drops, { fields: [dropProducts.dropId], references: [drops.id] }),
  product: one(products, { fields: [dropProducts.productId], references: [products.id] }),
}));

export const waitlistEntriesRelations = relations(waitlistEntries, ({ one }) => ({
  drop: one(drops, { fields: [waitlistEntries.dropId], references: [drops.id] }),
  user: one(users, { fields: [waitlistEntries.userId], references: [users.id] }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  batch: one(preorderBatches, { fields: [orders.batchId], references: [preorderBatches.id] }),
  drop: one(drops, { fields: [orders.dropId], references: [drops.id] }),
  coupon: one(coupons, { fields: [orders.couponId], references: [coupons.id] }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  product: one(products, { fields: [orderItems.productId], references: [products.id] }),
  variant: one(productVariants, { fields: [orderItems.variantId], references: [productVariants.id] }),
}));

export const cartItemsRelations = relations(cartItems, ({ one }) => ({
  user: one(users, { fields: [cartItems.userId], references: [users.id] }),
  product: one(products, { fields: [cartItems.productId], references: [products.id] }),
  variant: one(productVariants, { fields: [cartItems.variantId], references: [productVariants.id] }),
}));

export const couponsRelations = relations(coupons, ({ many }) => ({
  orders: many(orders),
}));

export const exportLogsRelations = relations(exportLogs, ({ one }) => ({
  batch: one(preorderBatches, { fields: [exportLogs.batchId], references: [preorderBatches.id] }),
  exportedBy: one(users, { fields: [exportLogs.exportedBy], references: [users.id] }),
}));
