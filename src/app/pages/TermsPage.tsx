import { LegalPage, type LegalSection } from '../components/LegalPage';

// Use the public terms while the separate CMS copy awaits review.
const TERMS_SECTIONS: LegalSection[] = [
  {
    id: 'general-provisions',
    title: 'General Provisions',
    body: (
      <>
        <p>
          These Terms of Service govern the engagement framework between Zaynco Solution ("we,"
          "our," or "us") and the contracting business entity ("client," "you," or "your"). By
          accepting a custom statement of work (SOW), submitting a brief via our Onboarding portal,
          or accessing our services, you agree to comply with these terms.
        </p>
      </>
    ),
  },
  {
    id: 'scope-of-services',
    title: 'Scope of Services',
    body: (
      <>
        <p>
          We execute custom software architecture design, full-stack development, API integrations,
          and digital growth services. All technical milestones, deliverables, delivery pipelines,
          and support SLA terms will be defined under a separate, mutually executed Statement of
          Work. Any deviation or addition to this scope will require a revised project brief.
        </p>
      </>
    ),
  },
  {
    id: 'intellectual-property',
    title: 'Intellectual Property (IP) Allocation',
    body: (
      <>
        <p>We respect our clients' proprietary ideas and codebases:</p>
        <ul>
          <li>
            <strong>Client IP:</strong> The client retains all rights, titles, and interests in any
            design briefs, proprietary data, or assets provided to us for project execution.
          </li>
          <li>
            <strong>Deliverables Allocation:</strong> Upon full clearance of all outstanding project
            invoices, we transfer and assign all rights, title, and interest in the custom codebases
            and deliverables designed for the client.
          </li>
          <li>
            <strong>Zaynco Frameworks:</strong> We retain ownership of any pre-existing software
            templates, open-source libraries, or proprietary developer tooling (such as LaunchKit)
            utilized to expedite delivery. The client is granted a perpetual, non-exclusive license
            to use these libraries inside their product.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'billing-and-financial-engagements',
    title: 'Billing & Financial Engagements',
    body: (
      <>
        <p>
          Client billing cycles operate on milestone completions, retainer models, or fixed-scope
          cycles as detailed in the SOW. Unless specified otherwise, payment terms are net-15 days
          from invoice presentation. Delayed payments may result in the suspension of development
          pipeline activities, deployment environments, or support tickets.
        </p>
      </>
    ),
  },
  {
    id: 'liability-and-sla',
    title: 'Liability & SLA Boundaries',
    body: (
      <>
        <p>
          We build high-performance, secure platforms to the best of our professional capabilities:
        </p>
        <ul>
          <li>
            We do not warrant that software operations will be entirely error-free or uninterrupted,
            but we guarantee support resolution times under active SLA contracts.
          </li>
          <li>
            To the maximum extent permitted by governing law, our total aggregate liability for any
            claims arising from an engagement is capped at the total amount paid by the client under
            the active project contract.
          </li>
          <li>
            We do not assume liability for downtime or security incidents resulting from third-party
            server hosting grids (such as AWS or Google Cloud).
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'governing-jurisdiction',
    title: 'Governing Jurisdiction',
    body: (
      <>
        <p>
          Any legal actions, dispute resolutions, or contract compliance issues arising from our
          services shall be governed and construed in accordance with international commercial laws,
          with primary litigation handled in the Vilnius, Lithuania commercial courts, or another
          mutually agreed-upon jurisdiction.
        </p>
      </>
    ),
  },
];

export function TermsPage() {
  return (
    <LegalPage
      slug="terms"
      name="Terms of Service"
      title={['Terms of', 'Engagement']}
      subtitle="The operational frameworks, IP terms, and legal agreements governing our engineering contracts."
      description="Terms of service and engagement frameworks for Zaynco Solution custom software engineering contracts."
      sections={TERMS_SECTIONS}
    />
  );
}
