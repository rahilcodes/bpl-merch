import { config } from 'dotenv';
config({ path: '.env.local' });
import { db } from './client';
import { sql } from 'drizzle-orm';

async function clearDb() {
  console.log('Clearing database...');
  await db.execute(sql`TRUNCATE TABLE product_variants, product_images, drop_products, order_items, cart_items, preorder_batches, products, drops, categories, teams CASCADE;`);
  console.log('Database cleared!');
}

clearDb().catch(console.error).finally(() => process.exit(0));
