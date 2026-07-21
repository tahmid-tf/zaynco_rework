import { db } from '../db';
import { sql } from 'drizzle-orm';

async function main() {
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS article_comments (
        id VARCHAR(36) PRIMARY KEY,
        article_slug VARCHAR(140) NOT NULL,
        author_name VARCHAR(255) NOT NULL,
        author_email VARCHAR(255) NOT NULL,
        comment_text TEXT NOT NULL,
        ip_address VARCHAR(50) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        parent_id VARCHAR(36) NULL,
        is_admin_reply BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS blocked_commenters (
        id VARCHAR(36) PRIMARY KEY,
        type VARCHAR(10) NOT NULL,
        value VARCHAR(255) NOT NULL UNIQUE,
        reason TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('✓ Created article_comments and blocked_commenters tables.');
  } catch (err) {
    console.error('Error creating tables: ', err);
  }
  process.exit(0);
}
main();
