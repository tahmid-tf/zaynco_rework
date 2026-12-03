import { LegalPage, type LegalSection } from '../components/LegalPage';

// Keep the policy currently published on the public page until the separate CMS copy is reviewed.
const POLICY_SECTIONS: LegalSection[] = [
  {
    id: 'operational-scope',
    title: 'Operational Scope',
    body: (
      <>
        <p>
          Zaynco Solution ("we," "our," or "us") operates as a global distributed software
          engineering agency. We are committed to maintaining the confidentiality, integrity, and
          security of all client data, project briefs, and codebase integrations. This Privacy
          Policy details how we collect, process, and safeguard information across our public site,
          project management instances, and custom SaaS setups.
        </p>
      </>
    ),
  },
  {
    id: 'information-collection',
    title: 'Information Collection',
    body: (
      <>
        <p>
          We collect information directly provided during consultations, onboarding briefs, or
          request submissions:
        </p>
        <ul>
          <li>
            <strong>Identity & Coordinates:</strong> Name, professional email, company name, and
            contact details.
          </li>
          <li>
            <strong>Project Brief Parameters:</strong> Target budget range, system timelines,
            dependency frameworks, and UI vibes submitted through our Onboarding briefing wizard.
          </li>
          <li>
            <strong>Analytics Data:</strong> Anonymized browsing metadata, session metrics, and
            client browser configurations tracked via privacy-focused analytics systems to improve
            platform performance.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'use-of-system-data',
    title: 'Use of System Data',
    body: (
      <>
        <p>
          All gathered briefs and telemetry are used strictly to scope, deploy, and support client
          systems:
        </p>
        <ul>
          <li>
            Providing customized software development proposals, project scoping architectures, and
            contract agreements.
          </li>
          <li>
            Optimizing client code bases and resolving server orchestration tasks under secure NDA
            frameworks.
          </li>
          <li>
            Improving website user experience, navigation flows, and response speeds in accordance
            with Core Web Vitals targets.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'third-party-integrations',
    title: 'Third-Party Integrations',
    body: (
      <>
        <p>
          We do not sell, rent, or trade client information. Operational data may be securely
          processed through industry-standard infrastructure components (such as AWS, Google Cloud,
          Vercel, and GitHub) solely to compile, version, and test custom systems. All integrations
          are restricted under corporate access-control grids.
        </p>
      </>
    ),
  },
  {
    id: 'security-protocols',
    title: 'Security Protocols',
    body: (
      <>
        <p>
          We deploy robust physical, managerial, and technological barriers to protect database
          repositories and repositories:
        </p>
        <ul>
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
      </>
    ),
  },
  {
    id: 'contact-and-compliance',
    title: 'Contact and Compliance Coordinates',
    body: (
      <>
        <p>
          For questions regarding data processing, GDPR compliance, or data deletion requests, you
          can contact our distributed operations team at:
        </p>
        <p>
          Email: <a href="mailto:hello@zaynco.com">hello@zaynco.com</a>
        </p>
      </>
    ),
  },
];

export function PrivacyPage() {
  return (
    <LegalPage
      slug="privacy"
      name="Privacy Policy"
      title={['Privacy & Data', 'Frameworks']}
      subtitle="How we manage, protect, and respect your operational data, system metrics, and company briefs."
      description="Privacy policy and data compliance frameworks for Zaynco Solution operations."
      sections={POLICY_SECTIONS}
    />
  );
}
