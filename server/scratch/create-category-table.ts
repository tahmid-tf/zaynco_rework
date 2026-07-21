import { db } from '../db';
import { sql } from 'drizzle-orm';

async function main() {
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS cms_categories (
        id VARCHAR(36) PRIMARY KEY,
        section VARCHAR(50) NOT NULL,
        name VARCHAR(100) NOT NULL,
        slug VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✓ Created cms_categories table.');
  } catch (err) {
    console.error('Error creating table: ', err);
  }
  process.exit(0);
}
main();
