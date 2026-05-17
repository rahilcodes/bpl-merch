import { config } from 'dotenv';
config({ path: '.env.local' });
import { db } from './client';
import { categories } from './schema';

async function test() {
  const allCats = await db.select().from(categories);
  console.log('Categories in DB:', allCats.map(c => c.name));
}

test().catch(console.error).finally(() => process.exit(0));
