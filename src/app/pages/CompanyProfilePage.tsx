import { useEffect, useState } from 'react';
import type { CSSProperties, RefCallback } from 'react';
import { Link, useLocation } from 'react-router';
import { ImageIcon, Mail, MoveRight } from 'lucide-react';
import { CtaCard } from '../components/CtaCard';
import { MarqueeRows, splitIntoRows } from '../components/Marquee';
import { SEO } from '../components/seo/SEO';
import { useCmsPage } from '../lib/cmsPage';
import { responsiveSrcSet } from '../lib/imageSources';
import { fitLogo, getLogoBounds, type LogoBounds } from '../lib/logoBounds';
import { useEntrances } from '../lib/pageMotion';
import './CompanyProfilePage.css';

type Project = { name: string; img: string };
type Logo = { name: string; logo: string };
type ProfileSection<T> = { label?: string; h2?: string; intro?: string; items?: T[] };
type Presentation = { url?: string; credit_label?: string };
type ProfileContent = {
  hero?: { label?: string; title_lines?: string[]; subtitle?: string };
  embed?: Presentation;
  portfolio?: ProfileSection<Project>;
  clients?: ProfileSection<Logo>;
  partners?: ProfileSection<Logo>;
  cta?: {
    label?: string;
    h2_lines?: string[];
    desc?: string;
    buttons?: { label?: string; url?: string }[];
  };
};
type ProfileData = {
  content_json?: ProfileContent | string;
  embed?: Presentation;
  seo_title?: string;
  seo_desc?: string;
  canonical_url?: string;
  og_title?: string;
  og_desc?: string;
  og_image?: string;
  og_image_alt?: string;
  robots?: string;
};

const PORTFOLIO_ITEMS = [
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

// ── Valued Clients Data ────────────────────────────────────────────────────────

const CLIENTS = [
  {
    name: 'Strategic Finance Limited SFIL',
    logo: '/uploads/strategic-finance-limited-sfil-47ff10.webp',
  },
  {
    name: 'The Indie Room',
    logo: '/uploads/the-indie-room-8ca424.webp',
  },
  { name: 'Claris Inc', logo: '/uploads/claris-inc-aeb114.webp' },
  {
    name: 'Sitak Industries Pvt. Ltd',
    logo: '/uploads/sitak-industries-pvt-ltd-d9d393.webp',
  },
  {
    name: 'Sand Castle Beach Resort',
    logo: '/uploads/sand-castle-beach-resort-b1959e.webp',
  },
  { name: 'Shoishob', logo: '/uploads/shoishob-28fb29.webp' },
  { name: 'Sana Plastic', logo: '/uploads/sana-plastic-b95bd4.webp' },
  {
    name: 'N.M Group Bangladesh',
    logo: '/uploads/n-m-group-bangladesh-8132a7.webp',
  },
  {
    name: 'Remains ORWA',
    logo: '/uploads/remains-orwa-309f47.webp',
  },
  { name: 'Women In IP', logo: '/uploads/women-in-ip-03cce1.webp' },
  {
    name: 'Plus Group Bangladesh',
    logo: '/uploads/plus-group-bangladesh-600b2a.webp',
  },
  { name: 'Queen Angels', logo: '/uploads/queen-angels-9a8c82.webp' },
  { name: 'Moon E Meen', logo: '/uploads/moon-e-meen-d8fe59.webp' },
  {
    name: 'Lighthouse Bangladesh NGO',
    logo: '/uploads/lighthouse-bangladesh-ngo-6a7010.webp',
  },
  { name: 'Macomm', logo: '/uploads/macomm-1e7082.webp' },
  { name: 'Markedium', logo: '/uploads/markedium-1cabdf.webp' },
  {
    name: 'Mustache Digital',
    logo: '/uploads/mustache-digital-6189dc.webp',
  },
  { name: 'LCSCF', logo: '/uploads/lcscf-0a875e.webp' },
  {
    name: 'Jessore Dairy',
    logo: '/uploads/jessore-dairy-b32c13.webp',
  },
  {
    name: 'Wolora Ashfaque Associates',
    logo: '/uploads/wolora-ashfaque-associates-62e6aa.webp',
  },
  { name: 'Tung Tang', logo: '/uploads/tung-tang-19f620.webp' },
  { name: 'Trendy Hub', logo: '/uploads/trendy-hub-be4223.webp' },
  { name: 'The Kite', logo: '/uploads/the-kite-2882e2.webp' },
  { name: 'Splash', logo: '/uploads/splash-4b6629.webp' },
  {
    name: 'Normand Residential',
    logo: '/uploads/normand-residential-147a8a.webp',
  },
  {
    name: 'Gazipur Pourashava',
    logo: '/uploads/gazipur-pourashava-042030.webp',
  },
  {
    name: 'Glenrich International School',
    logo: '/uploads/glenrich-international-school-6c6e84.webp',
  },
  {
    name: 'FV Bangladesh',
    logo: '/uploads/fv-bangladesh-444776.webp',
  },
  { name: 'BK Flowers', logo: '/uploads/bk-flowers-708c28.webp' },
  {
    name: 'Aristo Corporation Limited',
    logo: '/uploads/aristo-corporation-limited-58055e.webp',
  },
  {
    name: 'Bookworm Bangladesh',
    logo: '/uploads/bookworm-bangladesh-004489.webp',
  },
  {
    name: 'Colorplus Masterbatch',
    logo: '/uploads/colorplus-masterbatch-300497.webp',
  },
  { name: 'NSU Yes', logo: '/uploads/nsu-yes-ebccc6.webp' },
];

const PARTNERS = [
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

const PROFILE_CANVA_URL = 'https://www.canva.com/design/DAHOpBHSfm0/-qe4NIY_-lI9k4hdpu2ErA/view';
const profileSchema = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  name: 'Zaynco Solution Company Profile',
  description:
    'Explore our digital engineering capabilities, core operations infrastructure, client success portfolios, and ESG framework compliance.',
  mainEntity: { '@type': 'Organization', name: 'Zaynco Solution', url: 'https://zaynco.com' },
};

function ProfileHeading({
  id,
  label,
  title,
  intro,
  count,
  entranceRef,
}: {
  id: string;
  label: string;
  title: string;
  intro: string;
  count?: string;
  entranceRef: RefCallback<HTMLElement>;
}) {
  return (
    <header ref={entranceRef} className="home-section-head">
      <div>
        <p className="home-kicker">{label}</p>
        <h2 id={id}>{title}</h2>
      </div>
      <div>
        <p className="profile-copy">{intro}</p>
        {count && <p className="profile-count">{count}</p>}
      </div>
    </header>
  );
}

const PROJECT_IMAGE_SIZES = '(max-width: 520px) calc(100vw - 40px), (max-width: 960px) 46vw, 410px';
const LOGO_IMAGE_SIZES = '(max-width: 639px) 46vw, (max-width: 1023px) 16vw, 160px';

function ProfileImage({
  src,
  name,
  sizes,
  widths,
}: {
  src: string;
  name?: string;
  sizes: string;
  widths: number[];
}) {
  const [failed, setFailed] = useState(false);

  return src && !failed ? (
    <img
      src={src}
      srcSet={responsiveSrcSet(src, widths)}
      sizes={sizes}
      alt={name || ''}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  ) : name ? (
    <span>{name}</span>
  ) : (
    <ImageIcon size={30} aria-hidden="true" />
  );
}

function LogoGrid({
  items,
  entranceRef,
}: {
  items: Logo[];
  entranceRef: RefCallback<HTMLElement>;
}) {
  return (
    <ul ref={entranceRef} className="profile-logos" role="list">
      {items.map(({ name, logo }, index) => (
        <li
          key={name + index}
          className="home-feature-card home-rounded"
          style={{ '--home-stagger': Math.min(index, 18) } as CSSProperties}
        >
          <ProfileImage
            key={logo}
            src={logo}
            name={name}
            sizes={LOGO_IMAGE_SIZES}
            widths={[160, 320]}
          />
        </li>
      ))}
    </ul>
  );
}

// Client logos are cropped to their visible artwork and sized for equal visual weight (the
// shared fitLogo rule from the homepage tech stack), measured on a nominal 240 × 160 card and
// placed in percentages so the card can scale.
const CLIENT_CARD = { width: 240, height: 160 };
const CLIENT_LOGO_FIT = { baseHeight: 92, maxWidth: 212, maxHeight: 128 };
/** Clear space kept around the artwork, as a fraction of the image, before clipping. */
const CLIENT_LOGO_CLIP_PAD = 0.012;

function clipEdge(fraction: number) {
  return `${Math.max(0, fraction - CLIENT_LOGO_CLIP_PAD) * 100}%`;
}

function clientLogoStyle(bounds: LogoBounds): CSSProperties {
  const box = fitLogo(bounds, CLIENT_LOGO_FIT);
  const imageWidth = box.width / bounds.width;
  const imageHeight = box.height / bounds.height;
  const left = (CLIENT_CARD.width - box.width) / 2 - bounds.x * imageWidth;
  const top = (CLIENT_CARD.height - box.height) / 2 - bounds.y * imageHeight;
  return {
    width: `${(imageWidth / CLIENT_CARD.width) * 100}%`,
    height: `${(imageHeight / CLIENT_CARD.height) * 100}%`,
    left: `${(left / CLIENT_CARD.width) * 100}%`,
    top: `${(top / CLIENT_CARD.height) * 100}%`,
    // Clip away the file's own baked card and its drop shadow, leaving only the artwork.
    clipPath: `inset(${clipEdge(bounds.y)} ${clipEdge(1 - bounds.x - bounds.width)} ${clipEdge(
      1 - bounds.y - bounds.height,
    )} ${clipEdge(bounds.x)})`,
  };
}

function ClientTile({ client }: { client: Logo }) {
  const [failed, setFailed] = useState(false);
  const [bounds, setBounds] = useState<LogoBounds | null | undefined>(undefined);

  useEffect(() => {
    if (!client.logo) return;
    let active = true;
    // Client files are exported inside their own white card with a drop shadow; only fully
    // opaque, non-white pixels count as the logo.
    void getLogoBounds(client.logo, { minAlpha: 250 }).then((result) => {
      if (active) setBounds(result);
    });
    return () => {
      active = false;
    };
  }, [client.logo]);

  return (
    <span
      className="profile-client-card"
      data-logo={bounds ? 'measured' : bounds === null ? 'plain' : 'pending'}
    >
      {client.logo && !failed ? (
        <img
          src={client.logo}
          alt={client.name}
          loading="lazy"
          decoding="async"
          style={bounds ? clientLogoStyle(bounds) : undefined}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="profile-client-name">{client.name}</span>
      )}
    </span>
  );
}

export function CompanyProfilePage() {
  const { page: pageData, heroReady } = useCmsPage<ProfileData>('profile');
  const entranceRef = useEntrances();
  const { hash } = useLocation();
  // Off-screen sections skip rendering until needed, unless the visit targets a section.
  const [lazySections] = useState(() => !hash);

  const content = typeof pageData?.content_json === 'object' ? pageData.content_json : undefined;
  const { hero, portfolio, clients, partners, cta } = content ?? {};
  const embed = content?.embed ?? pageData?.embed;
  const deckUrl = embed?.url || PROFILE_CANVA_URL + '?embed';
  const credit = embed?.credit_label || 'Zaynco Company Profile';
  const titleLines = hero?.title_lines?.filter((line) => line.trim());
  const heroLines = titleLines?.length
    ? titleLines
    : ['Discover Our Journey, Vision &', 'Technical Credentials'];
  const ctaLines = cta?.h2_lines?.filter((line) => line.trim());
  const ctaTitle = ctaLines?.length
    ? ctaLines
    : ['Ready to Engineer Your', 'Next Digital Breakthrough?'];

  const portfolioItems =
    Array.isArray(portfolio?.items) &&
    portfolio.items.length > 0 &&
    !portfolio.items.some(
      ({ img }) =>
        typeof img === 'string' &&
        (img.includes('/uploads/11-') ||
          img.includes('/uploads/8-') ||
          img.includes('strategic-finance-limited-sfil-47ff10.webp')),
    )
      ? portfolio.items
      : PORTFOLIO_ITEMS;
  const clientItems =
    Array.isArray(clients?.items) &&
    clients.items.length >= 10 &&
    !clients.items.some(({ logo }) => typeof logo === 'string' && logo.includes('wp-content'))
      ? clients.items
      : CLIENTS;
  const partnerItems =
    Array.isArray(partners?.items) &&
    partners.items.length > 0 &&
    !partners.items.some(
      ({ logo }) => typeof logo === 'string' && logo.includes('/uploads/clients/'),
    )
      ? partners.items
      : PARTNERS;

  return (
    <div className={'zayn-profile' + (lazySections ? ' profile-lazy-sections' : '')}>
      <SEO
        title={pageData?.seo_title || 'Company Profile & Credentials'}
        description={
          pageData?.seo_desc ||
          'Access our interactive Company Profile detailing our engineering methods, Vilnius & Dhaka hubs, tech credentials, and client portfolios.'
        }
        schema={profileSchema}
        canonicalUrl={pageData?.canonical_url}
        canonicalPath="/profile"
        ogTitle={pageData?.og_title}
        ogDescription={pageData?.og_desc}
        ogImage={pageData?.og_image}
        ogImageAlt={pageData?.og_image_alt}
        robots={pageData?.robots}
      />

      <header className="home-wrap profile-hero" data-hero-ready={heroReady ? '' : undefined}>
        <p className="home-kicker">{hero?.label || 'Company Profile'}</p>
        <h1>
          {heroLines.map((line, index) => (
            <span key={index}>{line} </span>
          ))}
        </h1>
        <p className="profile-copy profile-lead">
          {hero?.subtitle ||
            'Explore our digital engineering capabilities, core operations infrastructure, client success portfolios, and ESG framework compliance via the interactive profile below.'}
        </p>
      </header>

      <section className="home-wrap profile-deck" aria-label={credit}>
        <div ref={entranceRef} className="home-feature-card home-rounded profile-deck-frame">
          <div className="profile-deck-content">
            <iframe src={deckUrl} allowFullScreen allow="fullscreen" title={credit} />
          </div>
        </div>
      </section>

      <section
        className="home-section home-surface-alt profile-section"
        aria-labelledby="profile-portfolio-title"
      >
        <div className="home-wrap">
          <ProfileHeading
            id="profile-portfolio-title"
            entranceRef={entranceRef}
            label={portfolio?.label || 'Client Success'}
            count={portfolioItems.length + ' projects'}
            title={portfolio?.h2 || 'Our Project Works'}
            intro={
              portfolio?.intro ||
              'A selection of software platforms, corporate web portals, and custom system solutions designed and executed by our distributed team.'
            }
          />
          <ul className="profile-projects" role="list">
            {portfolioItems.map(({ name, img }, index) => (
              <li
                key={name + index}
                ref={entranceRef}
                className="home-feature-card home-rounded profile-project"
              >
                <div className="profile-project-image">
                  <ProfileImage
                    key={img}
                    src={img}
                    sizes={PROJECT_IMAGE_SIZES}
                    widths={[320, 480, 640, 960]}
                  />
                </div>
                <div className="profile-project-caption">
                  <h3>{name}</h3>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className="home-section profile-section profile-clients"
        aria-labelledby="profile-clients-title"
      >
        <div ref={entranceRef} className="profile-clients-band">
          <header className="home-wrap profile-clients-head">
            <p className="home-kicker">{clients?.label || 'Collaborations'}</p>
            <h2 id="profile-clients-title">{clients?.h2 || 'Our Valued Clients'}</h2>
            <p className="profile-copy">
              {clients?.intro ||
                'We engineer solutions for forward-thinking enterprises, NGOs, retail networks, and financial institutions globally.'}
            </p>
          </header>
          {/* Two rows drift in opposite directions; the full grid is read by assistive tech and
              shown instead when motion is reduced. */}
          <ul className="home-wrap profile-clients-grid">
            {clientItems.map((client, index) => (
              <li key={client.name + index}>
                <ClientTile client={client} />
              </li>
            ))}
          </ul>
          <MarqueeRows
            className="profile-clients-marquee"
            rows={splitIntoRows(clientItems, 2)}
            getKey={(client) => client.name}
            minPerPass={10}
            secondsPerItem={4}
            renderItem={(client) => <ClientTile client={client} />}
          />
        </div>
      </section>

      <section
        className="home-section home-surface-alt profile-section profile-partners"
        aria-labelledby="profile-partners-title"
      >
        <div className="home-wrap">
          <ProfileHeading
            id="profile-partners-title"
            entranceRef={entranceRef}
            label={partners?.label || 'Strategic Ecosystem'}
            count={partnerItems.length + ' partners'}
            title={partners?.h2 || 'Our Partners'}
            intro={
              partners?.intro ||
              'We collaborate with global technology providers, cloud platforms, and innovation alliances to deliver end-to-end excellence.'
            }
          />
          <LogoGrid items={partnerItems} entranceRef={entranceRef} />
        </div>
      </section>

      <section className="home-section profile-section" aria-labelledby="profile-cta-title">
        <div className="home-wrap">
          <CtaCard entranceRef={entranceRef} className="profile-cta">
            <p className="home-kicker">{cta?.label || 'Partner with Us'}</p>
            <h2 id="profile-cta-title">
              {ctaTitle.map((line, index) => (
                <span key={index}>{line} </span>
              ))}
            </h2>
            <p className="profile-copy cta-card-desc">
              {cta?.desc ||
                'Whether you want to modernize a legacy enterprise system, roll out an IoT smart automation network, or scale a product global web application — our team is ready to execute.'}
            </p>
            <div className="home-actions">
              <Link
                to={cta?.buttons?.[0]?.url || '/brief'}
                className="home-button home-button-accent"
              >
                {cta?.buttons?.[0]?.label || 'Plan Your Project Brief'}
                <MoveRight size={17} className="home-action-arrow" aria-hidden="true" />
              </Link>
              <a
                href={cta?.buttons?.[1]?.url || 'mailto:hello@zaynco.com'}
                className="home-button home-button-outline"
              >
                <Mail size={16} aria-hidden="true" />
                {cta?.buttons?.[1]?.label || 'hello@zaynco.com'}
              </a>
            </div>
          </CtaCard>
        </div>
      </section>
    </div>
  );
}
