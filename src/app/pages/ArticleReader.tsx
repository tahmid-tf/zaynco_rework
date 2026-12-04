import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLocation, Link } from 'react-router';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronDown,
  Clock,
  Share2,
} from 'lucide-react';
import DOMPurify from 'dompurify';
import { SEO } from '../_shared';
import { responsiveSrcSet } from '../lib/imageSources';
import { useEntrances } from '../lib/pageMotion';
import { ArticleComments } from './ArticleComments';
import type { Article } from './ArticlesPage';
import './ArticleReader.css';

function prepareContent(blocks: string[], showToc: boolean) {
  const template = document.createElement('template');
  const prefix = 'user-content-';
  for (const block of blocks) {
    if (block.trimStart().startsWith('<')) {
      template.content.append(
        DOMPurify.sanitize(block, { RETURN_DOM_FRAGMENT: true, SANITIZE_NAMED_PROPS: true }),
      );
    } else {
      const markdownHeading = /^(#{1,3})\s+(.+)$/.exec(block);
      const element = document.createElement(
        markdownHeading ? (markdownHeading[1].length === 3 ? 'h3' : 'h2') : 'p',
      );
      element.textContent = markdownHeading ? markdownHeading[2] : block;
      template.content.append(element);
    }
  }

  const body = template.content;
  const aliases = new Map<string, string>();
  for (const element of body.querySelectorAll('[id]')) {
    const id = element.id.slice(prefix.length);
    if (DOMPurify.isValidAttribute(element.localName, 'id', id)) {
      element.id = id;
    } else {
      aliases.set('#' + id, '#' + element.id);
    }
  }

  for (const anchor of body.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) {
    const href = anchor.getAttribute('href') ?? '';
    const replacement = aliases.get(href);
    if (replacement) anchor.setAttribute('href', replacement);
    else if (href === '#contact' && !body.querySelector('[id="contact"]'))
      anchor.setAttribute('href', '/contact');
  }

  const headings = [...body.querySelectorAll('h2, h3')];
  const ids = new Set([...body.querySelectorAll('[id]')].map((element) => element.id));
  const contentsHeading = headings.find((heading) =>
    /^table of contents$/i.test(heading.textContent?.trim() ?? ''),
  );
  const links = headings.flatMap((heading) => {
    const text = heading.textContent?.trim();
    if (!text || heading === contentsHeading) return [];

    if (!heading.id) {
      const base =
        text
          .toLowerCase()
          .replace(/[^\p{L}\p{N}]+/gu, '-')
          .replace(/^-|-$/g, '') || 'section';
      let id = base;
      for (let index = 2; ids.has(id); index++) id = base + '-' + index;
      ids.add(id);
      heading.id = id;
    }
    heading.setAttribute('tabindex', '-1');
    return [
      { label: text, href: '#' + encodeURIComponent(heading.id), nested: heading.tagName === 'H3' },
    ];
  });

  const authoredList = contentsHeading?.nextElementSibling;
  const authoredLinks = authoredList?.matches('ol, ul')
    ? [...authoredList.children].flatMap((item) => {
        const link = item.firstElementChild;
        const href = link?.getAttribute('href');
        const label = link?.textContent?.trim();
        if (
          !href?.startsWith('#') ||
          !label ||
          item.children.length !== 1 ||
          item.textContent?.trim() !== label
        )
          return [];
        return [{ label, href, nested: false }];
      })
    : [];

  let contents = showToc && !contentsHeading ? links : [];
  if (
    showToc &&
    contentsHeading &&
    authoredList &&
    authoredLinks.length > 0 &&
    authoredLinks.length === authoredList.children.length
  ) {
    contents = authoredLinks;
    const before = contentsHeading.previousElementSibling;
    const after = authoredList.nextElementSibling;
    if (before?.matches('hr') && !before.previousElementSibling) before.remove();
    if (after?.matches('hr')) after.remove();
    contentsHeading.remove();
    authoredList.remove();
  }

  const questions = headings.flatMap((heading) => {
    const answer = heading.nextElementSibling;
    const name = heading.textContent?.trim().replace(/^Q:\s*/i, '') ?? '';
    const text = answer?.textContent?.trim().replace(/^A:\s*/i, '') ?? '';
    return heading.tagName === 'H3' && answer?.matches('p') && name && text
      ? [{ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } }]
      : [];
  });

  for (const table of body.querySelectorAll('table')) {
    const wrapper = document.createElement('div');
    wrapper.className = 'reader-table';
    wrapper.tabIndex = 0;
    wrapper.setAttribute('role', 'region');
    wrapper.setAttribute('aria-label', table.caption?.textContent?.trim() || 'Article table');
    table.before(wrapper);
    wrapper.append(table);
  }

  return { html: template.innerHTML, contents, questions };
}

export function ArticleReader({
  article,
  category,
  related,
}: {
  article: Article;
  category: string;
  related?: ReactNode;
}) {
  const { hash } = useLocation();
  const { html, contents, questions } = useMemo(
    () => prepareContent(article.content, article.showToc !== false),
    [article.content, article.showToc],
  );
  const [wideScreen] = useState(() => window.matchMedia('(min-width: 960px)').matches);
  const [coverFailed, setCoverFailed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [shareStatus, setShareStatus] = useState('');
  const entranceRef = useEntrances();

  useEffect(() => {
    if (!hash) return;
    const frame = requestAnimationFrame(() => {
      try {
        const id = decodeURIComponent(hash.slice(1));
        (
          document.getElementById(id) ?? document.getElementById('user-content-' + id)
        )?.scrollIntoView();
      } catch {
        // A malformed fragment has no section to scroll to.
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareStatus('Link copied to clipboard.');
    } catch {
      setShareStatus('Copy the article URL from your address bar.');
    }
  }

  const date = new Date(article.date);
  const publishedOn =
    /^\d{4}-\d{2}-\d{2}/.exec(article.date)?.[0] ??
    (Number.isNaN(date.getTime()) ? undefined : new Intl.DateTimeFormat('sv-SE').format(date));
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.excerpt,
    datePublished: publishedOn,
    image: article.image || undefined,
    keywords: article.focus_keyword || undefined,
    author: { '@type': 'Person', name: article.authorName || 'Staff Correspondent' },
    publisher: {
      '@type': 'Organization',
      name: 'Zaynco Solution',
      logo: { '@type': 'ImageObject', url: 'https://zaynco.com/assets/zaynco-llc-logo.png' },
    },
  };
  const schema = questions.length
    ? [
        articleSchema,
        { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: questions },
      ]
    : articleSchema;

  return (
    <div className="zayn-articles article-reader">
      <SEO
        title={article.seo_title || article.title}
        description={article.seo_desc || article.excerpt}
        canonicalPath={`/articles/${article.id}`}
        canonicalUrl={article.canonical_url}
        ogTitle={article.og_title}
        ogDescription={article.og_desc}
        ogImage={article.og_image || article.image}
        ogImageAlt={article.og_image_alt}
        robots={article.robots}
        schema={schema}
      />
      <article>
        <header className="home-wrap reader-header">
          <Link to="/articles" className="home-text-link reader-back">
            <ArrowLeft size={17} aria-hidden="true" /> Back to all articles
          </Link>
          <div className="reader-hero">
            <div className="reader-intro">
              {category && <p className="home-kicker">{category}</p>}
              <h1>{article.title}</h1>
              {article.excerpt && <p className="reader-excerpt">{article.excerpt}</p>}
              <div className="reader-meta">
                <div className="reader-author">
                  {article.authorImg && !avatarFailed && (
                    <img
                      src={article.authorImg}
                      alt=""
                      width={44}
                      height={44}
                      onError={() => setAvatarFailed(true)}
                    />
                  )}
                  <div>
                    <strong>{article.authorName || 'Staff Correspondent'}</strong>
                    <span>
                      {article.authorRole || 'Technical Writer'} — Systems Architecture Specialist
                    </span>
                  </div>
                </div>
                <div className="reader-timing">
                  {article.date && (
                    <time dateTime={publishedOn}>
                      <Calendar size={15} aria-hidden="true" />
                      {article.date}
                    </time>
                  )}
                  {article.readTime && (
                    <span>
                      <Clock size={15} aria-hidden="true" />
                      {article.readTime}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="reader-cover home-rounded">
              {article.image && !coverFailed ? (
                <img
                  src={article.image}
                  srcSet={responsiveSrcSet(article.image, [480, 640, 960, 1280])}
                  sizes="(max-width: 959px) calc(100vw - 40px), 46vw"
                  alt=""
                  decoding="async"
                  onError={() => setCoverFailed(true)}
                />
              ) : (
                <BookOpen size={40} aria-hidden="true" />
              )}
            </div>
          </div>
        </header>

        <div className="reader-body">
          <div className="home-wrap reader-layout">
            <aside
              ref={entranceRef}
              className="reader-tools"
              aria-label="Article navigation and sharing"
            >
              {contents.length > 0 && (
                <details className="reader-contents home-rounded" open={wideScreen}>
                  <summary>
                    Table of Contents <ChevronDown size={17} aria-hidden="true" />
                  </summary>
                  <nav aria-label="Table of Contents">
                    <ul role="list">
                      {contents.map(({ label, href, nested }, index) => (
                        <li key={index} className={nested ? 'reader-subsection' : undefined}>
                          <a href={href}>{label}</a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </details>
              )}
              <button
                type="button"
                className="home-button home-button-outline"
                onClick={() => void copyLink()}
              >
                <Share2 size={16} aria-hidden="true" /> Copy article link
              </button>
              <p className="reader-share-status" role="status">
                {shareStatus}
              </p>
            </aside>
            <div className="reader-column">
              {/* Fills across the top of the screen as the article is read. */}
              <div className="reader-progress" aria-hidden="true" />
              <div className="reader-prose" dangerouslySetInnerHTML={{ __html: html }} />
              <ArticleComments articleId={article.id} />
            </div>
          </div>
        </div>
      </article>

      {related && (
        <section className="reader-related" aria-labelledby="reader-related-title">
          <div className="home-wrap">
            <h2 ref={entranceRef} id="reader-related-title">
              Related Articles
            </h2>
            {related}
          </div>
        </section>
      )}

      <section
        ref={entranceRef}
        className="home-wrap reader-cta"
        aria-labelledby="reader-cta-title"
      >
        <div>
          <h2 id="reader-cta-title">Have a similar project idea?</h2>
          <p>
            Plan your custom technology build in 2 minutes using our interactive project brief
            builder.
          </p>
        </div>
        <Link to="/brief" className="home-button home-button-accent">
          Build Your Project Brief{' '}
          <ArrowRight className="home-action-arrow" size={17} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
