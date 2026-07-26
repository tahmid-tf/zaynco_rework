import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { PageHero, SEO } from '../_shared';

export function TermsPage() {
  const [pageData, setPageData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/pages/terms')
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data.content_json === 'string') {
          try {
            data.content_json = JSON.parse(data.content_json);
          } catch {}
        }
        setPageData(data);
      })
      .catch((err) => console.error('Failed to fetch terms page data:', err));
  }, []);
  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': 'https://zaynco.com/terms/#webpage',
    url: 'https://zaynco.com/terms',
    name: 'Terms of Service | Zaynco Solutions',
    description:
      'Terms of service and engagement frameworks for Zaynco Solutions custom software engineering contracts.',
  };

  return (
    <>
      <SEO
        title={pageData?.seo_title || 'Terms of Service'}
        description={
          pageData?.seo_desc ||
          'Terms of service and engagement frameworks for Zaynco Solutions custom software engineering contracts.'
        }
        schema={schemaData}
        canonicalUrl={pageData?.canonical_url}
        ogTitle={pageData?.og_title}
        ogDescription={pageData?.og_desc}
        ogImage={pageData?.og_image}
        ogImageAlt={pageData?.og_image_alt}
        robots={pageData?.robots}
      />

      <PageHero
        label="Compliance"
        title={
          <>
            Terms of
            <br />
            <span
              style={{
                background: 'linear-gradient(135deg, #2776ea 0%, #00E8FF 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Engagement
            </span>
          </>
        }
        subtitle="The operational frameworks, IP terms, and legal agreements governing our engineering contracts."
      />

      <section className="py-16 md:py-24 relative">
        <div className="max-w-4xl mx-auto px-5 lg:px-8">
          <motion.article
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="prose prose-invert max-w-none space-y-12 text-sm leading-relaxed"
            style={{ color: 'var(--muted-foreground)' }}
          >
            <section className="space-y-4">
              <h2 className="text-xl font-display font-bold text-[var(--foreground)] border-l-2 border-[#2776ea] pl-4">
                1. General Provisions
              </h2>
              <p>
                These Terms of Service govern the engagement framework between Zaynco Solutions
                ("we," "our," or "us") and the contracting business entity ("client," "you," or
                "your"). By accepting a custom statement of work (SOW), submitting a brief via our
                Onboarding portal, or accessing our services, you agree to comply with these terms.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-display font-bold text-[var(--foreground)] border-l-2 border-[#2776ea] pl-4">
                2. Scope of Services
              </h2>
              <p>
                We execute custom software architecture design, full-stack development, API
                integrations, and digital growth services. All technical milestones, deliverables,
                delivery pipelines, and support SLA terms will be defined under a separate, mutually
                executed Statement of Work. Any deviation or addition to this scope will require a
                revised project brief.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-display font-bold text-[var(--foreground)] border-l-2 border-[#2776ea] pl-4">
                3. Intellectual Property (IP) Allocation
              </h2>
              <p>We respect our clients' proprietary ideas and codebases:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Client IP:</strong> The client retains all rights, titles, and interests
                  in any design briefs, proprietary data, or assets provided to us for project
                  execution.
                </li>
                <li>
                  <strong>Deliverables Allocation:</strong> Upon full clearance of all outstanding
                  project invoices, we transfer and assign all rights, title, and interest in the
                  custom codebases and deliverables designed for the client.
                </li>
                <li>
                  <strong>Zaynco Frameworks:</strong> We retain ownership of any pre-existing
                  software templates, open-source libraries, or proprietary developer tooling (such
                  as LaunchKit) utilized to expedite delivery. The client is granted a perpetual,
                  non-exclusive license to use these libraries inside their product.
                </li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-display font-bold text-[var(--foreground)] border-l-2 border-[#2776ea] pl-4">
                4. Billing & Financial Engagements
              </h2>
              <p>
                Client billing cycles operate on milestone completions, retainer models, or
                fixed-scope cycles as detailed in the SOW. Unless specified otherwise, payment terms
                are net-15 days from invoice presentation. Delayed payments may result in the
                suspension of development pipeline activities, deployment environments, or support
                tickets.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-display font-bold text-[var(--foreground)] border-l-2 border-[#2776ea] pl-4">
                5. Liability & SLA Boundaries
              </h2>
              <p>
                We build high-performance, secure platforms to the best of our professional
                capabilities:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  We do not warrant that software operations will be entirely error-free or
                  uninterrupted, but we guarantee support resolution times under active SLA
                  contracts.
                </li>
                <li>
                  To the maximum extent permitted by governing law, our total aggregate liability
                  for any claims arising from an engagement is capped at the total amount paid by
                  the client under the active project contract.
                </li>
                <li>
                  We do not assume liability for downtime or security incidents resulting from
                  third-party server hosting grids (such as AWS or Google Cloud).
                </li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-display font-bold text-[var(--foreground)] border-l-2 border-[#2776ea] pl-4">
                6. Governing Jurisdiction
              </h2>
              <p>
                Any legal actions, dispute resolutions, or contract compliance issues arising from
                our services shall be governed and construed in accordance with international
                commercial laws, with primary litigation handled in the Vilnius, Lithuania
                commercial courts, or another mutually agreed-upon jurisdiction.
              </p>
            </section>
          </motion.article>
        </div>
      </section>
    </>
  );
}
