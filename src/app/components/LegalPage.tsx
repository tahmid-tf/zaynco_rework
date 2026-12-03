import { useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { ChevronDown } from 'lucide-react';
import { SEO } from './seo/SEO';
import './LegalPage.css';

type LegalPageMetadata = {
  seo_title?: string;
  seo_desc?: string;
  canonical_url?: string;
  og_title?: string;
  og_desc?: string;
  og_image?: string;
  og_image_alt?: string;
  robots?: string;
};

export type LegalSection = {
  id: string;
  title: string;
  body: ReactNode;
};

type LegalPageProps = {
  slug: 'privacy' | 'terms';
  name: string;
  title: [string, string];
  subtitle: string;
  description: string;
  sections: LegalSection[];
};

export function LegalPage({ slug, name, title, subtitle, description, sections }: LegalPageProps) {
  const [pageData, setPageData] = useState<LegalPageMetadata | null>(null);
  const [desktop] = useState(() => window.matchMedia('(min-width: 900px)').matches);
  const { hash } = useLocation();

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/pages/${slug}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Failed to fetch ${slug} page data.`);
        return response.json();
      })
      .then((data) => {
        if (!controller.signal.aborted) setPageData(data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) console.error(error);
      });

    return () => controller.abort();
  }, [slug]);

  useEffect(() => {
    const section = sections.find(({ id }) => '#' + id === hash);
    if (!section) return;
    const frame = requestAnimationFrame(() =>
      document.getElementById(section.id)?.scrollIntoView(),
    );
    return () => cancelAnimationFrame(frame);
  }, [hash, sections]);

  const url = `https://zaynco.com/${slug}`;

  return (
    <div className="zayn-legal">
      <SEO
        title={pageData?.seo_title || name}
        description={pageData?.seo_desc || description}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          '@id': url + '/#webpage',
          url,
          name: name + ' | Zaynco Solution',
          description,
        }}
        canonicalPath={`/${slug}`}
        canonicalUrl={pageData?.canonical_url}
        ogTitle={pageData?.og_title}
        ogDescription={pageData?.og_desc}
        ogImage={pageData?.og_image}
        ogImageAlt={pageData?.og_image_alt}
        robots={pageData?.robots}
      />

      <header className="home-wrap legal-hero">
        <p className="home-kicker">Compliance</p>
        <h1>
          {title[0]} <span>{title[1]}</span>
        </h1>
        <p>{subtitle}</p>
      </header>

      <div className="legal-content">
        <div className="home-wrap legal-layout">
          <details className="legal-contents home-rounded" open={desktop}>
            <summary>
              On this page <ChevronDown size={17} aria-hidden="true" />
            </summary>
            <nav aria-label={name + ' sections'}>
              <ol>
                {sections.map(({ id, title }) => (
                  <li key={id}>
                    <a href={`#${id}`}>{title}</a>
                  </li>
                ))}
              </ol>
            </nav>
          </details>

          <article className="legal-document" aria-label={name}>
            {sections.map(({ id, title, body }, index) => (
              <section className="legal-section" key={id} aria-labelledby={id}>
                <h2 id={id} tabIndex={-1}>
                  {index + 1}. {title}
                </h2>
                {body}
              </section>
            ))}
          </article>
        </div>
      </div>
    </div>
  );
}
