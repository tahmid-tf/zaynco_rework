import { db } from './db';
import { globalSettings } from '../src/db/schema';
import { eq } from 'drizzle-orm';

async function seedResendKey() {
  console.log('⚡ Seeding Resend API Key into database global_settings...');
  const key = 'resendApiKey';
  const val = 're_BF2BEJgX_38ZFSGxbUJSfLKCVhTeUyFwU';

  const existing = await db.select().from(globalSettings).where(eq(globalSettings.key, key));
  if (existing.length > 0) {
    await db.update(globalSettings).set({ value: val }).where(eq(globalSettings.key, key));
  } else {
    await db.insert(globalSettings).values({ id: crypto.randomUUID(), key, value: val });
  }

  console.log('✅ Resend API Key successfully seeded!');
  process.exit(0);
}

seedResendKey().catch((err) => {
  console.error('❌ Failed seeding Resend API Key:', err);
  process.exit(1);
});
