import { Router, Response } from 'express';
import { db } from '../db';
import { pages, globalSettings } from '../../src/db/schema';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { eq } from 'drizzle-orm';
import * as crypto from 'crypto';

const router = Router();

export const DEFAULT_COUNTRIES = [
  { name: 'Canada', flag: 'https://flagcdn.com/w160/ca.png' },
  { name: 'United Kingdom', flag: 'https://flagcdn.com/w160/gb.png' },
  { name: 'France', flag: 'https://flagcdn.com/w160/fr.png' },
  { name: 'Finland', flag: 'https://flagcdn.com/w160/fi.png' },
  { name: 'Scotland', flag: 'https://flagcdn.com/w160/gb-sct.png' },
  { name: 'United States', flag: 'https://flagcdn.com/w160/us.png' },
  { name: 'Australia', flag: 'https://flagcdn.com/w160/au.png' },
  { name: 'Denmark', flag: 'https://flagcdn.com/w160/dk.png' },
  { name: 'Dubai (UAE)', flag: 'https://flagcdn.com/w160/ae.png' },
  { name: 'Kuwait', flag: 'https://flagcdn.com/w160/kw.png' },
  { name: 'Saudi Arabia', flag: 'https://flagcdn.com/w160/sa.png' },
];

export const DEFAULT_PARTNERS = [
  { name: 'Markedium', logo: '/uploads/markedium-476eb3.webp' },
  { name: 'Host Tonic', logo: '/uploads/host-tonic-41e708.webp' },
  { name: 'PSQR', logo: '/uploads/psqr-48cdcf.webp' },
  { name: 'Blackboard Strategies', logo: '/uploads/blackboard-strategies-c02d21.webp' },
  { name: 'Crossword M&C', logo: '/uploads/crossword-m-c-a39fb9.webp' },
  { name: 'Mustache', logo: '/uploads/mustache-ff36ac.webp' },
  { name: 'InfoTotan', logo: '/uploads/info-titan-90a8c2.webp' },
  { name: '4C Communications', logo: '/uploads/4c-com-6e79b7.webp' },
  { name: 'Macomm', logo: '/uploads/macomm-257da7.webp' },
  { name: 'ZM Studio', logo: '/uploads/zm-studio-928c16.webp' },
];

export const DEFAULT_CLIENTS = [
  { name: 'Strategic Finance Limited SFIL', logo: '/uploads/strategic-finance-limited-sfil-47ff10.webp' },
  { name: 'The Indie Room', logo: '/uploads/the-indie-room-8ca424.webp' },
  { name: 'Claris Inc', logo: '/uploads/claris-inc-aeb114.webp' },
  { name: 'Sitak Industries Pvt. Ltd', logo: '/uploads/sitak-industries-pvt-ltd-d9d393.webp' },
  { name: 'Sand Castle Beach Resort', logo: '/uploads/sand-castle-beach-resort-b1959e.webp' },
  { name: 'Shoishob', logo: '/uploads/shoishob-28fb29.webp' },
  { name: 'Sana Plastic', logo: '/uploads/sana-plastic-b95bd4.webp' },
  { name: 'N.M Group Bangladesh', logo: '/uploads/n-m-group-bangladesh-8132a7.webp' },
  { name: 'Remains ORWA', logo: '/uploads/remains-orwa-309f47.webp' },
  { name: 'Women In IP', logo: '/uploads/women-in-ip-03cce1.webp' },
  { name: 'Plus Group Bangladesh', logo: '/uploads/plus-group-bangladesh-600b2a.webp' },
  { name: 'Queen Angels', logo: '/uploads/queen-angels-9a8c82.webp' },
  { name: 'Moon E Meen', logo: '/uploads/moon-e-meen-d8fe59.webp' },
  { name: 'Lighthouse Bangladesh NGO', logo: '/uploads/lighthouse-bangladesh-ngo-6a7010.webp' },
  { name: 'Macomm', logo: '/uploads/macomm-1e7082.webp' },
  { name: 'Markedium', logo: '/uploads/markedium-1cabdf.webp' },
  { name: 'Mustache Digital', logo: '/uploads/mustache-digital-6189dc.webp' },
  { name: 'LCSCF', logo: '/uploads/lcscf-0a875e.webp' },
  { name: 'Jessore Dairy', logo: '/uploads/jessore-dairy-b32c13.webp' },
  { name: 'Wolora Ashfaque Associates', logo: '/uploads/wolora-ashfaque-associates-62e6aa.webp' },
  { name: 'Tung Tang', logo: '/uploads/tung-tang-19f620.webp' },
  { name: 'Trendy Hub', logo: '/uploads/trendy-hub-be4223.webp' },
  { name: 'The Kite', logo: '/uploads/the-kite-2882e2.webp' },
  { name: 'Splash', logo: '/uploads/splash-4b6629.webp' },
  { name: 'Normand Residential', logo: '/uploads/normand-residential-147a8a.webp' },
  { name: 'Gazipur Pourashava', logo: '/uploads/gazipur-pourashava-042030.webp' },
  { name: 'Glenrich International School', logo: '/uploads/glenrich-international-school-6c6e84.webp' },
  { name: 'FV Bangladesh', logo: '/uploads/fv-bangladesh-444776.webp' },
];

export const DEFAULT_PORTFOLIO = [
  {
    name: 'Strategic Finance & Investment Ltd.',
    img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'NM Group Bangladesh',
    img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'Sitak Electronics Ltd.',
    img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'BK Flowers Kuwait',
    img: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'Fabones | Sonic Group',
    img: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'Mustache Digital',
    img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'LCSCF Bangladesh',
    img: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'Light House Bangladesh',
    img: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'Tung Tung Entertainment',
    img: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'Remians | DRMC',
    img: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'Mehboob Optics',
    img: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'Wolora Ashfaque & Associates',
    img: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=800&h=500&fit=crop&auto=format',
  },
];

export function getParsedContentJson(page: any) {
  if (!page) return {};
  let content = page.content_json;
  if (typeof content === 'string') {
    try {
      content = JSON.parse(content);
    } catch {
      content = {};
    }
  }
  return content || {};
}

export async function ensurePartnersClientsCountriesSeeded() {
  try {
    const hasBrokenWpUrls = (items: any[]) =>
      Array.isArray(items) &&
      items.some((i: any) => typeof i.logo === 'string' && i.logo.includes('wp-content'));

    const hasOldPartnerLogos = (items: any[]) =>
      !Array.isArray(items) ||
      items.length !== DEFAULT_PARTNERS.length ||
      items.some((i: any) => typeof i.logo === 'string' && (i.logo.includes('/uploads/partners/') || i.logo.includes('zmstudio.png')));

    const hasBrokenPortfolio = (items: any[]) =>
      !Array.isArray(items) ||
      items.length === 0 ||
      items.some(
        (i: any) =>
          typeof i.img === 'string' &&
          (i.img.includes('wp-content') ||
            i.img.includes('/uploads/11-') ||
            i.img.includes('/uploads/8-') ||
            i.img.includes('strategic-finance-limited-sfil-47ff10.webp')),
      );

    // 1. Ensure Profile (Partners & Clients & Countries & Portfolio)
    const profileRows = await db.select().from(pages).where(eq(pages.slug, 'profile')).limit(1);
    if (profileRows.length > 0) {
      const p = profileRows[0];
      const content = getParsedContentJson(p);
      let updated = false;

      if (content.partners === undefined || hasOldPartnerLogos(content.partners?.items)) {
        content.partners = {
          label: 'Strategic Ecosystem',
          h2: 'Our Partners',
          items: DEFAULT_PARTNERS,
        };
        updated = true;
      }

      if (content.clients === undefined || hasBrokenWpUrls(content.clients?.items)) {
        content.clients = {
          ...(content.clients || { label: 'Global Footprint', h2: 'Our Valued Clients' }),
          items: DEFAULT_CLIENTS,
        };
        updated = true;
      }

      if (content.countries === undefined) {
        content.countries = {
          label: 'Global Footprint',
          h2: 'Countries We Worked In',
          items: DEFAULT_COUNTRIES,
        };
        updated = true;
      }

      if (content.portfolio === undefined || hasBrokenPortfolio(content.portfolio?.items)) {
        content.portfolio = {
          label: 'Client Success',
          h2: 'Our Project Works',
          intro:
            'A selection of software platforms, corporate web portals, and custom system solutions designed and executed by our distributed team.',
          items: DEFAULT_PORTFOLIO,
        };
        updated = true;
      }

      if (updated) {
        await db.update(pages).set({ content_json: JSON.stringify(content) }).where(eq(pages.slug, 'profile'));
      }
    } else {
      await db.insert(pages).values({
        id: crypto.randomUUID(),
        slug: 'profile',
        title: 'Company Profile',
        is_published: true,
        content_json: JSON.stringify({
          partners: { label: 'Strategic Ecosystem', h2: 'Our Partners', items: DEFAULT_PARTNERS },
          clients: { label: 'Global Footprint', h2: 'Our Valued Clients', items: DEFAULT_CLIENTS },
          countries: { label: 'Global Footprint', h2: 'Countries We Worked In', items: DEFAULT_COUNTRIES },
          portfolio: {
            label: 'Client Success',
            h2: 'Our Project Works',
            intro:
              'A selection of software platforms, corporate web portals, and custom system solutions designed and executed by our distributed team.',
            items: DEFAULT_PORTFOLIO,
          },
        }),
      });
    }

    // 2. Ensure Home (Countries, Process, CTA)
    const homeRows = await db.select().from(pages).where(eq(pages.slug, 'home')).limit(1);
    if (homeRows.length > 0) {
      const h = homeRows[0];
      const content = getParsedContentJson(h);
      let updated = false;
      if (content.countries === undefined) {
        content.countries = {
          label: 'Global Footprint',
          h2: 'Countries We Worked In',
          items: DEFAULT_COUNTRIES,
        };
        updated = true;
      }
      if (content.process) {
        content.process.desc = 'Four proven phases that take your idea from first concept to a digital product and a growth engine — one that performs, converts, and keeps improving long after launch.';
        updated = true;
      }
      if (content.cta) {
        content.cta.h2_lines = ["Let's Create Something", 'Great Together'];
        updated = true;
      }
      if (h.seo_title !== 'Zaynco Solution | Software Engineering & Digital Agency' || h.seo_desc !== 'Zaynco is a full-stack digital agency engineering scalable web platforms, mobile apps, industrial IoT systems, and performance marketing worldwide.') {
        await db.update(pages).set({
          seo_title: 'Zaynco Solution | Software Engineering & Digital Agency',
          seo_desc: 'Zaynco is a full-stack digital agency engineering scalable web platforms, mobile apps, industrial IoT systems, and performance marketing worldwide.',
        }).where(eq(pages.slug, 'home'));
      }
      if (updated) {
        await db.update(pages).set({ content_json: JSON.stringify(content) }).where(eq(pages.slug, 'home'));
      }
    }

    // 3. Ensure About (Countries, Hero title)
    const aboutRows = await db.select().from(pages).where(eq(pages.slug, 'about')).limit(1);
    if (aboutRows.length > 0) {
      const a = aboutRows[0];
      const content = getParsedContentJson(a);
      let updated = false;
      if (content.countries === undefined) {
        content.countries = {
          label: 'Global Footprint',
          h2: 'Countries We Worked In',
          items: DEFAULT_COUNTRIES,
        };
        updated = true;
      }
      if (content.hero) {
        content.hero.title_lines = ['Designing, Building & Growing Digital Products With', 'Clarity, Craft & Trust'];
        content.hero.subtitle = 'Zaynco is a full-stack digital partner for ambitious businesses worldwide — engineering, design, and marketing working as one team to build scalable platforms, mobile apps, and industrial IoT systems that perform.';
        updated = true;
      }
      if (content.team?.members && Array.isArray(content.team.members)) {
        content.team.members = content.team.members.map((m: any) => {
          if (typeof m.name === 'string' && m.name.includes('Torikul')) {
            return { ...m, img: '/uploads/rehatur-rahman-38fd26.webp' };
          }
          return m;
        });
        updated = true;
      }
      if (updated) {
        await db.update(pages).set({ content_json: JSON.stringify(content) }).where(eq(pages.slug, 'about'));
      }
    }

    // 4. Ensure Contact (Hero title & subtitle)
    const contactRows = await db.select().from(pages).where(eq(pages.slug, 'contact')).limit(1);
    if (contactRows.length > 0) {
      const c = contactRows[0];
      const content = getParsedContentJson(c);
      if (content.hero) {
        content.hero.title_lines = ["Let's Design, Build,", 'and Grow Together'];
        content.hero.subtitle = "Have a bold product idea, a brand that needs rebuilding, or a growth problem no one's solved yet? Tell us where you're stuck below, and the right specialists — strategists, engineers, or growth leads, depending on what you actually need — will review it and get back to you.";
        await db.update(pages).set({ content_json: JSON.stringify(content) }).where(eq(pages.slug, 'contact'));
      }
    }

    // 5. Ensure Turnstile Credentials
    const turnstileSettings = [
      { key: 'turnstileEnabled', value: '1' },
      { key: 'turnstileSiteKey', value: '0x4AAAAAAEAQ-3rAHo8HhnLB' },
      { key: 'turnstileSecretKey', value: '0x4AAAAAAEAQ-_tMgASxwv7lZHH5KX9I9ZM' },
    ];
    for (const setting of turnstileSettings) {
      await db
        .insert(globalSettings)
        .values(setting)
        .onDuplicateKeyUpdate({ set: { value: setting.value } });
    }
  } catch (err) {
    console.error('Error auto-seeding partners/clients/countries/turnstile:', err);
  }
}

// ── PARTNERS API ──────────────────────────────────────────────────────────────
router.get('/partners', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    await ensurePartnersClientsCountriesSeeded();
    const rows = await db.select().from(pages).where(eq(pages.slug, 'profile')).limit(1);
    const content = getParsedContentJson(rows[0]);
    const items = content.partners?.items ?? DEFAULT_PARTNERS;
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch partners' });
  }
});

router.put('/partners', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { items } = req.body;
    const cleanItems = Array.isArray(items) ? items : [];
    const rows = await db.select().from(pages).where(eq(pages.slug, 'profile')).limit(1);

    if (rows.length > 0) {
      const content = getParsedContentJson(rows[0]);
      content.partners = {
        ...(content.partners || { label: 'Strategic Ecosystem', h2: 'Our Partners' }),
        items: cleanItems,
      };
      await db
        .update(pages)
        .set({ content_json: JSON.stringify(content) })
        .where(eq(pages.slug, 'profile'));
    } else {
      await db.insert(pages).values({
        id: crypto.randomUUID(),
        slug: 'profile',
        title: 'Company Profile',
        is_published: true,
        content_json: JSON.stringify({
          partners: { label: 'Strategic Ecosystem', h2: 'Our Partners', items: cleanItems },
        }),
      });
    }

    res.json({ success: true, items: cleanItems });
  } catch (err) {
    console.error('Error saving partners:', err);
    res.status(500).json({ error: 'Failed to save partners' });
  }
});

// ── CLIENTS API ───────────────────────────────────────────────────────────────
router.get('/clients', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    await ensurePartnersClientsCountriesSeeded();
    const rows = await db.select().from(pages).where(eq(pages.slug, 'profile')).limit(1);
    const content = getParsedContentJson(rows[0]);
    const items = content.clients?.items ?? DEFAULT_CLIENTS;
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch clients' });
  }
});

router.put('/clients', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { items } = req.body;
    const cleanItems = Array.isArray(items) ? items : [];
    const rows = await db.select().from(pages).where(eq(pages.slug, 'profile')).limit(1);

    if (rows.length > 0) {
      const content = getParsedContentJson(rows[0]);
      content.clients = {
        ...(content.clients || { label: 'Global Footprint', h2: 'Our Valued Clients' }),
        items: cleanItems,
      };
      await db
        .update(pages)
        .set({ content_json: JSON.stringify(content) })
        .where(eq(pages.slug, 'profile'));
    } else {
      await db.insert(pages).values({
        id: crypto.randomUUID(),
        slug: 'profile',
        title: 'Company Profile',
        is_published: true,
        content_json: JSON.stringify({
          clients: { label: 'Global Footprint', h2: 'Our Valued Clients', items: cleanItems },
        }),
      });
    }

    res.json({ success: true, items: cleanItems });
  } catch (err) {
    console.error('Error saving clients:', err);
    res.status(500).json({ error: 'Failed to save clients' });
  }
});

// ── COUNTRIES API ─────────────────────────────────────────────────────────────
router.get('/countries', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    await ensurePartnersClientsCountriesSeeded();
    const rows = await db.select().from(pages).where(eq(pages.slug, 'home')).limit(1);
    const content = getParsedContentJson(rows[0]);
    const items = content.countries?.items ?? DEFAULT_COUNTRIES;
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch countries' });
  }
});

router.put('/countries', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { items } = req.body;
    const cleanItems = Array.isArray(items) ? items : [];

    const slugs = ['home', 'about', 'profile'];
    for (const slug of slugs) {
      const rows = await db.select().from(pages).where(eq(pages.slug, slug)).limit(1);
      if (rows.length > 0) {
        const content = getParsedContentJson(rows[0]);
        content.countries = {
          ...(content.countries || { label: 'Global Footprint', h2: 'Countries We Worked In' }),
          items: cleanItems,
        };
        await db
          .update(pages)
          .set({ content_json: JSON.stringify(content) })
          .where(eq(pages.slug, slug));
      } else {
        await db.insert(pages).values({
          id: crypto.randomUUID(),
          slug,
          title: slug.charAt(0).toUpperCase() + slug.slice(1),
          is_published: true,
          content_json: JSON.stringify({
            countries: { label: 'Global Footprint', h2: 'Countries We Worked In', items: cleanItems },
          }),
        });
      }
    }

    res.json({ success: true, items: cleanItems });
  } catch (err) {
    console.error('Error saving countries:', err);
    res.status(500).json({ error: 'Failed to save countries' });
  }
});

// ── PORTFOLIO API ─────────────────────────────────────────────────────────────
router.get('/portfolio', async (req: AuthenticatedRequest, res: Response) => {
  try {
    await ensurePartnersClientsCountriesSeeded();
    const rows = await db.select().from(pages).where(eq(pages.slug, 'profile')).limit(1);
    const content = getParsedContentJson(rows[0]);
    const items = content.portfolio?.items ?? DEFAULT_PORTFOLIO;
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch portfolio' });
  }
});

router.put('/portfolio', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { items } = req.body;
    const cleanItems = Array.isArray(items) ? items : [];
    const rows = await db.select().from(pages).where(eq(pages.slug, 'profile')).limit(1);

    if (rows.length > 0) {
      const content = getParsedContentJson(rows[0]);
      content.portfolio = {
        ...(content.portfolio || {
          label: 'Client Success',
          h2: 'Our Project Works',
          intro:
            'A selection of software platforms, corporate web portals, and custom system solutions designed and executed by our distributed team.',
        }),
        items: cleanItems,
      };
      await db
        .update(pages)
        .set({ content_json: JSON.stringify(content) })
        .where(eq(pages.slug, 'profile'));
    } else {
      await db.insert(pages).values({
        id: crypto.randomUUID(),
        slug: 'profile',
        title: 'Company Profile',
        is_published: true,
        content_json: JSON.stringify({
          portfolio: {
            label: 'Client Success',
            h2: 'Our Project Works',
            intro:
              'A selection of software platforms, corporate web portals, and custom system solutions designed and executed by our distributed team.',
            items: cleanItems,
          },
        }),
      });
    }

    res.json({ success: true, items: cleanItems });
  } catch (err) {
    console.error('Error saving portfolio:', err);
    res.status(500).json({ error: 'Failed to save portfolio' });
  }
});

export default router;
