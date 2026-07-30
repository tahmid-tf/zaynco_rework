import { db } from './db';
import { articles } from '../src/db/schema';

async function updateArticleAuthors() {
  console.log('🔄 Updating all articles in MySQL to "Staff Correspondent" & "Technical Writer"...');
  
  await db.update(articles).set({
    author_name: 'Staff Correspondent',
    author_role: 'Technical Writer',
  });

  console.log('✅ Successfully updated all article author details in database!');
}

updateArticleAuthors()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Error updating article authors:', err);
    process.exit(1);
  });
