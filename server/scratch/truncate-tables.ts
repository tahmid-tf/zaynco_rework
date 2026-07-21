import { db } from '../db';
import { sql } from 'drizzle-orm';

async function main() {
  try {
    await db.execute(sql`TRUNCATE TABLE articles;`);
    await db.execute(sql`TRUNCATE TABLE works;`);
    console.log('✓ Truncated tables.');
  } catch (err) {
    console.error(err);
  }
  process.exit(0);
}
main();
