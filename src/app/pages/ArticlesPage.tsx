import { useState, useEffect, useId } from 'react';
import type { RefCallback } from 'react';
import { BookOpen, Calendar, ChevronDown, Clock, ArrowRight, Search, X } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { SEO } from '../_shared';
import { SegmentedFilter } from '../components/SegmentedFilter';
import { useCmsPage } from '../lib/cmsPage';
import { responsiveSrcSet } from '../lib/imageSources';
import { useEntrances } from '../lib/pageMotion';
import { fetchPublicJson } from '../lib/publicData';
import { ArticleReader } from './ArticleReader';
import './ArticlesPage.css';

export interface Article {
  id: string;
  category: string;
  title: string;
  excerpt: string;
  content: string[];
  date: string;
  readTime: string;
  authorName: string;
  authorRole: string;
  authorImg: string;
  image: string;
  accent: string;
  showToc?: boolean;
  focus_keyword?: string;
  seo_title?: string;
  seo_desc?: string;
  canonical_url?: string;
  og_title?: string;
  og_desc?: string;
  og_image?: string;
  og_image_alt?: string;
  robots?: string;
}

const DEFAULT_ARTICLES: Article[] = [
  {
    id: 'digital-product-passport-bangladesh-rmg-industry',
    category: 'Strategy',
    title: 'Digital Product Passports (DPP): A Complete Compliance Guide for Apparel Brands',
    excerpt:
      'How EU ESPR regulations are requiring digital product traceability for textile and apparel exports.',
    content: [
      '<p>The European Union Digital Product Passport (DPP) framework mandate under the Ecodesign for Sustainable Products Regulation (ESPR) is changing global supply chain requirements.</p>',
      '<p>Starting in 2026, manufacturers exporting to EU markets must provide accessible, standardized digital data regarding materials, supply chain origin, and recyclability.</p>',
    ],
    date: 'July 18, 2026',
    readTime: '6 min read',
    authorName: 'Staff Correspondent',
    authorRole: 'Technical Writer',
    authorImg: '/uploads/team/riashad-noor-jpg.webp',
    image: '/uploads/article-dpp-espr-compliance.webp',
    accent: '#2776ea',
    showToc: true,
  },
  {
    id: 'industrial-iot-sustainability-un-sdgs',
    category: 'Technology',
    title: 'Industrial IoT Telemetry: Reducing Factory Energy Costs & Carbon Footprints',
    excerpt:
      'Deploying smart sensor telemetry networks to monitor energy consumption and machinery heat in real-time.',
    content: [
      '<p>Industrial automation networks equipped with real-time sensors allow factory managers to detect peak energy spikes and mechanical friction before costly breakdowns occur.</p>',
      '<p>Using lightweight MQTT messaging protocols, sensors stream telemetry data directly to monitoring dashboards without overloading factory Wi-Fi networks.</p>',
    ],
    date: 'July 12, 2026',
    readTime: '8 min read',
    authorName: 'Staff Correspondent',
    authorRole: 'Technical Writer',
    authorImg: '/uploads/team/nakib-zaman-jpg.webp',
    image: '/uploads/article-scaling-iot-agriculture.webp',
    accent: '#00E8FF',
    showToc: true,
  },
  {
    id: 'custom-website-vs-wordpress-pros-cons',
    category: 'Design',
    title: 'Custom React Web Applications vs. Legacy CMS: When to Upgrade',
    excerpt:
      'Why high-growth B2B companies are transitioning from cluttered plugin systems to modern headless architectures.',
    content: [
      '<p>Legacy monolithic content management systems often suffer from plugin bloatedness, security vulnerabilities, and slow initial page renders.</p>',
      '<p>Modern web development pairs lightweight headless backends with lightning-fast React frontends to achieve 99+ Google Lighthouse scores and superior SEO rankings.</p>',
    ],
    date: 'June 29, 2026',
    readTime: '5 min read',
    authorName: 'Staff Correspondent',
    authorRole: 'Technical Writer',
    authorImg: '/uploads/abtahi-rahman-headshot-de5392.webp',
    image: '/uploads/article-glassmorphism-depth.webp',
    accent: '#8B5CF6',
    showToc: true,
  },
];

export function ArticlesPage() {
  const { slug } = useParams<{ slug: string }>();

  const [activeTab, setActiveTab] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [dbArticles, setDbArticles] = useState<Article[]>();
  const [backendCats, setBackendCats] = useState<{ name: string; slug: string }[]>([]);
  const { page: pageData, heroReady } = useCmsPage<any>('articles');
  const entranceRef = useEntrances();

  useEffect(() => {
    fetchPublicJson<{ name: string; slug: string }[]>('/api/categories/public/articles')
      .then((data) => {
        if (Array.isArray(data)) setBackendCats(data);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    fetchPublicJson<any[]>('/api/articles')
      .then((data) => {
        if (Array.isArray(data) && data.length) {
          setDbArticles(
            data.map((a: any) => ({
              id: a.slug || a.id,
              category: a.category,
              title: a.title,
              excerpt: a.excerpt,
              content: (() => {
                if (Array.isArray(a.content_json)) return a.content_json;
                if (typeof a.content_json === 'string') {
                  try {
                    const parsed = JSON.parse(a.content_json);
                    if (Array.isArray(parsed)) return parsed;
                  } catch (e) {
                    console.error('Failed to parse article content_json:', a.content_json, e);
                  }
                }
                return [];
              })(),
              date: a.date,
              readTime: a.read_time,
              authorName: a.author_name,
              authorRole: a.author_role,
              authorImg: a.author_img,
              image: a.image,
              accent: a.accent,
              showToc: a.show_toc !== false && a.show_toc !== 0 && a.show_toc !== '0',
              focus_keyword: a.focus_keyword,
              seo_title: a.seo_title,
              seo_desc: a.seo_desc,
              canonical_url: a.canonical_url,
              og_title: a.og_title,
              og_desc: a.og_desc,
              og_image: a.og_image,
              og_image_alt: a.og_image_alt,
              robots: a.robots,
            })),
          );
        } else {
          setDbArticles([]);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch articles:', err);
        setDbArticles([]);
      });
  }, []);

  const list = dbArticles?.length ? dbArticles : DEFAULT_ARTICLES;
  const readingArticle =
    slug && dbArticles !== undefined ? list.find((article) => article.id === slug) : undefined;

  const categoryNames = new Map<string, string>();
  for (const { name, slug } of backendCats) {
    categoryNames.set(name.toLowerCase(), name);
    categoryNames.set(slug.toLowerCase(), name);
  }
  const categoryName = (value: string) => {
    const category = value?.trim() || '';
    return categoryNames.get(category.toLowerCase()) ?? category;
  };
  const articleCategories = new Set(
    list.map((article) => categoryName(article.category)).filter(Boolean),
  );
  const displayedCats = [
    ...new Set([
      ...backendCats.map(({ name }) => name).filter((name) => articleCategories.has(name)),
      ...articleCategories,
    ]),
  ];
  const currentTab = articleCategories.has(activeTab) ? activeTab : 'All';
  const searchTerm = query.trim().toLowerCase();
  const filtered = list.filter(
    (art) =>
      (currentTab === 'All' || categoryName(art.category) === currentTab) &&
      (!searchTerm ||
        [art.title, art.excerpt, categoryName(art.category)].some((text) =>
          text?.toLowerCase().includes(searchTerm),
        )),
  );
  const visible = filtered.slice(0, visibleCount);
  const remaining = filtered.length - visible.length;
  const changeTab = (tab: string) => {
    setActiveTab(tab);
    setVisibleCount(PAGE_SIZE);
  };
  const changeQuery = (value: string) => {
    setQuery(value);
    setVisibleCount(PAGE_SIZE);
  };

  if (readingArticle) {
    const category = categoryName(readingArticle.category);
    const otherArticles = list.filter((article) => article.id !== readingArticle.id);
    const relatedArticles = [
      ...otherArticles.filter((article) => categoryName(article.category) === category),
      ...otherArticles.filter((article) => categoryName(article.category) !== category),
    ].slice(0, 3);

    return (
      <ArticleReader
        key={readingArticle.id}
        article={readingArticle}
        category={category}
        related={
          relatedArticles.length > 0 && (
            <ul className="articles-grid" role="list">
              {relatedArticles.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  category={categoryName(article.category)}
                  entranceRef={entranceRef}
                  compact
                />
              ))}
            </ul>
          )
        }
      />
    );
  }

  if (slug) {
    return (
      <div className="zayn-articles home-wrap reader-state">
        {dbArticles === undefined ? (
          <p role="status">Loading article…</p>
        ) : (
          <>
            <h1>Article not found</h1>
            <Link className="home-text-link" to="/articles">
              Back to all articles
            </Link>
          </>
        )}
      </div>
    );
  }

  const hero = pageData?.content_json?.hero;
  const cmsTitleLines = hero?.title_lines?.filter((line: string) => line.trim());
  const titleLines = cmsTitleLines?.length
    ? cmsTitleLines
    : ['Perspectives on Technology,', 'Design, and Growth'];

  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Zaynco Blog & Insights',
    description:
      'Read the latest engineering breakthroughs, UI research, and product strategy from Zaynco Solution.',
    publisher: {
      '@type': 'Organization',
      name: 'Zaynco Solution',
      logo: {
        '@type': 'ImageObject',
        url: 'https://zaynco.com/assets/zaynco-llc-logo.png',
      },
    },
    blogPost: (dbArticles ?? []).map((art) => ({
      '@type': 'BlogPosting',
      headline: art.title,
      description: art.excerpt,
      datePublished: '2026-07-02T13:00:00+06:00',
      ...(art.focus_keyword ? { keywords: art.focus_keyword } : {}),
    })),
  };

  return (
    <div className="zayn-articles">
      <SEO
        title={pageData?.seo_title || 'Articles & Insights'}
        description={
          pageData?.seo_desc ||
          'Read the latest insights on custom software engineering, cloud systems architecture, UI/UX design trends, and technical SEO strategy from the Zaynco engineering team.'
        }
        schema={blogSchema}
        canonicalUrl={pageData?.canonical_url}
        ogTitle={pageData?.og_title}
        ogDescription={pageData?.og_desc}
        ogImage={pageData?.og_image}
        ogImageAlt={pageData?.og_image_alt}
        robots={pageData?.robots}
      />

      <header className="home-wrap articles-hero" data-hero-ready={heroReady ? '' : undefined}>
        <div>
          <p className="home-kicker">{hero?.label || 'Blog & Insights'}</p>
          <h1>
            {titleLines.map((line: string, index: number) => (
              <span key={index}>{line} </span>
            ))}
          </h1>
        </div>
        <p>
          {hero?.subtitle ||
            'Our team regularly documents engineering breakthroughs, UI research, and product strategy. No fluff, just practical findings from active production codebases.'}
        </p>
      </header>

      <section className="articles-library" aria-label="Articles">
        <div className="home-wrap">
          {dbArticles === undefined ? (
            <>
              <p className="sr-only" role="status">
                Loading articles…
              </p>
              <ul className="articles-grid" aria-hidden="true">
                {Array.from({ length: 4 }, (_, index) => (
                  <li key={index} className={index === 0 ? 'articles-lead-card' : undefined}>
                    <div className="articles-card articles-card-skeleton home-rounded">
                      <div className="articles-cover" />
                      <div className="articles-card-content">
                        <span />
                        <span />
                        <span />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <div ref={entranceRef} className="articles-toolbar">
                <SegmentedFilter
                  label="Filter articles by topic"
                  pillId="articles-filter-pill"
                  noun={['article', 'articles']}
                  value={currentTab}
                  onChange={changeTab}
                  options={['All', ...displayedCats].map((category) => ({
                    value: category,
                    count:
                      category === 'All'
                        ? list.length
                        : list.filter((art) => categoryName(art.category) === category).length,
                  }))}
                />
                <div className="articles-search">
                  <Search size={17} aria-hidden="true" />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => changeQuery(event.target.value)}
                    placeholder="Search articles"
                    aria-label="Search articles"
                  />
                  {query && (
                    <button type="button" onClick={() => changeQuery('')} aria-label="Clear search">
                      <X size={15} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
              <p className="articles-count" role="status">
                {filtered.length} {filtered.length === 1 ? 'article' : 'articles'}
                {searchTerm && <> matching “{query.trim()}”</>}
              </p>
              {/* Keyed by filter so the new set of cards plays its entrance. */}
              {filtered.length > 0 ? (
                <ul key={currentTab + '|' + searchTerm} className="articles-grid" role="list">
                  {visible.map((article, index) => (
                    <ArticleCard
                      key={article.id}
                      article={article}
                      category={categoryName(article.category)}
                      lead={currentTab === 'All' && !searchTerm && index === 0}
                      entranceRef={entranceRef}
                    />
                  ))}
                </ul>
              ) : (
                <div className="articles-empty">
                  <span className="home-icon-tile" aria-hidden="true">
                    <Search size={22} />
                  </span>
                  <h2>No articles found</h2>
                  <p>Try another search term or topic.</p>
                  <button
                    type="button"
                    className="home-button home-button-outline"
                    onClick={() => {
                      changeQuery('');
                      changeTab('All');
                    }}
                  >
                    Show all articles
                  </button>
                </div>
              )}
              {remaining > 0 && (
                <div className="articles-more">
                  <button
                    type="button"
                    className="home-button home-button-outline"
                    onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                  >
                    Show more articles <span>({remaining} more)</span>
                    <ChevronDown size={16} aria-hidden="true" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}

const PAGE_SIZE = 10;
const COVER_SIZES = '(max-width: 760px) calc(100vw - 40px), (max-width: 1000px) 46vw, 410px';
const LEAD_COVER_SIZES = '(max-width: 760px) calc(100vw - 40px), 620px';

function ArticleCard({
  article,
  category,
  lead,
  compact,
  entranceRef,
}: {
  article: Article;
  category: string;
  lead?: boolean;
  compact?: boolean;
  entranceRef: RefCallback<HTMLElement>;
}) {
  const headingId = useId();
  const Heading = compact ? 'h3' : 'h2';
  const [coverFailed, setCoverFailed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  return (
    <li ref={entranceRef} className={lead ? 'articles-lead-card' : undefined}>
      <Link
        className="articles-card home-rounded"
        to={`/articles/${article.id}`}
        aria-labelledby={headingId}
      >
        <div className="articles-cover">
          {article.image && !coverFailed ? (
            <img
              src={article.image}
              srcSet={responsiveSrcSet(article.image, [320, 480, 640, 960, 1280])}
              sizes={lead ? LEAD_COVER_SIZES : COVER_SIZES}
              alt=""
              loading={lead ? 'eager' : 'lazy'}
              decoding="async"
              onError={() => setCoverFailed(true)}
            />
          ) : (
            <BookOpen size={36} strokeWidth={1.5} aria-hidden="true" />
          )}
          {lead && <span className="articles-latest">Latest</span>}
          {category && <span className="articles-category">{category}</span>}
        </div>
        <div className="articles-card-content">
          <div className="articles-meta">
            {article.date && (
              <span>
                <Calendar size={14} aria-hidden="true" />
                {article.date}
              </span>
            )}
            {article.readTime && (
              <span>
                <Clock size={14} aria-hidden="true" />
                {article.readTime}
              </span>
            )}
          </div>
          <Heading id={headingId}>{article.title}</Heading>
          <p className="articles-excerpt">{article.excerpt}</p>
          <div className="articles-card-footer">
            {!compact && (
              <div className="articles-author">
                {article.authorImg && !avatarFailed && (
                  <img
                    src={article.authorImg}
                    alt=""
                    width={36}
                    height={36}
                    loading="lazy"
                    decoding="async"
                    onError={() => setAvatarFailed(true)}
                  />
                )}
                <div>
                  <strong>{article.authorName}</strong>
                  <span>{article.authorRole}</span>
                </div>
              </div>
            )}
            <span className="articles-card-arrow" aria-hidden="true">
              <ArrowRight size={18} />
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}
