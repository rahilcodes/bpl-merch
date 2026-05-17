import { config } from 'dotenv';
config({ path: '.env.local' });
import { db } from './client';
import { teams } from './schema';

async function test() {
  const allTeams = await db.select().from(teams);
  console.log('Teams in DB:', allTeams.map(t => t.name));
}

test().catch(console.error).finally(() => process.exit(0));
