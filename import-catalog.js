/**
 * Import script — BPL Product Catalog (Season 1 Launch).
 * Source: BPL_Product_Catalog_Revised.xlsx (4 products, 54 SKU variants).
 * Run with: node import-catalog.js [--archive-others]
 *
 *   --archive-others  Additionally set status='archived' on every product
 *                     NOT in this catalog (i.e. the old demo seed data).
 *                     Reversible — flip status back in the admin if needed.
 *
 * Upserts by slug/SKU, so it is safe to re-run. Note: re-running resets
 * variant stock_quantity to the starting inventory below.
 */
const postgres = require('postgres');
const fs = require('fs');
const path = require('path');

// ─── Connection ──────────────────────────────────────────────────────────────
// Priority: env var → .env.local → legacy hardcoded URL (same as query.js).
function resolveDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const envPath = path.join(__dirname, '.env.local');
  if (fs.existsSync(envPath)) {
    const match = fs.readFileSync(envPath, 'utf8').match(/^DATABASE_URL\s*=\s*"?([^"\r\n]+)"?/m);
    if (match) return match[1];
  }
  return 'postgresql://postgres:w4%24%257-tGvY%3FLWw%25@db.ptrvemibcehswyaaimne.supabase.co:5432/postgres';
}

const sql = postgres(resolveDatabaseUrl(), { prepare: false, connect_timeout: 20 });

// ─── Catalog Data (from BPL_Product_Catalog_Revised.xlsx) ────────────────────

// Category slugs reuse the site's existing CATEGORIES list (src/lib/data/catalog.ts)
// so /shop/<slug> pages keep working: "T-Shirts / *" → tshirts, "Headwear / *" → caps.
const CATEGORIES = [
  { slug: 'tshirts', name: 'T-Shirts', description: 'Premium cotton tees for everyday wear', sortOrder: 0 },
  { slug: 'caps',    name: 'Caps',     description: 'Snapbacks, fitted and performance hats', sortOrder: 1 },
];

const COLLECTIONS = [
  { slug: 'founding-season', name: 'Founding Season', description: 'Core collection for the 2026 Founding Season — Malaysia\'s first structured adult baseball league.', isFeatured: true, sortOrder: 0 },
  { slug: 'founders-drop',   name: 'Founders Drop',   description: 'Limited 500 — the first pieces ever made by BPL. Numbered 001/500 through 500/500. When they\'re gone, they\'re gone.', isFeatured: true, sortOrder: 1 },
];

const PRODUCTS = [
  {
    slug: 'bpl-essential-tee',
    name: 'BPL Essential Tee — Founding Season 2026',
    categorySlug: 'tshirts',
    collectionSlug: 'founding-season',
    description: "The everyday BPL tee. Clean, timeless, made to be worn all season. Premium 200 GSM ringspun cotton, athletic unisex fit, embroidered BPL diamond mark on chest-left. Designed for players, coaches, families, and fans of Malaysia's first structured adult baseball league.",
    shortDescription: 'Official BPL everyday tee. 200 GSM cotton. Founding Season 2026.',
    // Material column says 180 GSM, but title/description/notes/reference sheet
    // all say 200 GSM (raised from 180) — using 200.
    material: '100% Ringspun Cotton, 200 GSM',
    tags: ['T-Shirts', 'Essentials', 'Core Collection', 'Founding Season', 'Unisex', 'BPL Official'],
    price: '80.00',
    status: 'active',
    isFeatured: true,
    isLimitedEdition: false,
    sortOrder: 0,
  },
  {
    slug: 'bpl-founders-tee',
    name: 'BPL Founders Tee — LIMITED DROP',
    categorySlug: 'tshirts',
    collectionSlug: 'founders-drop',
    description: "The first 500 tees ever made by BPL. When they're gone, they're gone. 180 GSM ringspun cotton, tonal 'Founding Season 2026' hem print, embroidered chest mark in gold. Numbered 001/500 through 500/500 inside the collar. For the fans and players who were there at the founding.",
    shortDescription: 'Numbered limited edition. 500 pieces total. Founding Season commemorative.',
    material: '100% Ringspun Cotton, 180 GSM',
    tags: ['T-Shirts', 'Limited Edition', 'Numbered', 'Founders Drop', 'Collectible', 'BPL Official'],
    price: '120.00',
    status: 'active',
    isFeatured: true,
    isLimitedEdition: true,
    sortOrder: 1,
  },
  {
    slug: 'bpl-classic-snapback',
    name: 'BPL Classic Snapback — Official Cap',
    categorySlug: 'caps',
    collectionSlug: 'founding-season',
    description: "Structured 6-panel snapback with embroidered BPL branding. Choose your mark: Full Logo (BPL diamond wordmark) for lifestyle wear, or BPL Monogram (clean 'B' mark) for a minimal look. Adjustable snap closure. One size fits most.",
    shortDescription: 'Official BPL structured snapback. Two logo options.',
    material: 'Cotton Twill',
    tags: ['Snapback', 'Cap', 'Headwear', 'Core Collection', 'BPL Official'],
    price: '100.00',
    status: 'active',
    isFeatured: false,
    isLimitedEdition: false,
    sortOrder: 2,
  },
  {
    slug: 'bpl-performance-cap',
    name: 'BPL Performance Cap — On-Field Collection',
    categorySlug: 'caps',
    collectionSlug: 'founding-season',
    description: 'Lightweight performance cap for players and coaches. Moisture-wicking construction, curved brim, embroidered BPL branding. Built for the field, in the heat. Choose Full Logo or BPL Monogram.',
    shortDescription: 'On-field performance cap. Moisture-wicking. For players.',
    material: 'Performance Polyester (moisture-wicking)',
    tags: ['Performance Cap', 'Headwear', 'On-Field', 'Players', 'BPL Official'],
    price: '100.00',
    status: 'active',
    isFeatured: false,
    isLimitedEdition: false,
    sortOrder: 3,
  },
];

// All 54 SKUs from the "SKU Variants" sheet. Starting stock follows the
// reference sheet's inventory recommendation: XS/S 12 · M/L 30 · XL–3XL 20
// per colour · caps 40 per SKU. Founders Tee totals 432 units (≤ 500 limit).
// Cap colour field carries the logo variant (e.g. "Black / Full Logo") since
// each colour × logo combination is a distinct purchasable SKU.
const VARIANTS = {
  'bpl-essential-tee': [
    { sku: 'BPL-T-ESS-WT-XS',  color: 'White', colorHex: '#FFFFFF', size: 'XS',  price: '80.00', stockQuantity: 12 },
    { sku: 'BPL-T-ESS-WT-S',   color: 'White', colorHex: '#FFFFFF', size: 'S',   price: '80.00', stockQuantity: 12 },
    { sku: 'BPL-T-ESS-WT-M',   color: 'White', colorHex: '#FFFFFF', size: 'M',   price: '80.00', stockQuantity: 30 },
    { sku: 'BPL-T-ESS-WT-L',   color: 'White', colorHex: '#FFFFFF', size: 'L',   price: '80.00', stockQuantity: 30 },
    { sku: 'BPL-T-ESS-WT-XL',  color: 'White', colorHex: '#FFFFFF', size: 'XL',  price: '80.00', stockQuantity: 20 },
    { sku: 'BPL-T-ESS-WT-2XL', color: 'White', colorHex: '#FFFFFF', size: '2XL', price: '80.00', stockQuantity: 20 },
    { sku: 'BPL-T-ESS-WT-3XL', color: 'White', colorHex: '#FFFFFF', size: '3XL', price: '80.00', stockQuantity: 20 },
    { sku: 'BPL-T-ESS-NV-XS',  color: 'Navy',  colorHex: '#152241', size: 'XS',  price: '80.00', stockQuantity: 12 },
    { sku: 'BPL-T-ESS-NV-S',   color: 'Navy',  colorHex: '#152241', size: 'S',   price: '80.00', stockQuantity: 12 },
    { sku: 'BPL-T-ESS-NV-M',   color: 'Navy',  colorHex: '#152241', size: 'M',   price: '80.00', stockQuantity: 30 },
    { sku: 'BPL-T-ESS-NV-L',   color: 'Navy',  colorHex: '#152241', size: 'L',   price: '80.00', stockQuantity: 30 },
    { sku: 'BPL-T-ESS-NV-XL',  color: 'Navy',  colorHex: '#152241', size: 'XL',  price: '80.00', stockQuantity: 20 },
    { sku: 'BPL-T-ESS-NV-2XL', color: 'Navy',  colorHex: '#152241', size: '2XL', price: '80.00', stockQuantity: 20 },
    { sku: 'BPL-T-ESS-NV-3XL', color: 'Navy',  colorHex: '#152241', size: '3XL', price: '80.00', stockQuantity: 20 },
    { sku: 'BPL-T-ESS-RD-XS',  color: 'Red',   colorHex: '#C8102E', size: 'XS',  price: '80.00', stockQuantity: 12 },
    { sku: 'BPL-T-ESS-RD-S',   color: 'Red',   colorHex: '#C8102E', size: 'S',   price: '80.00', stockQuantity: 12 },
    { sku: 'BPL-T-ESS-RD-M',   color: 'Red',   colorHex: '#C8102E', size: 'M',   price: '80.00', stockQuantity: 30 },
    { sku: 'BPL-T-ESS-RD-L',   color: 'Red',   colorHex: '#C8102E', size: 'L',   price: '80.00', stockQuantity: 30 },
    { sku: 'BPL-T-ESS-RD-XL',  color: 'Red',   colorHex: '#C8102E', size: 'XL',  price: '80.00', stockQuantity: 20 },
    { sku: 'BPL-T-ESS-RD-2XL', color: 'Red',   colorHex: '#C8102E', size: '2XL', price: '80.00', stockQuantity: 20 },
    { sku: 'BPL-T-ESS-RD-3XL', color: 'Red',   colorHex: '#C8102E', size: '3XL', price: '80.00', stockQuantity: 20 },
  ],
  'bpl-founders-tee': [
    { sku: 'BPL-T-FDR-BK-XS',  color: 'Black', colorHex: '#000000', size: 'XS',  price: '120.00', stockQuantity: 12 },
    { sku: 'BPL-T-FDR-BK-S',   color: 'Black', colorHex: '#000000', size: 'S',   price: '120.00', stockQuantity: 12 },
    { sku: 'BPL-T-FDR-BK-M',   color: 'Black', colorHex: '#000000', size: 'M',   price: '120.00', stockQuantity: 30 },
    { sku: 'BPL-T-FDR-BK-L',   color: 'Black', colorHex: '#000000', size: 'L',   price: '120.00', stockQuantity: 30 },
    { sku: 'BPL-T-FDR-BK-XL',  color: 'Black', colorHex: '#000000', size: 'XL',  price: '120.00', stockQuantity: 20 },
    { sku: 'BPL-T-FDR-BK-2XL', color: 'Black', colorHex: '#000000', size: '2XL', price: '120.00', stockQuantity: 20 },
    { sku: 'BPL-T-FDR-BK-3XL', color: 'Black', colorHex: '#000000', size: '3XL', price: '120.00', stockQuantity: 20 },
    { sku: 'BPL-T-FDR-WT-XS',  color: 'White', colorHex: '#FFFFFF', size: 'XS',  price: '120.00', stockQuantity: 12 },
    { sku: 'BPL-T-FDR-WT-S',   color: 'White', colorHex: '#FFFFFF', size: 'S',   price: '120.00', stockQuantity: 12 },
    { sku: 'BPL-T-FDR-WT-M',   color: 'White', colorHex: '#FFFFFF', size: 'M',   price: '120.00', stockQuantity: 30 },
    { sku: 'BPL-T-FDR-WT-L',   color: 'White', colorHex: '#FFFFFF', size: 'L',   price: '120.00', stockQuantity: 30 },
    { sku: 'BPL-T-FDR-WT-XL',  color: 'White', colorHex: '#FFFFFF', size: 'XL',  price: '120.00', stockQuantity: 20 },
    { sku: 'BPL-T-FDR-WT-2XL', color: 'White', colorHex: '#FFFFFF', size: '2XL', price: '120.00', stockQuantity: 20 },
    { sku: 'BPL-T-FDR-WT-3XL', color: 'White', colorHex: '#FFFFFF', size: '3XL', price: '120.00', stockQuantity: 20 },
    { sku: 'BPL-T-FDR-NV-XS',  color: 'Navy',  colorHex: '#152241', size: 'XS',  price: '120.00', stockQuantity: 12 },
    { sku: 'BPL-T-FDR-NV-S',   color: 'Navy',  colorHex: '#152241', size: 'S',   price: '120.00', stockQuantity: 12 },
    { sku: 'BPL-T-FDR-NV-M',   color: 'Navy',  colorHex: '#152241', size: 'M',   price: '120.00', stockQuantity: 30 },
    { sku: 'BPL-T-FDR-NV-L',   color: 'Navy',  colorHex: '#152241', size: 'L',   price: '120.00', stockQuantity: 30 },
    { sku: 'BPL-T-FDR-NV-XL',  color: 'Navy',  colorHex: '#152241', size: 'XL',  price: '120.00', stockQuantity: 20 },
    { sku: 'BPL-T-FDR-NV-2XL', color: 'Navy',  colorHex: '#152241', size: '2XL', price: '120.00', stockQuantity: 20 },
    { sku: 'BPL-T-FDR-NV-3XL', color: 'Navy',  colorHex: '#152241', size: '3XL', price: '120.00', stockQuantity: 20 },
  ],
  'bpl-classic-snapback': [
    { sku: 'BPL-C-SNP-BK-FL', color: 'Black / Full Logo',    colorHex: '#000000', size: 'One Size', price: '100.00', stockQuantity: 40 },
    { sku: 'BPL-C-SNP-BK-MG', color: 'Black / BPL Monogram', colorHex: '#000000', size: 'One Size', price: '100.00', stockQuantity: 40 },
    { sku: 'BPL-C-SNP-NV-FL', color: 'Navy / Full Logo',     colorHex: '#152241', size: 'One Size', price: '100.00', stockQuantity: 40 },
    { sku: 'BPL-C-SNP-NV-MG', color: 'Navy / BPL Monogram',  colorHex: '#152241', size: 'One Size', price: '100.00', stockQuantity: 40 },
    { sku: 'BPL-C-SNP-WT-FL', color: 'White / Full Logo',    colorHex: '#FFFFFF', size: 'One Size', price: '100.00', stockQuantity: 40 },
    { sku: 'BPL-C-SNP-WT-MG', color: 'White / BPL Monogram', colorHex: '#FFFFFF', size: 'One Size', price: '100.00', stockQuantity: 40 },
    { sku: 'BPL-C-SNP-RD-FL', color: 'Red / Full Logo',      colorHex: '#C8102E', size: 'One Size', price: '100.00', stockQuantity: 40 },
    { sku: 'BPL-C-SNP-RD-MG', color: 'Red / BPL Monogram',   colorHex: '#C8102E', size: 'One Size', price: '100.00', stockQuantity: 40 },
  ],
  'bpl-performance-cap': [
    { sku: 'BPL-C-PRF-NV-FL', color: 'Navy / Full Logo',     colorHex: '#152241', size: 'One Size', price: '100.00', stockQuantity: 40 },
    { sku: 'BPL-C-PRF-NV-MG', color: 'Navy / BPL Monogram',  colorHex: '#152241', size: 'One Size', price: '100.00', stockQuantity: 40 },
    { sku: 'BPL-C-PRF-BK-FL', color: 'Black / Full Logo',    colorHex: '#000000', size: 'One Size', price: '100.00', stockQuantity: 40 },
    { sku: 'BPL-C-PRF-BK-MG', color: 'Black / BPL Monogram', colorHex: '#000000', size: 'One Size', price: '100.00', stockQuantity: 40 },
  ],
};

// ─── Import ──────────────────────────────────────────────────────────────────

async function importCatalog() {
  console.log('📦 Importing BPL Season 1 catalog...\n');

  console.log('🏷️  Upserting categories...');
  const categoryIdMap = {};
  for (const cat of CATEGORIES) {
    const result = await sql`
      INSERT INTO categories (name, slug, description, sort_order)
      VALUES (${cat.name}, ${cat.slug}, ${cat.description}, ${cat.sortOrder})
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        sort_order = EXCLUDED.sort_order
      RETURNING id, slug
    `;
    categoryIdMap[cat.slug] = result[0].id;
    console.log(`  ✓ ${cat.name}`);
  }

  console.log('\n🗂️  Upserting collections...');
  const collectionIdMap = {};
  for (const col of COLLECTIONS) {
    const result = await sql`
      INSERT INTO collections (name, slug, description, is_active, is_featured, sort_order)
      VALUES (${col.name}, ${col.slug}, ${col.description}, true, ${col.isFeatured}, ${col.sortOrder})
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        is_featured = EXCLUDED.is_featured,
        sort_order = EXCLUDED.sort_order
      RETURNING id, slug
    `;
    collectionIdMap[col.slug] = result[0].id;
    console.log(`  ✓ ${col.name}`);
  }

  console.log('\n👕 Upserting products...');
  const productIdMap = {};
  for (const product of PRODUCTS) {
    const result = await sql`
      INSERT INTO products (
        name, slug, category_id, category, collection_id, description, short_description,
        base_price, status, team_id, is_preorder, is_featured, is_limited_edition,
        tags, sort_order
      )
      VALUES (
        ${product.name}, ${product.slug},
        ${categoryIdMap[product.categorySlug]}, ${product.categorySlug},
        ${collectionIdMap[product.collectionSlug]},
        ${product.description}, ${product.shortDescription},
        ${product.price}, ${product.status}::"product_status", ${null},
        false, ${product.isFeatured}, ${product.isLimitedEdition},
        ${product.tags}, ${product.sortOrder}
      )
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        category_id = EXCLUDED.category_id,
        category = EXCLUDED.category,
        collection_id = EXCLUDED.collection_id,
        description = EXCLUDED.description,
        short_description = EXCLUDED.short_description,
        base_price = EXCLUDED.base_price,
        status = EXCLUDED.status,
        is_featured = EXCLUDED.is_featured,
        is_limited_edition = EXCLUDED.is_limited_edition,
        tags = EXCLUDED.tags,
        sort_order = EXCLUDED.sort_order
      RETURNING id, slug
    `;
    productIdMap[product.slug] = result[0].id;
    console.log(`  ✓ ${product.name}`);
  }

  console.log('\n🔢 Upserting variants...');
  let variantCount = 0;
  for (const product of PRODUCTS) {
    const productId = productIdMap[product.slug];
    const variants = VARIANTS[product.slug];
    for (let i = 0; i < variants.length; i++) {
      const v = variants[i];
      await sql`
        INSERT INTO product_variants (
          product_id, sku, size, color, color_hex, material,
          price, stock_quantity, is_available, sort_order
        )
        VALUES (
          ${productId}, ${v.sku}, ${v.size}, ${v.color}, ${v.colorHex}, ${product.material},
          ${v.price}, ${v.stockQuantity}, true, ${i}
        )
        ON CONFLICT (sku) DO UPDATE SET
          product_id = EXCLUDED.product_id,
          size = EXCLUDED.size,
          color = EXCLUDED.color,
          color_hex = EXCLUDED.color_hex,
          material = EXCLUDED.material,
          price = EXCLUDED.price,
          stock_quantity = EXCLUDED.stock_quantity,
          is_available = EXCLUDED.is_available,
          sort_order = EXCLUDED.sort_order
      `;
      variantCount++;
    }
    console.log(`  ✓ ${variants.length} SKUs for ${product.slug}`);
  }

  if (process.argv.includes('--archive-others')) {
    console.log('\n🗄️  Archiving products not in this catalog...');
    const slugs = PRODUCTS.map(p => p.slug);
    const archived = await sql`
      UPDATE products SET status = 'archived'::"product_status"
      WHERE slug != ALL(${slugs}) AND status != 'archived'
      RETURNING slug
    `;
    for (const row of archived) console.log(`  ✓ archived ${row.slug}`);
    if (archived.length === 0) console.log('  (nothing to archive)');
  }

  const check = await sql`
    SELECT p.slug, count(v.id) AS variants
    FROM products p LEFT JOIN product_variants v ON v.product_id = p.id
    WHERE p.slug = ANY(${PRODUCTS.map(p => p.slug)})
    GROUP BY p.slug ORDER BY p.slug
  `;
  console.log('\n✅ Import complete!');
  for (const row of check) console.log(`   ${row.slug}: ${row.variants} variants`);
  console.log(`   Total: ${PRODUCTS.length} products, ${variantCount} SKUs upserted`);
  await sql.end();
}

importCatalog().catch((err) => {
  console.error('❌ Import failed:', err.message);
  console.error('\nIf this is a connection error, the Supabase project may be paused.');
  console.error('Restore it at https://supabase.com/dashboard, or put the current');
  console.error('DATABASE_URL in .env.local, then re-run: node import-catalog.js');
  process.exit(1);
});
