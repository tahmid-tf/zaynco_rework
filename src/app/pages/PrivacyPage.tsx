import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { PageHero, SEO } from '../_shared';

export function PrivacyPage() {
  const [pageData, setPageData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/pages/privacy')
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data.content_json === 'string') {
          try {
            data.content_json = JSON.parse(data.content_json);
          } catch {}
        }
        setPageData(data);
      })
      .catch((err) => console.error('Failed to fetch privacy page data:', err));
  }, []);
  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': 'https://zaynco.com/privacy/#webpage',
    url: 'https://zaynco.com/privacy',
    name: 'Privacy Policy | Zaynco Solutions',
    description: 'Privacy policy and data compliance frameworks for Zaynco Solutions operations.',
  };

  return (
    <>
      <SEO
        title={pageData?.seo_title || 'Privacy Policy'}
        description={
          pageData?.seo_desc ||
          'Privacy policy and data compliance frameworks for Zaynco Solutions operations.'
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
            Privacy & Data
            <br />
            <span
              style={{
                background: 'linear-gradient(135deg, #2776ea 0%, #00E8FF 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Frameworks
            </span>
          </>
        }
        subtitle="How we manage, protect, and respect your operational data, system metrics, and company briefs."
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
                1. Operational Scope
              </h2>
              <p>
                Zaynco Solutions ("we," "our," or "us") operates as a global distributed software
                engineering agency. We are committed to maintaining the confidentiality, integrity,
                and security of all client data, project briefs, and codebase integrations. This
                Privacy Policy details how we collect, process, and safeguard information across our
                public site, project management instances, and custom SaaS setups.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-display font-bold text-[var(--foreground)] border-l-2 border-[#2776ea] pl-4">
                2. Information Collection
              </h2>
              <p>
                We collect information directly provided during consultations, onboarding briefs, or
                request submissions:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Identity & Coordinates:</strong> Name, professional email, company name,
                  and contact details.
                </li>
                <li>
                  <strong>Project Brief Parameters:</strong> Target budget range, system timelines,
                  dependency frameworks, and UI vibes submitted through our Onboarding briefing
                  wizard.
                </li>
                <li>
                  <strong>Analytics Data:</strong> Anonymized browsing metadata, session metrics,
                  and client browser configurations tracked via privacy-focused analytics systems to
                  improve platform performance.
                </li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-display font-bold text-[var(--foreground)] border-l-2 border-[#2776ea] pl-4">
                3. Use of System Data
              </h2>
              <p>
                All gathered briefs and telemetry are used strictly to scope, deploy, and support
                client systems:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  Providing customized software development proposals, project scoping
                  architectures, and contract agreements.
                </li>
                <li>
                  Optimizing client code bases and resolving server orchestration tasks under secure
                  NDA frameworks.
                </li>
                <li>
                  Improving website user experience, navigation flows, and response speeds in
                  accordance with Core Web Vitals targets.
                </li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-display font-bold text-[var(--foreground)] border-l-2 border-[#2776ea] pl-4">
                4. Third-Party Integrations
              </h2>
              <p>
                We do not sell, rent, or trade client information. Operational data may be securely
                processed through industry-standard infrastructure components (such as AWS, Google
                Cloud, Vercel, and GitHub) solely to compile, version, and test custom systems. All
                integrations are restricted under corporate access-control grids.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-display font-bold text-[var(--foreground)] border-l-2 border-[#2776ea] pl-4">
                5. Security Protocols
              </h2>
              <p>
                We deploy robust physical, managerial, and technological barriers to protect
                database repositories and repositories:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  Strict SSH, OAuth2, and multi-factor authentication requirements for all internal
                  engineering hubs.
                </li>
                <li>
                  End-to-end TLS encryption on all data-transit layers and secure vaulting of active
                  environment variables.
                </li>
                <li>
                  Frequent vulnerability assessments and static code analysis sweeps within build
                  pipelines.
                </li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-display font-bold text-[var(--foreground)] border-l-2 border-[#2776ea] pl-4">
                6. Contact and Compliance Coordinates
              </h2>
              <p>
                For questions regarding data processing, GDPR compliance, or data deletion requests,
                you can contact our distributed operations team at:
              </p>
              <p className="font-mono-z text-xs">Email: hello@zaynco.com</p>
            </section>
          </motion.article>
        </div>
      </section>
    </>
  );
}
