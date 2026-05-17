import { config } from 'dotenv';
config({ path: '.env.local' });

import { db } from './client';
import { teams, categories, drops, products, productImages, productVariants } from './schema';
import { eq, inArray } from 'drizzle-orm';
import fs from 'fs';
import path from 'path';

// --- DATA DEFINITIONS ---

const SEED_TEAMS = [
  { slug: 'urgentz', name: 'URGENTZ', managerName: 'Abu Abbas Azimi Bin Abu Bakar', primaryColor: '#FF69B4', secondaryColor: '#000000', playerCount: 26, wins: 0, losses: 1, abbreviation: 'URG' },
  { slug: 'sunway', name: 'Sunway', managerName: 'Kento Yamada', primaryColor: '#FFFFFF', secondaryColor: '#808080', playerCount: 25, wins: 1, losses: 0, abbreviation: 'CUB' }, // Changed to CUB as per new prompt
  { slug: 'klang-ravens', name: 'Klang Ravens', managerName: 'Riley Pitts', primaryColor: '#800080', secondaryColor: '#4B0082', playerCount: 21, wins: 0, losses: 1, abbreviation: 'RAV' },
  { slug: 'raiders-bc', name: 'Raiders Baseball Club', managerName: 'Shinji Konishi', primaryColor: '#000000', secondaryColor: '#FFFFFF', playerCount: 21, wins: 0, losses: 1, abbreviation: 'RAI' }, // Changed to RAI
  { slug: 'kl-dragons', name: 'KL Dragons', managerName: 'Thomas Kim', primaryColor: '#FFFFFF', secondaryColor: '#0000FF', playerCount: 19, wins: 1, losses: 0, abbreviation: 'DRG' },
  { slug: 'guardians', name: 'Guardians', managerName: 'Keita Sadahiro', primaryColor: '#FF0000', secondaryColor: '#808080', playerCount: 19, wins: 1, losses: 0, abbreviation: 'GRD' },
  { slug: 'pendekar-besbol', name: 'Pendekar Besbol Team', managerName: 'TBD', primaryColor: '#FFFFFF', secondaryColor: '#0000FF', playerCount: null, wins: null, losses: null, abbreviation: 'PEN' },
];

const SEED_CATEGORIES = [
  { name: 'Tees', slug: 'tees' },
  { name: 'Long Sleeves', slug: 'long-sleeves' },
  { name: 'Polos', slug: 'polos' },
  { name: 'Crewnecks', slug: 'crewnecks' },
  { name: 'Jerseys', slug: 'jerseys' },
  { name: 'Caps', slug: 'caps' },
  { name: 'Bottoms', slug: 'bottoms' },
  { name: 'Accessories', slug: 'accessories' },
  { name: 'Pro Gear', slug: 'pro-gear' },
  { name: 'Women\'s', slug: 'womens' },
  { name: 'Limited Edition', slug: 'limited-edition' },
];

const SEED_DROPS = [
  { name: 'Core', slug: 'core', startTime: new Date('2024-01-01'), status: 'live' as const },
  { name: 'Founders', slug: 'drop-01', startTime: new Date(Date.now() - 30 * 86400000), status: 'ended' as const },
  { name: 'Founding Seven', slug: 'drop-02', startTime: new Date(), endTime: new Date(Date.now() + 14 * 86400000), status: 'live' as const },
  { name: 'Padang & Pro', slug: 'drop-03', startTime: new Date(Date.now() + 30 * 86400000), status: 'scheduled' as const },
  { name: 'Champions', slug: 'drop-04', startTime: new Date(Date.now() + 60 * 86400000), status: 'scheduled' as const },
  { name: 'Merdeka', slug: 'drop-05', startTime: new Date(Date.now() + 90 * 86400000), status: 'scheduled' as const },
  { name: 'BPL x MOZAC', slug: 'drop-06', startTime: new Date(Date.now() + 120 * 86400000), status: 'scheduled' as const },
  { name: 'Vault', slug: 'drop-07', startTime: new Date(Date.now() + 150 * 86400000), status: 'scheduled' as const },
];

// --- GENERATOR LOGIC ---

type SKUDefinition = {
  name: string;
  category: string; 
  categoryCode: string;
  dropCode: string;
  typeCode: string;
  basePrice: string;
  sizes: string[];
  colors?: { name: string; code: string }[];
  teamVariant?: string; // e.g. URG
  teamSlug?: string;
  isPersonalizable?: boolean;
  isLimited?: boolean;
};

const SIZES_STANDARD = ['XS', 'S', 'M', 'L', 'XL', '2XL'];
const SIZES_WOMENS = ['XS', 'S', 'M', 'L', 'XL'];
const SIZES_OSFA = ['OSFA'];

const COLORS_CORE = [
  { name: 'Navy', code: 'NV' },
  { name: 'Cream', code: 'CR' },
  { name: 'Black', code: 'BK' }
];

const allProductsToGenerate: SKUDefinition[] = [];

// 1. CORE PRODUCTS (DROP = CR)
allProductsToGenerate.push(
  { name: 'BPL Founders Tee', category: 'tees', categoryCode: 'T', dropCode: 'CR', typeCode: 'PR', basePrice: '99', sizes: SIZES_STANDARD, colors: COLORS_CORE },
  { name: 'BPL Long Sleeve Tee', category: 'long-sleeves', categoryCode: 'LS', dropCode: 'CR', typeCode: 'PR', basePrice: '129', sizes: SIZES_STANDARD, colors: COLORS_CORE },
  { name: 'BPL Polo Shirt', category: 'polos', categoryCode: 'PO', dropCode: 'CR', typeCode: 'PR', basePrice: '149', sizes: SIZES_STANDARD, colors: COLORS_CORE },
  { name: 'BPL Lightweight Crewneck', category: 'crewnecks', categoryCode: 'CN', dropCode: 'CR', typeCode: 'PR', basePrice: '179', sizes: SIZES_STANDARD, colors: [{name: 'Navy', code: 'NV'}, {name: 'Cream', code: 'CR'}] },
  { name: 'BPL Snapback', category: 'caps', categoryCode: 'C', dropCode: 'CR', typeCode: 'SN', basePrice: '129', sizes: SIZES_OSFA, colors: [{name: 'Navy/Gold', code: 'GD'}] },
  { name: 'BPL Fitted Cap', category: 'caps', categoryCode: 'C', dropCode: 'CR', typeCode: 'FT', basePrice: '189', sizes: SIZES_OSFA, colors: [{name: 'Navy', code: 'NV'}] },
  { name: 'BPL Dad Hat', category: 'caps', categoryCode: 'C', dropCode: 'CR', typeCode: 'DD', basePrice: '99', sizes: SIZES_OSFA, colors: [{name: 'Cream', code: 'CR'}] },
  { name: 'BPL Joggers (Lightweight)', category: 'bottoms', categoryCode: 'BT', dropCode: 'CR', typeCode: 'JG', basePrice: '199', sizes: SIZES_STANDARD, colors: [{name:'Navy', code:'NV'}, {name:'Black', code:'BK'}] },
  { name: 'BPL Mesh Shorts', category: 'bottoms', categoryCode: 'BT', dropCode: 'CR', typeCode: 'SH', basePrice: '159', sizes: SIZES_STANDARD, colors: [{name:'Navy', code:'NV'}, {name:'Black', code:'BK'}] },
);

// 2. WOMEN'S PRODUCTS (DROP = CR, Category = W)
allProductsToGenerate.push(
  { name: "Women's BPL Tee", category: 'womens', categoryCode: 'W', dropCode: 'CR', typeCode: 'PR', basePrice: '99', sizes: SIZES_WOMENS, colors: [{name:'Navy', code:'NV'}, {name:'Cream', code:'CR'}] },
  { name: "Women's BPL Crop Tee", category: 'womens', categoryCode: 'W', dropCode: 'CR', typeCode: 'PR', basePrice: '99', sizes: SIZES_WOMENS, colors: [{name:'Navy', code:'NV'}] },
  { name: "Women's BPL Long Sleeve", category: 'womens', categoryCode: 'W', dropCode: 'CR', typeCode: 'PR', basePrice: '129', sizes: SIZES_WOMENS, colors: [{name:'Navy', code:'NV'}, {name:'Cream', code:'CR'}] },
  { name: "Women's BPL Polo", category: 'womens', categoryCode: 'W', dropCode: 'CR', typeCode: 'PR', basePrice: '149', sizes: SIZES_WOMENS, colors: [{name:'Navy/Gold', code:'GD'}] },
  { name: "Women's BPL Curved Brim Cap", category: 'womens', categoryCode: 'W', dropCode: 'CR', typeCode: 'DD', basePrice: '119', sizes: SIZES_OSFA, colors: [{name:'Navy', code:'NV'}, {name:'Cream', code:'CR'}] },
);

for (const team of SEED_TEAMS) {
  allProductsToGenerate.push(
    { name: `Women's ${team.name} Team Jersey (Fitted Replica)`, category: 'womens', categoryCode: 'W', dropCode: '02', typeCode: 'RP', basePrice: '299', sizes: SIZES_WOMENS, teamVariant: team.abbreviation, teamSlug: team.slug },
    { name: `Women's ${team.name} Team Jersey (Sublimated)`, category: 'womens', categoryCode: 'W', dropCode: '02', typeCode: 'SB', basePrice: '199', sizes: SIZES_WOMENS, teamVariant: team.abbreviation, teamSlug: team.slug },
  );
}

// 3. TEAM PRODUCTS (DROP = 02)
for (const team of SEED_TEAMS) {
  allProductsToGenerate.push(
    { name: `${team.name} Team Tee`, category: 'tees', categoryCode: 'T', dropCode: '02', typeCode: 'PR', basePrice: '119', sizes: SIZES_STANDARD, teamVariant: team.abbreviation, teamSlug: team.slug },
    { name: `${team.name} Team Long Sleeve`, category: 'long-sleeves', categoryCode: 'LS', dropCode: '02', typeCode: 'PR', basePrice: '149', sizes: SIZES_STANDARD, teamVariant: team.abbreviation, teamSlug: team.slug },
    { name: `${team.name} Team Polo`, category: 'polos', categoryCode: 'PO', dropCode: '02', typeCode: 'PR', basePrice: '169', sizes: SIZES_STANDARD, teamVariant: team.abbreviation, teamSlug: team.slug },
    { name: `${team.name} Team Sublimated Jersey`, category: 'jerseys', categoryCode: 'J', dropCode: '02', typeCode: 'SB', basePrice: '199', sizes: SIZES_STANDARD, teamVariant: team.abbreviation, teamSlug: team.slug },
    { name: `${team.name} Team Replica Jersey`, category: 'jerseys', categoryCode: 'J', dropCode: '02', typeCode: 'RP', basePrice: '299', sizes: SIZES_STANDARD, teamVariant: team.abbreviation, teamSlug: team.slug },
    { name: `${team.name} Team Authentic Jersey`, category: 'jerseys', categoryCode: 'J', dropCode: '02', typeCode: 'AU', basePrice: '499', sizes: SIZES_STANDARD, teamVariant: team.abbreviation, teamSlug: team.slug, isPersonalizable: true },
    { name: `${team.name} Team Snapback`, category: 'caps', categoryCode: 'C', dropCode: '02', typeCode: 'SN', basePrice: '149', sizes: SIZES_OSFA, teamVariant: team.abbreviation, teamSlug: team.slug },
  );
}

// 4. ACCESSORIES (DROP = 03)
allProductsToGenerate.push(
  { name: 'BPL Padang 2.0L Thermos - Navy', category: 'accessories', categoryCode: 'A', dropCode: '03', typeCode: 'PR', basePrice: '299', sizes: SIZES_OSFA, colors: [{name:'Navy', code:'NV'}] },
  { name: 'BPL Padang 2.0L Thermos - Cream', category: 'accessories', categoryCode: 'A', dropCode: '03', typeCode: 'PR', basePrice: '299', sizes: SIZES_OSFA, colors: [{name:'Cream', code:'CR'}] },
  { name: 'BPL Padang 2.0L Thermos - Black/Gold', category: 'accessories', categoryCode: 'A', dropCode: '03', typeCode: 'PR', basePrice: '299', sizes: SIZES_OSFA, colors: [{name:'Black/Gold', code:'GD'}] },
  { name: 'BPL Wristband Pack (2pc)', category: 'accessories', categoryCode: 'A', dropCode: '03', typeCode: 'PR', basePrice: '49', sizes: SIZES_OSFA, colors: [{name:'Standard', code:'NV'}] },
  { name: 'BPL Crew Socks (3-pack)', category: 'accessories', categoryCode: 'A', dropCode: '03', typeCode: 'PR', basePrice: '79', sizes: SIZES_OSFA, colors: [{name:'Standard', code:'WH'}] },
  { name: 'BPL Woven Lanyard', category: 'accessories', categoryCode: 'A', dropCode: '03', typeCode: 'PR', basePrice: '39', sizes: SIZES_OSFA, colors: [{name:'Standard', code:'NV'}] },
  { name: 'BPL Premium Tote Bag - Canvas Cream', category: 'accessories', categoryCode: 'A', dropCode: '03', typeCode: 'PR', basePrice: '119', sizes: SIZES_OSFA, colors: [{name:'Cream', code:'CR'}] },
  { name: 'BPL Pin Set (3-pin)', category: 'accessories', categoryCode: 'A', dropCode: '03', typeCode: 'PR', basePrice: '49', sizes: SIZES_OSFA, colors: [{name:'Standard', code:'GD'}] },
  { name: 'BPL Patch Pack (4 iron-on patches)', category: 'accessories', categoryCode: 'A', dropCode: '03', typeCode: 'PR', basePrice: '59', sizes: SIZES_OSFA, colors: [{name:'Standard', code:'GD'}] },
  { name: 'BPL Sticker Pack (Set of 8)', category: 'accessories', categoryCode: 'A', dropCode: '03', typeCode: 'PR', basePrice: '29', sizes: SIZES_OSFA, colors: [{name:'Standard', code:'NV'}] },
);

// 5. PRO GEAR
allProductsToGenerate.push(
  { name: 'BPL Bat Bag (Rolling)', category: 'pro-gear', categoryCode: 'L', dropCode: '03', typeCode: 'PR', basePrice: '449', sizes: SIZES_OSFA, colors: [{name:'Black', code:'BK'}] },
  { name: 'BPL Glove - Left-Hand 11.5"', category: 'pro-gear', categoryCode: 'L', dropCode: '03', typeCode: 'PR', basePrice: '599', sizes: SIZES_OSFA, colors: [{name:'LH 11.5', code:'LH1'}] },
  { name: 'BPL Glove - Left-Hand 12"', category: 'pro-gear', categoryCode: 'L', dropCode: '03', typeCode: 'PR', basePrice: '599', sizes: SIZES_OSFA, colors: [{name:'LH 12', code:'LH2'}] },
  { name: 'BPL Glove - Right-Hand 11.5"', category: 'pro-gear', categoryCode: 'L', dropCode: '03', typeCode: 'PR', basePrice: '599', sizes: SIZES_OSFA, colors: [{name:'RH 11.5', code:'RH1'}] },
  { name: 'BPL Glove - Right-Hand 12"', category: 'pro-gear', categoryCode: 'L', dropCode: '03', typeCode: 'PR', basePrice: '599', sizes: SIZES_OSFA, colors: [{name:'RH 12', code:'RH2'}] },
);

// 6. LIMITED EDITION PRODUCTS (Drops 04-07)
allProductsToGenerate.push(
  // Drop 04
  { name: 'Champions Crewneck (Lightweight)', category: 'limited-edition', categoryCode: 'LE', dropCode: '04', typeCode: 'PR', basePrice: '349', sizes: SIZES_STANDARD, colors: [{name:'Gold', code:'GD'}], isLimited: true },
  { name: 'Champions Long Sleeve Tee (Numbered)', category: 'limited-edition', categoryCode: 'LE', dropCode: '04', typeCode: 'PR', basePrice: '199', sizes: SIZES_STANDARD, colors: [{name:'Black', code:'BK'}], isLimited: true },
  { name: 'Champions Ring Pendant (Replica)', category: 'limited-edition', categoryCode: 'LE', dropCode: '04', typeCode: 'PR', basePrice: '199', sizes: SIZES_OSFA, colors: [{name:'Gold', code:'GD'}], isLimited: true },
  { name: 'Champions Tee (Numbered 001–500)', category: 'limited-edition', categoryCode: 'LE', dropCode: '04', typeCode: 'PR', basePrice: '149', sizes: SIZES_STANDARD, colors: [{name:'White', code:'WH'}], isLimited: true },
  
  // Drop 05
  { name: 'Merdeka Edition Sublimated Jersey', category: 'limited-edition', categoryCode: 'LE', dropCode: '05', typeCode: 'SB', basePrice: '349', sizes: SIZES_STANDARD, colors: [{name:'Merdeka', code:'MD'}], isLimited: true },
  { name: 'Merdeka Cap (Limited)', category: 'limited-edition', categoryCode: 'LE', dropCode: '05', typeCode: 'SN', basePrice: '179', sizes: SIZES_OSFA, colors: [{name:'Merdeka', code:'MD'}], isLimited: true },
  { name: 'Merdeka "Malaysia Boleh" Tee', category: 'limited-edition', categoryCode: 'LE', dropCode: '05', typeCode: 'PR', basePrice: '129', sizes: SIZES_STANDARD, colors: [{name:'Yellow', code:'YL'}], isLimited: true },
  { name: 'Merdeka Polo (Limited)', category: 'limited-edition', categoryCode: 'LE', dropCode: '05', typeCode: 'PR', basePrice: '199', sizes: SIZES_STANDARD, colors: [{name:'Blue', code:'BL'}], isLimited: true },
  
  // Drop 06
  { name: 'BPL x MOZAC Lightweight Crewneck', category: 'limited-edition', categoryCode: 'LE', dropCode: '06', typeCode: 'CN', basePrice: '289', sizes: SIZES_STANDARD, colors: [{name:'Navy', code:'NV'}], isLimited: true },
  { name: 'BPL x MOZAC Cap (50/50 Split)', category: 'limited-edition', categoryCode: 'LE', dropCode: '06', typeCode: 'SN', basePrice: '179', sizes: SIZES_OSFA, colors: [{name:'Split', code:'SP'}], isLimited: true },
  { name: 'BPL x MOZAC Tee', category: 'limited-edition', categoryCode: 'LE', dropCode: '06', typeCode: 'PR', basePrice: '149', sizes: SIZES_STANDARD, colors: [{name:'White', code:'WH'}], isLimited: true },
  { name: 'BPL x MOZAC Polo (Limited)', category: 'limited-edition', categoryCode: 'LE', dropCode: '06', typeCode: 'PO', basePrice: '199', sizes: SIZES_STANDARD, colors: [{name:'Red', code:'RD'}], isLimited: true },

  // Drop 07
  { name: 'Founding Season Trading Cards', category: 'limited-edition', categoryCode: 'LE', dropCode: '07', typeCode: 'PR', basePrice: '99', sizes: SIZES_OSFA, colors: [{name:'Standard', code:'ST'}], isLimited: true },
  { name: 'Founding Season Yearbook', category: 'limited-edition', categoryCode: 'LE', dropCode: '07', typeCode: 'PR', basePrice: '199', sizes: SIZES_OSFA, colors: [{name:'Standard', code:'ST'}], isLimited: true },
  { name: 'Founders Numbered Print (Signed)', category: 'limited-edition', categoryCode: 'LE', dropCode: '07', typeCode: 'PR', basePrice: '149', sizes: SIZES_OSFA, colors: [{name:'Standard', code:'ST'}], isLimited: true },
);


function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
}

async function runSeed() {
  console.log('🌱 Starting database catalog generation...');

  // 1. Seed Categories
  const categoryMap = new Map<string, string>();
  for (const cat of SEED_CATEGORIES) {
    let [category] = await db.select().from(categories).where(eq(categories.slug, cat.slug));
    if (!category) {
      const [newCat] = await db.insert(categories).values(cat).returning();
      category = newCat;
      console.log(`Created category: ${cat.name}`);
    }
    categoryMap.set(cat.slug, category.id);
  }

  // 2. Seed Drops
  const dropMap = new Map<string, string>();
  for (const d of SEED_DROPS) {
    let [drop] = await db.select().from(drops).where(eq(drops.slug, d.slug));
    if (!drop) {
      const [newDrop] = await db.insert(drops).values(d).returning();
      drop = newDrop;
      console.log(`Created drop: ${d.name}`);
    }
    dropMap.set(d.slug, drop.id);
  }

  // 3. Seed Teams
  const teamMap = new Map<string, string>();
  for (const t of SEED_TEAMS) {
    let [team] = await db.select().from(teams).where(eq(teams.slug, t.slug));
    if (team) {
      const [updatedTeam] = await db.update(teams).set(t).where(eq(teams.id, team.id)).returning();
      team = updatedTeam;
    } else {
      const [newTeam] = await db.insert(teams).values(t).returning();
      team = newTeam;
      console.log(`Created team: ${t.name}`);
    }
    teamMap.set(t.slug, team.id);
  }

  // 4. Generate Products and Variants
  
  const generatedProductsJSON = [];
  let totalVariants = 0;
  const allVariantsToInsert = [];

  for (const def of allProductsToGenerate) {
    const slug = slugify(def.name);
    const categoryId = categoryMap.get(def.category);
    const dropId = dropMap.get(def.dropCode === 'CR' ? 'core' : `drop-${def.dropCode}`);
    const teamId = def.teamSlug ? teamMap.get(def.teamSlug) : null;

    if (!categoryId || !dropId) {
      console.error(`Missing category or drop for ${def.name}`);
      continue;
    }

    let [product] = await db.select().from(products).where(eq(products.slug, slug));
    
    if (!product) {
      const [newProduct] = await db.insert(products).values({
        name: def.name,
        slug: slug,
        categoryId: categoryId,
        teamId: teamId || null,
        dropId: dropId,
        basePrice: def.basePrice,
        status: 'active',
        isPersonalizable: def.isPersonalizable || false,
        isLimitedEdition: def.isLimited || false,
        description: `Official BPL merchandise: ${def.name}`,
        isPreorder: def.dropCode !== 'CR' && def.dropCode !== '01',
      }).returning();
      product = newProduct;
      console.log(`Inserted Product: ${def.name}`);
    } else {
      // Update price and flags just in case
      const [updated] = await db.update(products).set({
        basePrice: def.basePrice,
        isPersonalizable: def.isPersonalizable || false,
        isLimitedEdition: def.isLimited || false,
      }).where(eq(products.id, product.id)).returning();
      product = updated;
    }

    const variants = [];
    
    // Generate variants
    const colorsToUse = def.colors || [{ name: 'Standard', code: def.teamVariant || 'ST' }];
    
    for (const color of colorsToUse) {
      const variantCode = def.teamVariant || color.code;
      
      for (const size of def.sizes) {
        // SKU FORMAT: BPL-[CATEGORY]-[DROP]-[TYPE]-[VARIANT]-[SIZE]
        const sku = `BPL-${def.categoryCode}-${def.dropCode}-${def.typeCode}-${variantCode}-${size}`;
        
        // Add personalization upcharge
        const variantPrice = def.isPersonalizable ? (parseFloat(def.basePrice) + 80).toString() : def.basePrice;
        const stockQuantity = def.isLimited ? 50 : 200;

        variants.push({ sku, size, color: color.name, price: variantPrice, stockQuantity });
        allVariantsToInsert.push({
          productId: product.id,
          sku: sku,
          size: size,
          color: color.name,
          price: variantPrice,
          stockQuantity: stockQuantity,
        });
        totalVariants++;
      }
    }

    generatedProductsJSON.push({
      ...def,
      productId: product.id,
      slug: product.slug,
      variants,
    });
  }

  // Batch insert variants in chunks of 50
  console.log(`\n📦 Batch inserting ${allVariantsToInsert.length} variants...`);
  const CHUNK_SIZE = 50;
  for (let i = 0; i < allVariantsToInsert.length; i += CHUNK_SIZE) {
    const chunk = allVariantsToInsert.slice(i, i + CHUNK_SIZE);
    await db.insert(productVariants).values(chunk).onConflictDoNothing();
  }

  // 5. Output JSON Dump
  const exportPath = path.join(process.cwd(), 'src/lib/data/catalog-export.json');
  fs.writeFileSync(exportPath, JSON.stringify(generatedProductsJSON, null, 2));
  console.log(`\n✅ Generated ${allProductsToGenerate.length} products and ${totalVariants} variants.`);
  console.log(`📁 Exported JSON catalog to: ${exportPath}`);
}

runSeed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
