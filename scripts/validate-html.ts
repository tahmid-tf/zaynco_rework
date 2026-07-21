import { chromium } from '@playwright/test';

const ROUTES = [
  '/',
  '/services',
  '/products',
  '/about',
  '/contact',
  '/articles',
  '/career',
  '/works',
];

const BASE_URL = 'http://localhost:5173';
const VALIDATOR_URL = 'https://validator.w3.org/nu/?out=json';

async function validate() {
  console.log('🌐 Launching headless browser for rendered DOM validation...');
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  let hasErrors = false;

  for (const route of ROUTES) {
    const url = `${BASE_URL}${route}`;
    console.log(`\n📄 Visiting: ${url}`);

    try {
      await page.goto(url, { waitUntil: 'networkidle' });
      // Extra sleep to ensure any client-side deferred mounts occur
      await page.waitForTimeout(1000);

      const html = await page.evaluate(() => document.documentElement.outerHTML);

      console.log(`📤 Sending rendered HTML of ${route} to W3C Nu Validator...`);
      const response = await fetch(VALIDATOR_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'User-Agent': 'Nu-Html-Validator-Agent',
        },
        body: html,
      });

      if (!response.ok) {
        console.error(`❌ Validator API returned error status: ${response.status}`);
        continue;
      }

      const result = (await response.json()) as { messages: any[] };
      const errors = result.messages.filter((m) => m.type === 'error');

      if (errors.length > 0) {
        console.warn(`⚠️ Found ${errors.length} HTML validation errors on ${route}:`);
        errors.forEach((e) => {
          console.warn(`  - [Line ${e.lastLine ?? '?'}] ${e.message}`);
          if (e.extract) console.warn(`    Extract: "${e.extract}"`);
        });
        hasErrors = true;
      } else {
        console.log(`✅ ${route} HTML is W3C compliant!`);
      }
    } catch (err) {
      console.error(`❌ Failed to validate route ${route}:`, err);
    }
  }

  await browser.close();

  if (hasErrors) {
    console.log('\n❌ HTML validation failed with errors.');
    process.exit(1);
  } else {
    console.log('\n🎉 HTML validation passed successfully for all routes!');
    process.exit(0);
  }
}

validate().catch((err) => {
  console.error('Validation script crash:', err);
  process.exit(1);
});
