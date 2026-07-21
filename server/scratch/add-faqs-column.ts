import { db } from '../db';
import { sql } from 'drizzle-orm';

async function main() {
  console.log('Adding faqs_json column to services table...');
  try {
    await db.execute(sql`ALTER TABLE services ADD COLUMN faqs_json json NULL;`);
    console.log('Successfully added faqs_json column.');
  } catch (error) {
    console.error('Error adding column (it might already exist):', error);
  }
  process.exit(0);
}

main();
