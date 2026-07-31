import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Calendar,
  Clock,
  ArrowRight,
  ArrowLeft,
  Share2,
  Tag,
  Sparkles,
  MessageSquare,
  ChevronDown,
} from 'lucide-react';
import { Link, useParams, useNavigate } from 'react-router';
import { PageHero, SectionLabel, TiltCard, SEO } from '../_shared';
import { Turnstile } from '../components/Turnstile';
import DOMPurify from 'dompurify';

interface Article {
  id: string;
  category: 'Technology' | 'Design' | 'Strategy';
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
}

export function ArticlesPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<string>('All');
  const [readingArticle, setReadingArticle] = useState<Article | null>(null);
  const [dbArticles, setDbArticles] = useState<Article[]>([]);
  const [backendCats, setBackendCats] = useState<any[]>([]);
  const [pageData, setPageData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/pages/articles')
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data.content_json === 'string') {
          try {
            data.content_json = JSON.parse(data.content_json);
          } catch {}
        }
        setPageData(data);
      })
      .catch((err) => console.error('Failed to fetch articles page data:', err));
  }, []);

  // Sync route slug with active reading article
  useEffect(() => {
    if (slug) {
      const found = dbArticles.find((a) => a.id === slug);
      setReadingArticle(found ?? null);
    } else {
      setReadingArticle(null);
    }
  }, [slug, dbArticles]);

  useEffect(() => {
    fetch('/api/categories/public/articles')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setBackendCats(data);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    fetch('/api/articles')
      .then((res) => res.json())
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
            })),
          );
        }
      })
      .catch((err) => console.error('Failed to fetch articles:', err));
  }, []);

  // Comments System State
  const [comments, setComments] = useState<any[]>([]);
  const [commentName, setCommentName] = useState('');
  const [commentEmail, setCommentEmail] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentToken, setCommentToken] = useState('');
  const [commentReplyTo, setCommentReplyTo] = useState<string | null>(null);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentMsg, setCommentMsg] = useState('');
  const [turnstileSiteKey, setTurnstileSiteKey] = useState('');
  const [showComments, setShowComments] = useState(false);

  // Fetch Turnstile configurations
  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data: any) => {
        if (data.turnstileEnabled === '1' || data.turnstileEnabled === 'true') {
          setTurnstileSiteKey(
            data.turnstileSiteKey || import.meta.env.VITE_TURNSTILE_SITE_KEY || '',
          );
        }
      })
      .catch(console.error);
  }, []);

  // Fetch approved comments when active article changes
  useEffect(() => {
    if (!readingArticle) return;
    fetch(`/api/comments/public/${readingArticle.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setComments(data);
      })
      .catch(console.error);
  }, [readingArticle]);

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!readingArticle || !commentName || !commentEmail || !commentText) return;
    setSubmittingComment(true);
    setCommentMsg('');

    try {
      const res = await fetch(`/api/comments/public/${readingArticle.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: commentName,
          authorEmail: commentEmail,
          commentText,
          parentId: commentReplyTo,
          turnstileToken: commentToken,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        msg?: string;
        success?: boolean;
        status?: string;
      };
      if (!res.ok) throw new Error(data.error || 'Failed to submit comment.');
      setCommentMsg(data.msg || 'Comment submitted.');
      setCommentText('');
      setCommentToken('');
      setCommentReplyTo(null);

      // Refresh comments if auto-approved
      if (data.success && data.status === 'approved') {
        fetch(`/api/comments/public/${readingArticle.id}`)
          .then((r) => r.json())
          .then((d) => {
            if (Array.isArray(d)) setComments(d);
          });
      }
    } catch (err: any) {
      setCommentMsg(err.message);
    } finally {
      setSubmittingComment(false);
    }
  };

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

  const list = dbArticles.length > 0 ? dbArticles : DEFAULT_ARTICLES;

  const displayedCats =
    backendCats.length > 0
      ? [
          'All',
          ...backendCats
            .filter((bc) =>
              list.some((item) => item.category === bc.name || item.category === bc.slug),
            )
            .map((bc) => bc.name),
        ]
      : ['All', ...Array.from(new Set(list.map((item) => item.category))).filter(Boolean)];

  const filtered = activeTab === 'All' ? list : list.filter((art) => art.category === activeTab);

  if (readingArticle) {
    const articleSchema = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: readingArticle.title,
      description: readingArticle.excerpt,
      datePublished: '2026-07-02T13:00:00+06:00',
      author: {
        '@type': 'Person',
        name: readingArticle.authorName,
      },
      publisher: {
        '@type': 'Organization',
        name: 'Zaynco Solution',
        logo: {
          '@type': 'ImageObject',
          url: 'https://zaynco.com/assets/zaynco-llc-logo.png',
        },
      },
    };

    // Table of contents parsing
    const parseHeadings = (htmlContent: string) => {
      const regex = /<(h2|h3)([^>]*)>(.*?)<\/\1>/gi;
      const headings: { text: string; id: string; level: number }[] = [];
      let match;
      while ((match = regex.exec(htmlContent)) !== null) {
        const tag = match[1].toLowerCase();
        const attrs = match[2];
        const textVal = match[3].replace(/<[^>]*>/g, '');

        // Extract id if it already exists in the header tag
        const idMatch = attrs.match(/id=["'](.*?)["']/i);
        const idVal = idMatch
          ? idMatch[1]
          : textVal
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)/g, '');

        headings.push({
          text: textVal,
          id: idVal,
          level: tag === 'h2' ? 2 : 3,
        });
      }
      return headings;
    };

    const injectHeadingIds = (htmlContent: string) => {
      return htmlContent.replace(/<(h2|h3)([^>]*)>(.*?)<\/\1>/gi, (match, tag, attrs, textVal) => {
        if (attrs.includes('id=')) return match;
        const idVal = textVal
          .replace(/<[^>]*>/g, '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
        return `<${tag}${attrs} id="${idVal}">${textVal}</${tag}>`;
      });
    };

    const parseFaqSchema = (htmlContent: string) => {
      const faqRegex = /<h3[^>]*>\s*(?:Q:\s*)?(.*?)\s*<\/h3>\s*<p[^>]*>\s*(?:A:\s*)?(.*?)\s*<\/p>/gi;
      const questions: any[] = [];
      let m;
      while ((m = faqRegex.exec(htmlContent)) !== null) {
        const questionText = m[1].replace(/<[^>]*>/g, '').trim();
        const answerText = m[2].replace(/<[^>]*>/g, '').trim();
        if (questionText && answerText && (questionText.length > 5 || answerText.length > 10)) {
          questions.push({
            '@type': 'Question',
            name: questionText,
            acceptedAnswer: {
              '@type': 'Answer',
              text: answerText,
            },
          });
        }
      }
      if (questions.length === 0) return null;
      return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: questions,
      };
    };

    const rawHtml = readingArticle.content.length === 1 ? readingArticle.content[0] : '';
    const headings = rawHtml ? parseHeadings(rawHtml) : [];
    const processedHtml = rawHtml ? injectHeadingIds(rawHtml) : '';
    const faqSchema = rawHtml ? parseFaqSchema(rawHtml) : null;
    const schemasToPass = faqSchema ? [articleSchema, faqSchema] : articleSchema;

    // Related articles logic
    const relatedArticles = list
      .filter((art) => art.id !== readingArticle.id)
      .filter((art) => art.category === readingArticle.category)
      .slice(0, 3);

    if (relatedArticles.length < 3) {
      const extra = list
        .filter((art) => art.id !== readingArticle.id)
        .filter((art) => !relatedArticles.some((r) => r.id === art.id))
        .slice(0, 3 - relatedArticles.length);
      relatedArticles.push(...extra);
    }

    return (
      <>
        <SEO
          title={readingArticle.title}
          description={readingArticle.excerpt}
          schema={schemasToPass}
        />
        {/* Full-Page Article Reader */}
        <div className="relative min-h-screen pt-28 pb-32">
          {/* Decorative ambient background glows */}
          <div
            className="absolute top-24 left-1/4 w-[300px] h-[300px] rounded-full pointer-events-none opacity-20"
            style={{
              background: `radial-gradient(circle, ${readingArticle.accent} 0%, transparent 70%)`,
              filter: 'blur(60px)',
            }}
          />
          <div
            className="absolute bottom-40 right-1/4 w-[400px] h-[400px] rounded-full pointer-events-none opacity-10"
            style={{
              background: 'radial-gradient(circle, #2776ea 0%, transparent 70%)',
              filter: 'blur(80px)',
            }}
          />

          <div className="max-w-6xl mx-auto px-5 lg:px-8 relative z-10">
            {/* Back Navigation */}
            <button
              onClick={() => {
                navigate('/articles');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-2 text-xs font-mono-z uppercase tracking-[0.18em] mb-10 transition-colors group"
              style={{ color: 'var(--muted-foreground)' }}
            >
              <ArrowLeft
                size={14}
                className="transition-transform group-hover:-translate-x-1"
                style={{ color: readingArticle.accent }}
                aria-hidden="true"
              />
              <span className="group-hover:text-primary transition-colors">
                Back to all articles
              </span>
            </button>

            {/* Article Meta Header */}
            <div className="space-y-6 mb-12">
              <span
                className="inline-flex items-center gap-1.5 font-mono-z text-[0.62rem] uppercase tracking-[0.2em] px-3 py-1 rounded-full"
                style={{
                  background: `${readingArticle.accent}15`,
                  color: readingArticle.accent,
                  border: `1px solid ${readingArticle.accent}30`,
                }}
              >
                <Tag size={10} aria-hidden="true" /> {readingArticle.category}
              </span>

              <h1 className="font-display font-bold text-3xl md:text-5xl text-foreground leading-tight tracking-tight">
                {readingArticle.title}
              </h1>

              {/* Meta details & Author */}
              <div
                className="flex flex-wrap items-center justify-between gap-6 pt-6 border-t"
                style={{ borderColor: 'var(--border)' }}
              >
                {/* Author profile */}
                <div className="flex items-center gap-3" itemScope itemType="http://schema.org/Person" itemProp="author">
                  <img
                    src={readingArticle.authorImg}
                    alt={readingArticle.authorName || 'Staff Correspondent'}
                    width="44"
                    height="44"
                    loading="eager"
                    className="w-11 h-11 rounded-full border object-cover"
                    style={{ borderColor: readingArticle.accent }}
                  />
                  <div>
                    <div className="text-sm font-bold" itemProp="name" style={{ color: 'var(--foreground)' }}>
                      {readingArticle.authorName || 'Staff Correspondent'}
                    </div>
                    <div className="text-xs text-[var(--muted-foreground)]" itemProp="jobTitle">
                      {readingArticle.authorRole || 'Technical Writer'} — Systems Architecture Specialist
                    </div>
                  </div>
                </div>

                {/* Date & Read time */}
                <div className="flex items-center gap-4 text-xs font-mono-z uppercase tracking-wider text-[var(--muted-foreground)]">
                  <time className="flex items-center gap-1.5" itemProp="datePublished" dateTime="2026-07-31">
                    <Calendar
                      size={13}
                      style={{ color: readingArticle.accent }}
                      aria-hidden="true"
                    />{' '}
                    {readingArticle.date || 'July 31, 2026'}
                  </time>
                  <time className="hidden" itemProp="dateModified" dateTime="2026-07-31">
                    July 31, 2026
                  </time>
                  <span className="flex items-center gap-1.5">
                    <Clock size={13} style={{ color: readingArticle.accent }} aria-hidden="true" />{' '}
                    {readingArticle.readTime}
                  </span>
                </div>
              </div>
            </div>

            {/* Featured Image Banner */}
            <div
              className="aspect-[21/9] w-full rounded-3xl overflow-hidden mb-12 border relative group"
              style={{ borderColor: 'var(--border)', boxShadow: '0 20px 50px rgba(0,0,0,0.1)' }}
            >
              <img
                src={readingArticle.image}
                alt=""
                width="896"
                height="384"
                loading="eager"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-102"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent" />
            </div>

            {/* Article Content Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-16">
              {/* Sidebar Action Block (desktop only) */}
              <div className="hidden lg:block lg:col-span-3 space-y-6 sticky top-28 self-start">
                {/* Table of Contents */}
                {readingArticle.showToc !== false && headings.length > 0 && (
                  <div
                    className="rounded-2xl p-5 space-y-3"
                    style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
                  >
                    <span className="block text-[0.62rem] font-mono-z uppercase tracking-widest text-[var(--muted-foreground)]">
                      Table of Contents
                    </span>
                    <nav className="space-y-2">
                      {headings.map((h, idx) => (
                        <a
                          key={idx}
                          href={`#${h.id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            const el = document.getElementById(h.id);
                            if (el) {
                              const yOffset = -120;
                              const y =
                                el.getBoundingClientRect().top + window.pageYOffset + yOffset;
                              window.scrollTo({ top: y, behavior: 'smooth' });
                            }
                          }}
                          className={`block text-xs transition-colors hover:text-primary ${
                            h.level === 3
                              ? 'pl-3 text-[var(--muted-foreground)]'
                              : 'font-semibold text-foreground'
                          }`}
                          style={{ lineHeight: '1.4' }}
                        >
                          {h.text}
                        </a>
                      ))}
                    </nav>
                  </div>
                )}

                <div
                  className="rounded-2xl p-5 space-y-4"
                  style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
                >
                  <span className="block text-[0.62rem] font-mono-z uppercase tracking-widest text-[var(--muted-foreground)]">
                    Share Article
                  </span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(window.location.href);
                      alert('Article link copied to clipboard!');
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-mono-z text-[0.6rem] uppercase tracking-wider border hover:bg-muted transition-all cursor-pointer"
                    style={{ border: '1px solid var(--border)', color: 'var(--foreground)' }}
                  >
                    <Share2 size={12} /> Copy Link
                  </button>
                </div>
              </div>

              {/* Main Content Body */}
              <div className="lg:col-span-9 space-y-8 text-base md:text-lg leading-relaxed text-[var(--muted-foreground)] font-light">
                {processedHtml ? (
                  <div
                    className="article-html-content text-base leading-relaxed text-foreground"
                    style={{ '--article-accent': readingArticle.accent } as React.CSSProperties}
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(processedHtml) }}
                  />
                ) : (
                  readingArticle.content.map((p, i) => {
                    // Format bullet rules if they start with a number
                    const isBullet = /^[0-9]\.\s/.test(p);
                    if (isBullet) {
                      const dotIndex = p.indexOf('.');
                      const number = p.substring(0, dotIndex + 1);
                      const restText = p.substring(dotIndex + 1);
                      return (
                        <div
                          key={i}
                          className="p-6 rounded-2xl border my-4"
                          style={{
                            background: 'rgba(39,118,234,0.03)',
                            borderColor: 'var(--border)',
                          }}
                        >
                          <h4
                            className="font-display font-bold text-base md:text-lg mb-2 flex items-center gap-2 text-foreground"
                            style={{ color: 'var(--foreground)' }}
                          >
                            <span style={{ color: readingArticle.accent }}>{number}</span>
                            {restText.split(':')[0]}
                          </h4>
                          {restText.split(':')[1] && (
                            <p
                              className="text-sm leading-relaxed"
                              style={{ color: 'var(--muted-foreground)' }}
                            >
                              {restText.split(':')[1].trim()}
                            </p>
                          )}
                        </div>
                      );
                    }
                    return (
                      <p key={i} className="leading-relaxed font-sans text-foreground">
                        {p}
                      </p>
                    );
                  })
                )}
              </div>
            </div>

            {/* Bottom Actions Row (mobile sharing) */}
            <div
              className="flex flex-wrap items-center justify-between gap-4 py-8 border-t lg:hidden"
              style={{ borderColor: 'var(--border)' }}
            >
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  alert('Article link copied to clipboard!');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-mono-z text-[0.62rem] uppercase tracking-widest border transition-colors hover:bg-muted"
                style={{ border: '1px solid var(--border)', color: 'var(--muted-foreground)' }}
              >
                <Share2 size={12} /> Copy Article Link
              </button>
            </div>

            {/* Comments Section (Accordion on hover or click) */}
            {(() => {
              const rootComments = comments.filter((c) => !c.parentId);
              const getReplies = (parentId: string) =>
                comments.filter((c) => c.parentId === parentId);

              return (
                <div
                  className="mt-12 pt-10 border-t max-w-3xl mx-auto w-full"
                  style={{ borderColor: 'var(--border)' }}
                >
                  {/* Accordion Trigger Header */}
                  <button
                    type="button"
                    onClick={() => setShowComments(!showComments)}
                    onMouseEnter={() => setShowComments(true)}
                    className="w-full flex items-center justify-between p-5 rounded-2xl border text-left cursor-pointer transition-all duration-300 hover:bg-muted/10 group"
                    style={{
                      background: 'var(--card)',
                      borderColor: showComments ? readingArticle.accent : 'var(--border)',
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <MessageSquare
                        size={18}
                        style={{
                          color: showComments ? readingArticle.accent : 'var(--muted-foreground)',
                        }}
                      />
                      <h3 className="font-display font-bold text-lg md:text-xl text-foreground m-0">
                        Comments ({comments.length})
                      </h3>
                      {comments.length === 0 && (
                        <span className="text-[10px] px-2.5 py-0.5 rounded-full font-mono bg-white/5 text-[var(--muted-foreground)]">
                          Be the first to share your thoughts
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-mono-z uppercase tracking-widest text-[var(--muted-foreground)] opacity-0 group-hover:opacity-100 transition-opacity">
                        {showComments ? 'Hide Panel' : 'Expand Panel'}
                      </span>
                      <ChevronDown
                        size={18}
                        className="transition-transform duration-300"
                        style={{
                          color: showComments ? readingArticle.accent : 'var(--muted-foreground)',
                          transform: showComments ? 'rotate(180deg)' : 'rotate(0deg)',
                        }}
                      />
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {showComments && (
                      <motion.div
                        key="comments-accordion-content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="pt-8 space-y-8">
                          {/* Comment List */}
                          <div className="space-y-6">
                            {rootComments.length === 0 ? (
                              <p className="text-xs text-[var(--muted-foreground)] pl-2">
                                No comments yet. Be the first to share your thoughts!
                              </p>
                            ) : (
                              rootComments.map((c) => {
                                const replies = getReplies(c.id);
                                return (
                                  <div key={c.id} className="space-y-4">
                                    {/* Parent Comment */}
                                    <div
                                      className="p-5 rounded-2xl border"
                                      style={{
                                        background: 'var(--card)',
                                        borderColor: 'var(--border)',
                                      }}
                                    >
                                      <div className="flex items-center justify-between mb-3">
                                        <div>
                                          <span className="text-sm font-bold text-foreground block">
                                            {c.authorName}
                                          </span>
                                          <span className="text-[10px] text-[var(--muted-foreground)]">
                                            {new Date(c.createdAt).toLocaleDateString()}
                                          </span>
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setCommentReplyTo(c.id);
                                            const formEl = document.getElementById('comment-form');
                                            if (formEl)
                                              formEl.scrollIntoView({ behavior: 'smooth' });
                                          }}
                                          className="text-xs font-semibold hover:text-primary transition-colors cursor-pointer"
                                          style={{ color: readingArticle.accent }}
                                        >
                                          Reply
                                        </button>
                                      </div>
                                      <p className="text-sm text-[var(--muted-foreground)] leading-relaxed whitespace-pre-wrap">
                                        {c.commentText}
                                      </p>
                                    </div>

                                    {/* Nested Replies */}
                                    {replies.map((r) => (
                                      <div key={r.id} className="pl-6 md:pl-10 space-y-4">
                                        <div
                                          className="p-4 rounded-2xl border"
                                          style={{
                                            background: 'var(--card)',
                                            borderColor: 'var(--border)',
                                            borderLeftWidth: '3px',
                                            borderLeftColor: r.isAdminReply
                                              ? readingArticle.accent
                                              : 'var(--border)',
                                          }}
                                        >
                                          <div className="flex items-center justify-between mb-2">
                                            <div>
                                              <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                                                {r.authorName}
                                                {r.isAdminReply && (
                                                  <span
                                                    className="px-1.5 py-0.5 rounded text-[8px] uppercase tracking-wider font-mono text-white"
                                                    style={{ background: readingArticle.accent }}
                                                  >
                                                    Staff
                                                  </span>
                                                )}
                                              </span>
                                              <span className="text-[9px] text-[var(--muted-foreground)]">
                                                {new Date(r.createdAt).toLocaleDateString()}
                                              </span>
                                            </div>
                                          </div>
                                          <p className="text-xs text-[var(--muted-foreground)] leading-relaxed whitespace-pre-wrap">
                                            {r.commentText}
                                          </p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                );
                              })
                            )}
                          </div>

                          {/* Comment Form */}
                          <form
                            id="comment-form"
                            onSubmit={handleCommentSubmit}
                            className="p-6 md:p-8 rounded-3xl border space-y-4 w-full"
                            style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
                          >
                            <h4 className="font-display font-semibold text-base text-foreground mb-1">
                              {commentReplyTo ? 'Reply to Comment' : 'Leave a Comment'}
                            </h4>
                            {commentReplyTo && (
                              <div className="flex items-center justify-between text-xs p-2 rounded bg-muted/40">
                                <span className="text-[var(--muted-foreground)]">
                                  Replying to a commenter...
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setCommentReplyTo(null)}
                                  className="text-[var(--muted-foreground)] hover:text-foreground font-semibold"
                                >
                                  Cancel
                                </button>
                              </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1.5">
                                <label
                                  htmlFor="comment-name"
                                  className="text-xs text-[var(--muted-foreground)] font-medium"
                                >
                                  Name
                                </label>
                                <input
                                  id="comment-name"
                                  type="text"
                                  value={commentName}
                                  onChange={(e) => setCommentName(e.target.value)}
                                  placeholder="Your name"
                                  required
                                  className="w-full px-4 py-2.5 rounded-xl text-xs text-foreground placeholder-[#4A5568] focus:outline-none border border-border"
                                  style={{
                                    background: 'rgba(255,255,255,0.03)',
                                    borderColor: 'var(--border)',
                                  }}
                                />
                              </div>
                              <div className="space-y-1.5">
                                <label
                                  htmlFor="comment-email"
                                  className="text-xs text-[var(--muted-foreground)] font-medium"
                                >
                                  Email
                                </label>
                                <input
                                  id="comment-email"
                                  type="email"
                                  value={commentEmail}
                                  onChange={(e) => setCommentEmail(e.target.value)}
                                  placeholder="name@email.com"
                                  required
                                  className="w-full px-4 py-2.5 rounded-xl text-xs text-foreground placeholder-[#4A5568] focus:outline-none border border-border"
                                  style={{
                                    background: 'rgba(255,255,255,0.03)',
                                    borderColor: 'var(--border)',
                                  }}
                                />
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label
                                htmlFor="comment-text"
                                className="text-xs text-[var(--muted-foreground)] font-medium"
                              >
                                Comment
                              </label>
                              <textarea
                                id="comment-text"
                                value={commentText}
                                onChange={(e) => setCommentText(e.target.value)}
                                placeholder="Type your comment..."
                                required
                                rows={4}
                                className="w-full px-4 py-2.5 rounded-xl text-xs text-foreground placeholder-[#4A5568] focus:outline-none border border-border resize-none"
                                style={{
                                  background: 'rgba(255,255,255,0.03)',
                                  borderColor: 'var(--border)',
                                }}
                              />
                            </div>

                            {/* Turnstile widget */}
                            {turnstileSiteKey && (
                              <div className="py-1">
                                <Turnstile siteKey={turnstileSiteKey} onToken={setCommentToken} />
                              </div>
                            )}

                            {commentMsg && (
                              <p
                                className="text-xs font-semibold"
                                style={{
                                  color:
                                    commentMsg.includes('failed') || commentMsg.includes('error')
                                      ? '#F43F5E'
                                      : '#10B981',
                                }}
                              >
                                {commentMsg}
                              </p>
                            )}

                            <button
                              type="submit"
                              disabled={submittingComment || (!!turnstileSiteKey && !commentToken)}
                              className="px-6 py-2.5 rounded-xl font-display font-semibold text-xs text-white transition-all hover:opacity-90 disabled:opacity-50 cursor-pointer"
                              style={{
                                background: 'linear-gradient(135deg, #2776ea 0%, #00317a 100%)',
                              }}
                            >
                              {submittingComment ? 'Submitting...' : 'Post Comment'}
                            </button>
                          </form>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })()}

            {/* Related Articles Section */}
            {relatedArticles.length > 0 && (
              <div className="mt-12 pt-8 border-t" style={{ borderColor: 'var(--border)' }}>
                <h3 className="font-display font-bold text-2xl text-foreground mb-6">
                  Related Articles
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {relatedArticles.map((art) => (
                    <div
                      key={art.id}
                      role="link"
                      tabIndex={0}
                      aria-label={art.title}
                      onClick={() => {
                        navigate(`/articles/${art.id}`);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          navigate(`/articles/${art.id}`);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }
                      }}
                      className="cursor-pointer rounded-2xl p-5 space-y-4 group transition-all duration-300 hover:-translate-y-1"
                      style={{
                        background: 'var(--card)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div className="aspect-[16/10] rounded-xl overflow-hidden relative">
                        <img
                          src={art.image}
                          alt={art.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div
                          className="absolute top-3 left-3 font-mono-z text-[0.55rem] uppercase tracking-wider px-2 py-0.5 rounded-full"
                          style={{
                            background: `${art.accent}20`,
                            color: art.accent,
                            border: `1px solid ${art.accent}40`,
                          }}
                        >
                          {art.category}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <h4 className="font-display font-semibold text-sm text-foreground group-hover:text-primary transition-colors line-clamp-2">
                          {art.title}
                        </h4>
                        <p className="text-xs text-[var(--muted-foreground)] line-clamp-2 leading-relaxed">
                          {art.excerpt}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Call to action for the reader */}
            <div
              className="rounded-3xl p-8 md:p-12 text-center space-y-6 relative overflow-hidden mt-16"
              style={{
                background: 'var(--card)',
                border: '1px solid var(--border)',
                boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
              }}
            >
              <div
                className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-20 pointer-events-none opacity-40 blur-xl"
                style={{
                  background: `radial-gradient(circle, ${readingArticle.accent} 0%, transparent 70%)`,
                }}
              />

              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto"
                style={{ background: 'var(--border)', color: readingArticle.accent }}
              >
                <Sparkles size={24} />
              </div>

              <div className="max-w-lg mx-auto space-y-3">
                <h3 className="font-display font-bold text-xl md:text-2xl text-foreground">
                  Have a similar project idea?
                </h3>
                <p className="text-xs md:text-sm" style={{ color: 'var(--muted-foreground)' }}>
                  Plan your custom technology build in 2 minutes using our interactive project brief
                  builder.
                </p>
              </div>

              <div className="pt-2">
                <Link
                  to="/brief"
                  className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full font-display font-bold text-sm transition-all duration-300 hover:gap-3.5 hover:shadow-2xl"
                  style={{
                    background: 'linear-gradient(135deg, #2776ea 0%, #00317a 100%)',
                    color: '#fff',
                    boxShadow: '0 10px 30px rgba(39,118,234,0.35)',
                  }}
                >
                  Build Your Project Brief <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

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
    blogPost: dbArticles.map((art) => ({
      '@type': 'BlogPosting',
      headline: art.title,
      description: art.excerpt,
      datePublished: '2026-07-02T13:00:00+06:00',
      ...(art.focus_keyword ? { keywords: art.focus_keyword } : {}),
    })),
  };

  return (
    <>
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
      <PageHero
        label={pageData?.content_json?.hero?.label || 'Blog & Insights'}
        accent={pageData?.content_json?.hero?.accent || '#F43F5E'}
        title={
          pageData?.content_json?.hero?.title_lines ? (
            <>
              {pageData.content_json.hero.title_lines.map((line: string, i: number) => (
                <span key={i}>
                  {i > 0 && <br />}
                  {i === 1 ? (
                    <span
                      style={{
                        background: `linear-gradient(135deg,#2776ea,${pageData?.content_json?.hero?.accent || '#F43F5E'})`,
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                      }}
                    >
                      {line}
                    </span>
                  ) : (
                    line
                  )}
                </span>
              ))}
            </>
          ) : (
            <>
              {'Perspectives on Technology,'}
              <br />
              <span
                style={{
                  background: 'linear-gradient(135deg,#2776ea,#F43F5E)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Design, and Growth
              </span>
            </>
          )
        }
        subtitle={
          pageData?.content_json?.hero?.subtitle ||
          'Our team regularly documents engineering breakthroughs, UI research, and product strategy. No fluff, just practical findings from active production codebases.'
        }
      />

      {/* ── Filters */}
      <div className="max-w-7xl mx-auto px-5 lg:px-8 mb-12">
        <div className="flex flex-wrap gap-2">
          {displayedCats.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveTab(cat)}
              className="px-5 py-2 rounded-full font-mono-z text-[0.65rem] uppercase tracking-[0.15em] transition-all duration-200"
              style={{
                background: activeTab === cat ? '#2776ea' : 'var(--card)',
                color: activeTab === cat ? '#fff' : 'var(--muted-foreground)',
                border: `1px solid ${activeTab === cat ? '#2776ea' : 'var(--border)'}`,
                boxShadow: activeTab === cat ? '0 0 20px rgba(39,118,234,0.35)' : 'none',
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ── Articles Grid */}
      <div className="max-w-7xl mx-auto px-5 lg:px-8 pb-32">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filtered.map((art, i) => (
            <motion.div
              key={art.id}
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <TiltCard
                onClick={() => {
                  navigate(`/articles/${art.id}`);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="cursor-pointer relative rounded-2xl group overflow-hidden h-full flex flex-col transition-all duration-300"
                style={{
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  backdropFilter: 'blur(14px)',
                }}
              >
                {/* Image */}
                <div
                  className="relative aspect-[16/9] w-full overflow-hidden"
                  style={{ borderBottom: '1px solid var(--border)' }}
                >
                  <img
                    src={art.image}
                    alt={art.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/10 dark:bg-card/45" />
                  <div
                    className="absolute top-4 left-4 font-mono-z text-[0.58rem] uppercase tracking-wider px-3 py-1 rounded-full"
                    style={{
                      background: `${art.accent}15`,
                      color: art.accent,
                      border: `1px solid ${art.accent}30`,
                    }}
                  >
                    {art.category}
                  </div>
                </div>

                {/* Info */}
                <div className="p-6 md:p-8 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Meta info */}
                    <div
                      className="flex gap-4 text-[0.62rem] font-mono-z uppercase tracking-wider mb-4"
                      style={{ color: 'var(--muted-foreground)' }}
                    >
                      <div className="flex items-center gap-1.5">
                        <Calendar size={11} /> {art.date}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock size={11} /> {art.readTime}
                      </div>
                    </div>

                    <h3
                      className="font-display text-xl md:text-2xl font-bold mb-4 group-hover:text-primary transition-colors"
                      style={{ color: 'var(--foreground)' }}
                    >
                      {art.title}
                    </h3>
                    <p
                      className="text-xs leading-relaxed mb-6"
                      style={{ color: 'var(--muted-foreground)', lineHeight: '1.75' }}
                    >
                      {art.excerpt}
                    </p>
                  </div>

                  {/* Author block */}
                  <div
                    className="flex items-center justify-between pt-6 border-t"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={art.authorImg}
                        alt={art.authorName}
                        className="w-8 h-8 rounded-full border object-cover"
                        style={{ borderColor: art.accent }}
                      />
                      <div>
                        <div className="text-xs font-bold text-[var(--foreground)]">
                          {art.authorName}
                        </div>
                        <div className="text-[0.6rem] font-mono-z text-[var(--muted-foreground)]">
                          {art.authorRole}
                        </div>
                      </div>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-muted border border-border flex items-center justify-center text-[var(--muted-foreground)] group-hover:text-white group-hover:bg-primary transition-colors">
                      <ArrowRight size={14} />
                    </div>
                  </div>
                </div>
                <div
                  className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                  style={{ boxShadow: `inset 0 0 0 1px ${art.accent}40` }}
                />
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </div>
    </>
  );
}
