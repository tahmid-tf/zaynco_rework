import { db } from '../db';
import { sql } from 'drizzle-orm';

async function main() {
  try {
    await db.execute(sql`ALTER TABLE articles ADD COLUMN show_toc BOOLEAN NOT NULL DEFAULT TRUE;`);
    console.log('✓ Added show_toc column to articles table.');
  } catch (err) {
    // If column already exists or table doesn't, it might log an error
    console.log('Finished with status: ', err);
  }
  process.exit(0);
}
main();
