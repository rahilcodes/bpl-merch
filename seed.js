/**
 * Seed script — reads catalog.ts data and inserts into Supabase DB.
 * Run with: node seed.js
 */
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const postgres = require('postgres');
const { drizzle } = require('drizzle-orm/postgres-js');

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL not set in .env.local');
  process.exit(1);
}

const sql = postgres(connectionString, { prepare: false });
const db = drizzle(sql);

// ─── Catalog Data (inlined from catalog.ts) ──────────────────────────────────

const TEAMS = [
  { slug: 'bears',   name: 'Chicago Bears',       city: 'Chicago',       abbreviation: 'CHI', primaryColor: '#C41E3A', secondaryColor: '#1a1a2e' },
  { slug: 'eagles',  name: 'Philadelphia Eagles',  city: 'Philadelphia',  abbreviation: 'PHI', primaryColor: '#004C54', secondaryColor: '#A5ACAF' },
  { slug: 'thunder', name: 'Oklahoma Thunder',     city: 'Oklahoma City', abbreviation: 'OKC', primaryColor: '#002D62', secondaryColor: '#EF3B24' },
  { slug: 'wolves',  name: 'Minnesota Wolves',     city: 'Minneapolis',   abbreviation: 'MIN', primaryColor: '#0C2340', secondaryColor: '#78BE20' },
  { slug: 'hawks',   name: 'Atlanta Hawks',        city: 'Atlanta',       abbreviation: 'ATL', primaryColor: '#C1121F', secondaryColor: '#1a1a1a' },
  { slug: 'storm',   name: 'Seattle Storm',        city: 'Seattle',       abbreviation: 'SEA', primaryColor: '#005C5C', secondaryColor: '#C4CED3' },
  { slug: 'league',  name: 'BPL All-Stars',        city: null,            abbreviation: 'BPL', primaryColor: '#1a1a2e', secondaryColor: '#C41E3A' },
];

const PRODUCTS = [
  { slug: 'blue-jersey',               name: 'Storm Blue Elite Jersey',          teamSlug: 'storm',   category: 'jerseys', price: '89.99',  compareAtPrice: '109.99', status: 'preorder', isPreorder: true,  estimatedShipDate: 'Jul 2025', isFeatured: true,  isLimitedEdition: true,  totalSold: 38,  description: 'The Storm Blue Elite Jersey is the flagship pre-order for the 2025 season. Made from breathable performance polyester with a tailored athletic fit, moisture-wicking lining, and officially sublimated team graphics.' },
  { slug: 'green-jersey',              name: 'BPL Green Elite Jersey',            teamSlug: 'league',  category: 'jerseys', price: '84.99',  compareAtPrice: '104.99', status: 'preorder', isPreorder: true,  estimatedShipDate: 'Aug 2025', isFeatured: true,  isLimitedEdition: true,  totalSold: 24,  description: 'The BPL Green Elite Jersey is crafted for fans who stand out. Featuring bold sublimated BPL graphics, breathable moisture-wicking polyester, and a premium athletic fit.' },
  { slug: 'chicago-bears-home-jersey', name: 'Chicago Bears Home Jersey',         teamSlug: 'bears',   category: 'jerseys', price: '89.99',  compareAtPrice: '109.99', status: 'preorder', isPreorder: true,  estimatedShipDate: 'Jun 2025', isFeatured: true,  isLimitedEdition: false, totalSold: 142, description: 'Official 2025 home jersey for the Chicago Bears. Moisture-wicking polyester with authentic sublimated graphics.' },
  { slug: 'eagles-away-pinstripe-jersey', name: 'Eagles Away Pinstripe Jersey',   teamSlug: 'eagles',  category: 'jerseys', price: '94.99',  compareAtPrice: null,     status: 'preorder', isPreorder: true,  estimatedShipDate: 'Jul 2025', isFeatured: true,  isLimitedEdition: true,  totalSold: 89,  description: 'The away pinstripe jersey for the Philadelphia Eagles. Limited run.' },
  { slug: 'thunder-road-jersey',        name: 'Thunder Road Jersey',              teamSlug: 'thunder', category: 'jerseys', price: '84.99',  compareAtPrice: null,     status: 'active',   isPreorder: false, estimatedShipDate: null,       isFeatured: false, isLimitedEdition: false, totalSold: 54,  description: 'The Thunder Road Jersey for Oklahoma Thunder fans.' },
  { slug: 'wolves-home-jersey',         name: 'Wolves Home Jersey',               teamSlug: 'wolves',  category: 'jerseys', price: '79.99',  compareAtPrice: null,     status: 'preorder', isPreorder: true,  estimatedShipDate: 'Aug 2025', isFeatured: false, isLimitedEdition: false, totalSold: 31,  description: 'Official home jersey for Minnesota Wolves.' },
  { slug: 'hawks-crimson-jersey',       name: 'Hawks Crimson Jersey',             teamSlug: 'hawks',   category: 'jerseys', price: '89.99',  compareAtPrice: null,     status: 'preorder', isPreorder: true,  estimatedShipDate: 'Jul 2025', isFeatured: false, isLimitedEdition: false, totalSold: 67,  description: 'The crimson home jersey for Atlanta Hawks fans.' },
  { slug: 'storm-teal-home-jersey',     name: 'Storm Teal Home Jersey',           teamSlug: 'storm',   category: 'jerseys', price: '84.99',  compareAtPrice: null,     status: 'active',   isPreorder: false, estimatedShipDate: null,       isFeatured: false, isLimitedEdition: false, totalSold: 28,  description: 'The Pacific Teal home jersey for Seattle Storm.' },
  { slug: 'bpl-all-star-jersey',        name: 'BPL All-Star Jersey',              teamSlug: 'league',  category: 'jerseys', price: '119.99', compareAtPrice: '139.99', status: 'preorder', isPreorder: true,  estimatedShipDate: 'Jul 2025', isFeatured: true,  isLimitedEdition: true,  totalSold: 203, description: 'The official All-Star jersey. Limited edition.' },
  { slug: 'bears-fan-tee',             name: 'Bears Fan Tee',                     teamSlug: 'bears',   category: 'tshirts', price: '34.99',  compareAtPrice: null,     status: 'active',   isPreorder: false, estimatedShipDate: null,       isFeatured: false, isLimitedEdition: false, totalSold: 211, description: 'Comfortable Bears fan tee in premium cotton.' },
  { slug: 'eagles-crest-tee',          name: 'Eagles Crest Tee',                  teamSlug: 'eagles',  category: 'tshirts', price: '32.99',  compareAtPrice: null,     status: 'active',   isPreorder: false, estimatedShipDate: null,       isFeatured: false, isLimitedEdition: false, totalSold: 89,  description: 'Eagles crest graphic tee.' },
  { slug: 'bpl-league-crest-tee',      name: 'BPL League Crest Tee',              teamSlug: 'league',  category: 'tshirts', price: '29.99',  compareAtPrice: null,     status: 'active',   isPreorder: false, estimatedShipDate: null,       isFeatured: true,  isLimitedEdition: false, totalSold: 342, description: 'The official BPL League crest tee. A fan favourite.' },
  { slug: 'thunder-strike-tee',        name: 'Thunder Strike Tee',                teamSlug: 'thunder', category: 'tshirts', price: '32.99',  compareAtPrice: null,     status: 'active',   isPreorder: false, estimatedShipDate: null,       isFeatured: false, isLimitedEdition: false, totalSold: 56,  description: 'Thunder Strike graphic tee for Oklahoma Thunder fans.' },
  { slug: 'wolves-howl-tee',           name: 'Wolves Howl Tee',                   teamSlug: 'wolves',  category: 'tshirts', price: '29.99',  compareAtPrice: null,     status: 'active',   isPreorder: false, estimatedShipDate: null,       isFeatured: false, isLimitedEdition: false, totalSold: 41,  description: 'Minnesota Wolves fan tee.' },
  { slug: 'championship-tee-2025',     name: 'Championship Tee 2025',             teamSlug: 'league',  category: 'tshirts', price: '39.99',  compareAtPrice: null,     status: 'preorder', isPreorder: true,  estimatedShipDate: 'Jun 2025', isFeatured: false, isLimitedEdition: true,  totalSold: 28,  description: 'Limited edition Championship 2025 tee.' },
  { slug: 'bears-fleece-hoodie',       name: 'Bears Fleece Hoodie',               teamSlug: 'bears',   category: 'hoodies', price: '74.99',  compareAtPrice: null,     status: 'active',   isPreorder: false, estimatedShipDate: null,       isFeatured: false, isLimitedEdition: false, totalSold: 128, description: 'Premium fleece hoodie for Chicago Bears fans.' },
  { slug: 'wolves-fleece-hoodie',      name: 'Wolves Fleece Hoodie',              teamSlug: 'wolves',  category: 'hoodies', price: '79.99',  compareAtPrice: null,     status: 'active',   isPreorder: false, estimatedShipDate: null,       isFeatured: true,  isLimitedEdition: false, totalSold: 97,  description: 'Cosy fleece hoodie for Minnesota Wolves fans.' },
  { slug: 'bpl-league-zip-hoodie',     name: 'BPL League Zip Hoodie',             teamSlug: 'league',  category: 'hoodies', price: '89.99',  compareAtPrice: '99.99',  status: 'active',   isPreorder: false, estimatedShipDate: null,       isFeatured: false, isLimitedEdition: false, totalSold: 214, description: 'Full-zip BPL League hoodie in premium fleece.' },
  { slug: 'storm-pacific-hoodie',      name: 'Storm Pacific Hoodie',              teamSlug: 'storm',   category: 'hoodies', price: '74.99',  compareAtPrice: null,     status: 'preorder', isPreorder: true,  estimatedShipDate: 'Sep 2025', isFeatured: false, isLimitedEdition: false, totalSold: 19,  description: 'Pacific Teal hoodie for Seattle Storm fans.' },
  { slug: 'thunder-classic-snapback',  name: 'Thunder Classic Snapback',          teamSlug: 'thunder', category: 'caps',    price: '44.99',  compareAtPrice: '54.99',  status: 'active',   isPreorder: false, estimatedShipDate: null,       isFeatured: true,  isLimitedEdition: false, totalSold: 189, description: 'Classic Navy/Red snapback cap for Oklahoma Thunder.' },
  { slug: 'storm-authentic-cap',       name: 'Storm Authentic Cap',               teamSlug: 'storm',   category: 'caps',    price: '39.99',  compareAtPrice: '49.99',  status: 'active',   isPreorder: false, estimatedShipDate: null,       isFeatured: false, isLimitedEdition: false, totalSold: 77,  description: 'Authentic on-field cap for Seattle Storm.' },
  { slug: 'bears-home-fitted-cap',     name: 'Bears Home Fitted Cap',             teamSlug: 'bears',   category: 'caps',    price: '42.99',  compareAtPrice: null,     status: 'preorder', isPreorder: true,  estimatedShipDate: 'Jul 2025', isFeatured: false, isLimitedEdition: false, totalSold: 45,  description: 'Fitted cap for the Chicago Bears home kit.' },
  { slug: 'bpl-league-trucker-cap',    name: 'BPL League Trucker Cap',            teamSlug: 'league',  category: 'caps',    price: '34.99',  compareAtPrice: null,     status: 'active',   isPreorder: false, estimatedShipDate: null,       isFeatured: false, isLimitedEdition: false, totalSold: 134, description: 'Classic trucker cap with BPL League branding.' },
  { slug: 'hawks-crimson-snapback',    name: 'Hawks Crimson Snapback',            teamSlug: 'hawks',   category: 'caps',    price: '39.99',  compareAtPrice: null,     status: 'active',   isPreorder: false, estimatedShipDate: null,       isFeatured: false, isLimitedEdition: false, totalSold: 63,  description: 'Crimson snapback for Atlanta Hawks fans.' },
  { slug: 'bpl-league-bomber-jacket',  name: 'BPL Bomber Jacket',                 teamSlug: 'league',  category: 'jackets', price: '149.99', compareAtPrice: '179.99', status: 'preorder', isPreorder: true,  estimatedShipDate: 'Aug 2025', isFeatured: true,  isLimitedEdition: true,  totalSold: 56,  description: 'Premium satin bomber jacket. League edition — made in limited numbers only.' },
  { slug: 'bears-track-jacket',        name: 'Bears Track Jacket',                teamSlug: 'bears',   category: 'jackets', price: '109.99', compareAtPrice: null,     status: 'active',   isPreorder: false, estimatedShipDate: null,       isFeatured: false, isLimitedEdition: false, totalSold: 38,  description: 'Lightweight track jacket for Chicago Bears fans.' },
  { slug: 'bpl-duffle-bag',            name: 'BPL Duffle Bag',                    teamSlug: 'league',  category: 'accessories', price: '59.99', compareAtPrice: null, status: 'active',   isPreorder: false, estimatedShipDate: null,       isFeatured: false, isLimitedEdition: false, totalSold: 92,  description: 'Spacious BPL duffle bag for training and travel.' },
  { slug: 'hawks-home-batting-helmet', name: 'Hawks Batting Helmet',              teamSlug: 'hawks',   category: 'accessories', price: '124.99', compareAtPrice: null, status: 'preorder', isPreorder: true,  estimatedShipDate: 'Sep 2025', isFeatured: false, isLimitedEdition: false, totalSold: 14,  description: 'Official batting helmet for Atlanta Hawks.' },
  { slug: 'bpl-fan-wristband-set',     name: 'BPL Fan Wristband Set',             teamSlug: 'league',  category: 'accessories', price: '14.99', compareAtPrice: null, status: 'active',   isPreorder: false, estimatedShipDate: null,       isFeatured: false, isLimitedEdition: false, totalSold: 178, description: 'Set of 3 fan wristbands in BPL team colors.' },
];

const PRODUCT_SIZES = {
  'jerseys': ['Youth S', 'Youth M', 'S', 'M', 'L', 'XL', 'XXL', '3XL'],
  'tshirts': ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  'hoodies': ['S', 'M', 'L', 'XL', 'XXL', '3XL'],
  'caps': ['One Size'],
  'jackets': ['S', 'M', 'L', 'XL', 'XXL'],
  'accessories': ['One Size'],
};

async function seed() {
  console.log('🌱 Starting seed...\n');

  // 1. Insert teams
  console.log('📋 Inserting teams...');
  const teamIdMap = {};
  for (const team of TEAMS) {
    const result = await sql`
      INSERT INTO teams (name, slug, city, abbreviation, primary_color, secondary_color, is_active, sort_order)
      VALUES (${team.name}, ${team.slug}, ${team.city}, ${team.abbreviation}, ${team.primaryColor}, ${team.secondaryColor}, true, 0)
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        city = EXCLUDED.city,
        abbreviation = EXCLUDED.abbreviation,
        primary_color = EXCLUDED.primary_color,
        secondary_color = EXCLUDED.secondary_color
      RETURNING id, slug
    `;
    teamIdMap[team.slug] = result[0].id;
    console.log(`  ✓ ${team.name}`);
  }

  // 2. Insert products
  console.log('\n📦 Inserting products...');
  const productIdMap = {};
  for (const product of PRODUCTS) {
    const teamId = teamIdMap[product.teamSlug] || null;
    const result = await sql`
      INSERT INTO products (
        name, slug, category, description, base_price, compare_at_price,
        status, team_id, is_preorder, estimated_ship_date,
        is_featured, is_limited_edition, total_sold, sort_order
      )
      VALUES (
        ${product.name}, ${product.slug}, ${product.category}, ${product.description},
        ${product.price}, ${product.compareAtPrice},
        ${product.status}::"product_status", ${teamId},
        ${product.isPreorder}, ${product.estimatedShipDate},
        ${product.isFeatured}, ${product.isLimitedEdition},
        ${product.totalSold}, 0
      )
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        base_price = EXCLUDED.base_price,
        compare_at_price = EXCLUDED.compare_at_price,
        status = EXCLUDED.status,
        team_id = EXCLUDED.team_id,
        is_preorder = EXCLUDED.is_preorder,
        estimated_ship_date = EXCLUDED.estimated_ship_date,
        is_featured = EXCLUDED.is_featured,
        is_limited_edition = EXCLUDED.is_limited_edition,
        total_sold = EXCLUDED.total_sold
      RETURNING id, slug
    `;
    productIdMap[product.slug] = result[0].id;
    console.log(`  ✓ ${product.name}`);
  }

  // 3. Insert product variants (sizes)
  console.log('\n🔢 Inserting variants...');
  for (const product of PRODUCTS) {
    const productId = productIdMap[product.slug];
    const sizes = PRODUCT_SIZES[product.category] || ['One Size'];
    for (let i = 0; i < sizes.length; i++) {
      const size = sizes[i];
      const sku = `${product.slug.toUpperCase().replace(/-/g, '')}-${size.replace(/\s+/g, '-').toUpperCase()}`;
      await sql`
        INSERT INTO product_variants (product_id, sku, size, price, stock_quantity, is_available, sort_order)
        VALUES (${productId}, ${sku}, ${size}, ${product.price}, ${product.isPreorder ? 999 : 50}, true, ${i})
        ON CONFLICT (sku) DO NOTHING
      `;
    }

    // Insert dummy product image
    const imageUrl = `/products/${product.slug}/front.png`;
    await sql`
      INSERT INTO product_images (product_id, url, is_primary, sort_order)
      VALUES (${productId}, ${imageUrl}, true, 0)
    `;
  }
  console.log(`  ✓ Variants and images created for ${PRODUCTS.length} products`);

  console.log('\n✅ Seed complete!');
  console.log(`   ${TEAMS.length} teams`);
  console.log(`   ${PRODUCTS.length} products`);
  await sql.end();
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
