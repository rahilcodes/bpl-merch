import { db } from '@/lib/db/client';
import { orders, products, productImages, productVariants, users, preorderBatches, teams, collections, coupons, drops, dropProducts, waitlistEntries, categories, banners, shippingRules, exportLogs } from '@/lib/db/schema';
import { desc, sql, eq, count, sum, and, ilike, or, gte, lte, lt } from 'drizzle-orm';
import { CATEGORIES } from '@/lib/data/catalog';

// ─── Dashboard Metrics ─────────────────────────────────────────────────────

export async function getDashboardMetrics() {
  try {
    const [
      revenueResult,
      ordersResult,
      preordersResult,
      customersResult,
    ] = await Promise.all([
      db.select({ total: sum(orders.total) }).from(orders),
      db.select({ count: count() }).from(orders),
      db.select({ count: count() }).from(orders).where(eq(orders.isPreorder, true)),
      db.select({ count: count() }).from(users).where(eq(users.role, 'customer')),
    ]);

    return {
      totalRevenue: parseFloat(revenueResult[0]?.total ?? '0'),
      totalOrders: ordersResult[0]?.count ?? 0,
      preOrders: preordersResult[0]?.count ?? 0,
      customers: customersResult[0]?.count ?? 0,
    };
  } catch (error) {
    console.error('Database connection error in getDashboardMetrics:', error);
    return { totalRevenue: 0, totalOrders: 0, preOrders: 0, customers: 0 };
  }
}

// ─── Recent Orders ──────────────────────────────────────────────────────────

export async function getRecentOrders(limit = 5) {
  try {
    return await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        customerName: orders.customerName,
        total: orders.total,
        status: orders.status,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(limit);
  } catch (error) {
    console.error('Database connection error in getRecentOrders:', error);
    return [];
  }
}

// ─── Active Batches ─────────────────────────────────────────────────────────

export async function getActiveBatches(limit = 3) {
  return db
    .select({
      id: preorderBatches.id,
      name: preorderBatches.name,
      status: preorderBatches.status,
      totalOrders: preorderBatches.totalOrders,
      totalUnits: preorderBatches.totalUnits,
      totalRevenue: preorderBatches.totalRevenue,
      closeDate: preorderBatches.closeDate,
    })
    .from(preorderBatches)
    .where(sql`${preorderBatches.status} IN ('open', 'in_production')`)
    .orderBy(desc(preorderBatches.createdAt))
    .limit(limit);
}

// ─── All Batches ────────────────────────────────────────────────────────────

export async function getAllBatches() {
  return db
    .select({
      id: preorderBatches.id,
      name: preorderBatches.name,
      status: preorderBatches.status,
      totalOrders: preorderBatches.totalOrders,
      totalUnits: preorderBatches.totalUnits,
      totalRevenue: preorderBatches.totalRevenue,
      closeDate: preorderBatches.closeDate,
      estimatedShipDate: preorderBatches.estimatedShipDate,
      teamName: teams.name,
      createdAt: preorderBatches.createdAt,
    })
    .from(preorderBatches)
    .leftJoin(teams, eq(preorderBatches.teamId, teams.id))
    .orderBy(desc(preorderBatches.createdAt));
}

// ─── Single Batch ───────────────────────────────────────────────────────────

export async function getBatchById(batchId: string) {
  const [batch] = await db
    .select({
      id: preorderBatches.id,
      name: preorderBatches.name,
      description: preorderBatches.description,
      status: preorderBatches.status,
      totalOrders: preorderBatches.totalOrders,
      totalUnits: preorderBatches.totalUnits,
      totalRevenue: preorderBatches.totalRevenue,
      openDate: preorderBatches.openDate,
      closeDate: preorderBatches.closeDate,
      estimatedProductionDate: preorderBatches.estimatedProductionDate,
      estimatedShipDate: preorderBatches.estimatedShipDate,
      actualShipDate: preorderBatches.actualShipDate,
      notes: preorderBatches.notes,
      productionNotes: preorderBatches.productionNotes,
      teamName: teams.name,
      productName: products.name,
      createdAt: preorderBatches.createdAt,
    })
    .from(preorderBatches)
    .leftJoin(teams, eq(preorderBatches.teamId, teams.id))
    .leftJoin(products, eq(preorderBatches.productId, products.id))
    .where(eq(preorderBatches.id, batchId))
    .limit(1);
  return batch ?? null;
}

export async function getOrdersByBatch(batchId: string) {
  return db
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      customerName: orders.customerName,
      customerEmail: orders.customerEmail,
      total: orders.total,
      status: orders.status,
      paymentStatus: orders.paymentStatus,
      createdAt: orders.createdAt,
    })
    .from(orders)
    .where(eq(orders.batchId, batchId))
    .orderBy(desc(orders.createdAt));
}

// ─── All Orders ─────────────────────────────────────────────────────────────

export async function getAllOrders(search?: string, statusFilter?: string) {
  const conditions = [];
  if (search) {
    conditions.push(
      or(
        ilike(orders.customerName, `%${search}%`),
        ilike(orders.customerEmail, `%${search}%`),
        ilike(orders.orderNumber, `%${search}%`)
      )
    );
  }
  if (statusFilter && statusFilter !== 'all') {
    conditions.push(sql`${orders.status} = ${statusFilter}`);
  }

  return db
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      customerName: orders.customerName,
      customerEmail: orders.customerEmail,
      total: orders.total,
      status: orders.status,
      paymentStatus: orders.paymentStatus,
      isPreorder: orders.isPreorder,
      createdAt: orders.createdAt,
    })
    .from(orders)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(orders.createdAt))
    .limit(100);
}

// ─── Single Order ───────────────────────────────────────────────────────────

export async function getOrderById(orderId: string) {
  const [order] = await db
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      customerName: orders.customerName,
      customerEmail: orders.customerEmail,
      total: orders.total,
      status: orders.status,
      paymentStatus: orders.paymentStatus,
      isPreorder: orders.isPreorder,
      createdAt: orders.createdAt,
    })
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1);
    
  return order || null;
}

// ─── All Products ───────────────────────────────────────────────────────────

export async function getAllProducts(search?: string) {
  const conditions = [];
  if (search) {
    conditions.push(ilike(products.name, `%${search}%`));
  }
  return db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      status: products.status,
      basePrice: products.basePrice,
      isPreorder: products.isPreorder,
      isFeatured: products.isFeatured,
      totalSold: products.totalSold,
      teamName: teams.name,
      createdAt: products.createdAt,
    })
    .from(products)
    .leftJoin(teams, eq(products.teamId, teams.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(products.createdAt))
    .limit(100);
}

// ─── Storefront Products ────────────────────────────────────────────────────

export async function getStorefrontProducts() {
  try {
    const allProducts = await db
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        category: categories.slug,
        categoryLabel: categories.name,
        basePrice: products.basePrice,
        compareAtPrice: products.compareAtPrice,
        status: products.status,
        isPreorder: products.isPreorder,
        isFeatured: products.isFeatured,
        isLimitedEdition: products.isLimitedEdition,
        estimatedShipDate: products.estimatedShipDate,
        description: products.description,
        teamName: teams.name,
        teamSlug: teams.slug,
      })
      .from(products)
      .leftJoin(teams, eq(products.teamId, teams.id))
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(sql`${products.status} IN ('active', 'preorder')`)
      .orderBy(desc(products.createdAt));

    // Fetch images
    const allImages = await db.select().from(productImages).orderBy(productImages.sortOrder);
    // Fetch variants (for sizes)
    const allVariants = await db.select().from(productVariants).where(eq(productVariants.isAvailable, true)).orderBy(productVariants.sortOrder);

    // Group images and sizes by product id
    const imagesByProduct = allImages.reduce((acc, img) => {
      if (!acc[img.productId]) acc[img.productId] = [];
      const isVideo = img.url.toLowerCase().endsWith('.mp4');
      acc[img.productId].push({
        type: isVideo ? 'video' : 'image',
        src: img.url,
        alt: img.altText || undefined,
      });
      return acc;
    }, {} as Record<string, any[]>);

    const sizesByProduct = allVariants.reduce((acc, variant) => {
      if (variant.size) {
        if (!acc[variant.productId]) acc[variant.productId] = [];
        if (!acc[variant.productId].includes(variant.size)) {
          acc[variant.productId].push(variant.size);
        }
      }
      return acc;
    }, {} as Record<string, string[]>);

    return allProducts.map((p: any) => {
      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        team: p.teamName || 'BPL League',
        teamSlug: p.teamSlug || 'league',
        category: p.category || 'jerseys',
        categoryLabel: p.categoryLabel || 'Jerseys',
        price: parseFloat(p.basePrice),
        compareAtPrice: p.compareAtPrice ? parseFloat(p.compareAtPrice) : undefined,
        status: p.status,
        isPreorder: p.isPreorder,
        estimatedShip: p.estimatedShipDate || undefined,
        isFeatured: p.isFeatured,
        isLimited: p.isLimitedEdition,
        description: p.description || undefined,
        sizes: sizesByProduct[p.id] || [],
        media: imagesByProduct[p.id] || [],
        bgColor: '#1a1a1a', 
        colors: [],
        colorLabel: 'Standard',
        rating: 5.0,
        reviewCount: p.isFeatured ? 42 : 12,
      };
    });
  } catch (error) {
    console.error('Database connection error in getStorefrontProducts:', error);
    return [];
  }
}

// ─── All Customers ──────────────────────────────────────────────────────────

export async function getAllCustomers(search?: string) {
  try {
    const conditions = [sql`${users.role} = 'customer'`];
    if (search) {
      conditions.push(
        or(
          ilike(users.email, `%${search}%`),
          ilike(users.fullName, `%${search}%`)
        )!
      );
    }
    return await db
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        role: users.role,
        isActive: users.isActive,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(and(...conditions))
      .orderBy(desc(users.createdAt))
      .limit(100);
  } catch (error) {
    console.error('Database connection error in getAllCustomers:', error);
    return [];
  }
}

// ─── All Teams ──────────────────────────────────────────────────────────────

export async function getAllTeams() {
  try {
    return await db
      .select()
      .from(teams)
      .orderBy(teams.sortOrder, teams.name);
  } catch (error) {
    console.error('Database connection error in getAllTeams:', error);
    return [];
  }
}

// ─── All Categories ─────────────────────────────────────────────────────────

export async function getAllCategories() {
  try {
    return await db
      .select()
      .from(categories)
      .orderBy(categories.sortOrder, categories.name);
  } catch (error) {
    console.error('Database connection error in getAllCategories:', error);
    return CATEGORIES.map((c, i) => ({
      id: c.slug,
      name: c.label,
      slug: c.slug,
      description: c.description,
      sortOrder: i,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
  }
}

// ─── All Collections ────────────────────────────────────────────────────────

export async function getAllCollections() {
  return db
    .select({
      id: collections.id,
      name: collections.name,
      slug: collections.slug,
      isActive: collections.isActive,
      isFeatured: collections.isFeatured,
      teamName: teams.name,
      createdAt: collections.createdAt,
    })
    .from(collections)
    .leftJoin(teams, eq(collections.teamId, teams.id))
    .orderBy(desc(collections.createdAt));
}

// ─── All Coupons ─────────────────────────────────────────────────────────────

export async function getAllCoupons() {
  return db
    .select()
    .from(coupons)
    .orderBy(desc(coupons.createdAt));
}

// ─── Banners ────────────────────────────────────────────────────────────────

export async function getAllBanners() {
  return db
    .select()
    .from(banners)
    .orderBy(banners.sortOrder, desc(banners.createdAt));
}

// ─── Shipping Rules ─────────────────────────────────────────────────────────

export async function getAllShippingRules() {
  return db
    .select()
    .from(shippingRules)
    .orderBy(shippingRules.sortOrder, shippingRules.name);
}

// ─── Export Logs ────────────────────────────────────────────────────────────

export async function getAllExportLogs() {
  return db
    .select({
      id: exportLogs.id,
      fileName: exportLogs.fileName,
      rowCount: exportLogs.rowCount,
      exportType: exportLogs.exportType,
      createdAt: exportLogs.createdAt,
      batchId: exportLogs.batchId,
      batchName: preorderBatches.name,
    })
    .from(exportLogs)
    .leftJoin(preorderBatches, eq(exportLogs.batchId, preorderBatches.id))
    .orderBy(desc(exportLogs.createdAt))
    .limit(100);
}

// ─── Drops ────────────────────────────────────────────────────────────────────

/** Compute real-time drop status based on current time vs start/end. */
export function computeDropStatus(
  drop: { status: string; startTime: Date; endTime: Date | null; maxInventory: number | null; reservedInventory: number }
): 'scheduled' | 'live' | 'sold_out' | 'ended' {
  const now = new Date();
  if (drop.maxInventory !== null && drop.reservedInventory >= drop.maxInventory) return 'sold_out';
  if (now < drop.startTime) return 'scheduled';
  if (drop.endTime && now >= drop.endTime) return 'ended';
  return 'live';
}

export async function getAllDrops() {
  const allDrops = await db
    .select()
    .from(drops)
    .orderBy(drops.startTime);

  return allDrops.map(d => ({
    ...d,
    computedStatus: computeDropStatus(d),
  }));
}

export async function getDropBySlug(slug: string) {
  const [drop] = await db
    .select()
    .from(drops)
    .where(eq(drops.slug, slug))
    .limit(1);

  if (!drop) return null;

  // Fetch products in this drop with their base details and images
  const dropProductRows = await db
    .select({
      dropProductId: dropProducts.id,
      dropPrice: dropProducts.dropPrice,
      dropInventory: dropProducts.dropInventory,
      soldCount: dropProducts.soldCount,
      sortOrder: dropProducts.sortOrder,
      productId: products.id,
      name: products.name,
      slug: products.slug,
      basePrice: products.basePrice,
      compareAtPrice: products.compareAtPrice,
      description: products.description,
      isPreorder: products.isPreorder,
      isLimitedEdition: products.isLimitedEdition,
      teamName: teams.name,
    })
    .from(dropProducts)
    .innerJoin(products, eq(dropProducts.productId, products.id))
    .leftJoin(teams, eq(products.teamId, teams.id))
    .where(eq(dropProducts.dropId, drop.id))
    .orderBy(dropProducts.sortOrder);

  // Fetch primary images for each product
  const productIds = dropProductRows.map(r => r.productId);
  const allImages = productIds.length > 0
    ? await db
        .select()
        .from(productImages)
        .where(sql`${productImages.productId} = ANY(${productIds})`)
    : [];

  const imagesByProduct = allImages.reduce((acc, img) => {
    if (!acc[img.productId]) acc[img.productId] = [];
    const isVideo = img.url.toLowerCase().endsWith('.mp4');
    acc[img.productId].push({ type: isVideo ? 'video' : 'image', src: img.url, alt: img.altText ?? undefined });
    return acc;
  }, {} as Record<string, { type: string; src: string; alt?: string }[]>);

  return {
    ...drop,
    computedStatus: computeDropStatus(drop),
    inventoryRemaining: drop.maxInventory !== null
      ? drop.maxInventory - drop.reservedInventory
      : null,
    products: dropProductRows.map(p => ({
      ...p,
      effectivePrice: p.dropPrice ? parseFloat(p.dropPrice) : parseFloat(p.basePrice),
      compareAtPrice: p.compareAtPrice ? parseFloat(p.compareAtPrice) : null,
      media: imagesByProduct[p.productId] ?? [],
    })),
  };
}

export async function addToWaitlist(dropId: string, email: string, userId?: string) {
  // Check if already on waitlist (will throw on unique constraint violation otherwise)
  const existing = await db
    .select({ id: waitlistEntries.id })
    .from(waitlistEntries)
    .where(and(eq(waitlistEntries.dropId, dropId), eq(waitlistEntries.email, email)))
    .limit(1);

  if (existing.length > 0) return { alreadyRegistered: true };

  await db.insert(waitlistEntries).values({
    dropId,
    email,
    userId: userId ?? null,
  });

  return { alreadyRegistered: false };
}

export async function updateDropStatuses() {
  const now = new Date();

  // scheduled → live
  await db
    .update(drops)
    .set({ status: 'live', updatedAt: now })
    .where(
      and(
        eq(drops.status, 'scheduled'),
        lte(drops.startTime, now)
      )
    );

  // live → ended (when endTime has passed)
  await db
    .update(drops)
    .set({ status: 'ended', updatedAt: now })
    .where(
      and(
        eq(drops.status, 'live'),
        sql`${drops.endTime} IS NOT NULL AND ${drops.endTime} <= ${now}`
      )
    );
}
