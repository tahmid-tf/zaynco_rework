import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { useLocation } from 'react-router';
import {
  ArrowDown,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Compass,
  GraduationCap,
  Heart,
  Mail,
  MapPin,
  Minus,
  Plus,
  Rocket,
  Send,
  X,
} from 'lucide-react';
import { SEO } from '../_shared';
import { Turnstile } from '../components/Turnstile';
import { useCmsPage } from '../lib/cmsPage';
import { useEntrances } from '../lib/pageMotion';
import { fetchPublicJson } from '../lib/publicData';
import { useLeadSubmit } from '../lib/useLeadSubmit';
import './CareerPage.css';

interface JobRole {
  id: string;
  title: string;
  department: string;
  location: string;
  salary: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  focus_keyword?: string;
}

const PERKS = [
  {
    icon: Compass,
    title: 'Cross-Border Culture',
    desc: 'Collaborate directly across our Dhaka and Vilnius hubs, sharing engineering methods and design insights.',
  },
  {
    icon: Rocket,
    title: 'Modern Tech Stacks',
    desc: 'No legacy code nightmares. We write clean React, Laravel, Node.js, and IoT firmware using modern patterns.',
  },
  {
    icon: GraduationCap,
    title: 'Annual Learning Budget',
    desc: 'We cover books, design/dev courses, and conference tickets to support your professional growth.',
  },
  {
    icon: Heart,
    title: 'Wellness & Retreats',
    desc: 'Enjoy comprehensive medical coverage, healthy office meals, and our annual team building retreats.',
  },
];

// content_json.perks (from the CMS) stores `icon` as a string name; map it back to the component.
const PERK_ICONS: Record<string, typeof Compass> = {
  Compass,
  Rocket,
  GraduationCap,
  Heart,
};

const openApplication =
  'mailto:hello@zaynco.com?subject=Open%20Application%20%E2%80%94%20Zaynco%20Careers';
const fallbackTitle = ['Help Us Build the', 'Future of Software'];

const stagger = (index: number) => ({ '--home-stagger': Math.min(index, 8) }) as CSSProperties;

export function CareerPage() {
  const { hash } = useLocation();
  const [expandedJob, setExpandedJob] = useState<string | null>(null);
  const [applyingJob, setApplyingJob] = useState<JobRole | null>(null);
  const [roles, setRoles] = useState<JobRole[]>();
  const [jobsFailed, setJobsFailed] = useState(false);
  const { page: pageData, heroReady } = useCmsPage<any>('career');
  const [turnstileSiteKey, setTurnstileSiteKey] = useState('');
  const positions = useRef<HTMLElement>(null);
  const entranceRef = useEntrances();

  useEffect(() => {
    let active = true;
    fetchPublicJson<any[]>('/api/jobs')
      .then((data) => {
        if (!active) return;
        if (!Array.isArray(data)) throw new Error('Failed to fetch jobs.');
        setRoles(
          data.map((job) => ({
            id: job.slug || job.id,
            title: job.title,
            department: job.department,
            location: job.location,
            salary: job.salary,
            summary: job.summary,
            responsibilities: Array.isArray(job.responsibilities_json)
              ? job.responsibilities_json
              : [],
            requirements: Array.isArray(job.requirements_json) ? job.requirements_json : [],
            focus_keyword: job.focus_keyword,
          })),
        );
      })
      .catch((error) => {
        if (!active) return;
        console.error(error);
        setJobsFailed(true);
      });

    fetchPublicJson<Record<string, string>>('/api/settings')
      .then((data) => {
        if (active && (data.turnstileEnabled === '1' || data.turnstileEnabled === 'true')) {
          setTurnstileSiteKey(
            data.turnstileSiteKey || import.meta.env.VITE_TURNSTILE_SITE_KEY || '',
          );
        }
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (hash === '#open-positions') positions.current?.scrollIntoView();
  }, [hash]);

  const hero = pageData?.content_json?.hero;
  const title = hero?.title_lines?.filter((line: string) => line.trim());
  const perks: (Omit<(typeof PERKS)[number], 'icon'> & { icon: typeof Compass | string })[] =
    pageData?.content_json?.perks ?? PERKS;
  const careerSchema = {
    '@context': 'https://schema.org',
    '@graph': (roles ?? []).map((role) => ({
      '@type': 'JobPosting',
      title: role.title,
      description: role.summary,
      datePosted: '2026-07-01',
      validThrough: '2026-12-31',
      employmentType: 'FULL_TIME',
      ...(role.focus_keyword ? { keywords: role.focus_keyword } : {}),
      hiringOrganization: {
        '@type': 'Organization',
        name: 'Zaynco Solution',
        sameAs: 'https://zaynco.com',
      },
      jobLocation: {
        '@type': 'Place',
        address: {
          '@type': 'PostalAddress',
          addressLocality: role.location?.includes('Dhaka') ? 'Dhaka' : 'Vilnius',
          addressCountry: role.location?.includes('Dhaka') ? 'BD' : 'LT',
        },
      },
    })),
  };

  return (
    <div className="zayn-career">
      <SEO
        title={pageData?.seo_title || 'Careers & Open Positions'}
        description={
          pageData?.seo_desc ||
          'Join our team at Zaynco Solution. We are hiring senior engineers, UI/UX designers, and growth marketers for our hubs in Dhaka and Vilnius.'
        }
        schema={careerSchema}
        canonicalPath="/career"
        canonicalUrl={pageData?.canonical_url}
        ogTitle={pageData?.og_title}
        ogDescription={pageData?.og_desc}
        ogImage={pageData?.og_image}
        ogImageAlt={pageData?.og_image_alt}
        robots={pageData?.robots}
      />
      <header
        className="home-wrap home-centered-hero career-hero"
        data-hero-ready={heroReady ? '' : undefined}
      >
        <p className="home-kicker">{hero?.label || 'Careers'}</p>
        <h1>
          {(title?.length ? title : fallbackTitle).map((line: string, index: number) => (
            <span key={index}>{line} </span>
          ))}
        </h1>
        <p className="home-centered-hero-copy">
          {hero?.subtitle ||
            'Zaynco is a remote-first, cross-border team of creators. We value transparency, persistence, and continuous learning. Explore our open positions in engineering, design, and marketing.'}
        </p>
        <a
          href="#open-positions"
          className="home-button home-button-outline home-centered-hero-link"
        >
          View open positions <ArrowDown size={16} aria-hidden="true" />
        </a>
      </header>

      <section
        className="career-positions"
        id="open-positions"
        ref={positions}
        aria-labelledby="career-positions-title"
        tabIndex={-1}
      >
        <div className="home-wrap career-positions-wrap">
          <div ref={entranceRef} className="career-positions-heading">
            <h2 id="career-positions-title">Open Positions</h2>
            {!!roles?.length && (
              <p className="career-section-note">Expand a role to see the details and apply.</p>
            )}
          </div>
          {roles?.length ? (
            <div className="career-roles">
              {roles.map((job, index) => {
                const open = expandedJob === job.id;
                const triggerId = 'career-role-' + index;
                const panelId = triggerId + '-details';
                return (
                  <div
                    ref={entranceRef}
                    className="career-role home-rounded"
                    key={job.id}
                    style={stagger(index)}
                  >
                    <h3>
                      <button
                        type="button"
                        className="career-role-trigger"
                        id={triggerId}
                        aria-expanded={open}
                        aria-controls={panelId}
                        onClick={() => setExpandedJob(open ? null : job.id)}
                      >
                        <span className="career-role-label">
                          <span className="career-role-title">{job.title}</span>
                          <span className="career-role-meta">
                            {job.department && (
                              <span>
                                <Briefcase size={15} aria-hidden="true" />
                                {job.department}
                              </span>
                            )}
                            {job.location && (
                              <span>
                                <MapPin size={15} aria-hidden="true" />
                                {job.location}
                              </span>
                            )}
                          </span>
                        </span>
                        <span className="career-role-icon" aria-hidden="true">
                          {open ? <Minus size={18} /> : <Plus size={18} />}
                        </span>
                      </button>
                    </h3>
                    <div
                      className="career-role-details"
                      id={panelId}
                      hidden={!open}
                      aria-labelledby={triggerId}
                      role="region"
                    >
                      {job.summary && (
                        <div>
                          <h4>Role Summary</h4>
                          <p>{job.summary}</p>
                        </div>
                      )}
                      {job.salary && (
                        <div>
                          <h4>Compensation</h4>
                          <p>{job.salary}</p>
                        </div>
                      )}
                      <div className="career-role-lists">
                        {(
                          [
                            ['Responsibilities', job.responsibilities],
                            ['Requirements', job.requirements],
                          ] as const
                        ).map(
                          ([label, items]) =>
                            items.length > 0 && (
                              <div key={label}>
                                <h4>{label}</h4>
                                <ul>
                                  {items.map((item, itemIndex) => (
                                    <li key={itemIndex} style={stagger(itemIndex)}>
                                      {item}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ),
                        )}
                      </div>
                      <button
                        type="button"
                        className="home-button home-button-accent"
                        onClick={() => setApplyingJob(job)}
                      >
                        Apply for Role{' '}
                        <ArrowRight size={17} className="home-action-arrow" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : roles === undefined && !jobsFailed ? (
            <>
              <p className="sr-only" role="status">
                Loading open positions…
              </p>
              <div className="career-roles" aria-hidden="true">
                {Array.from({ length: 3 }, (_, index) => (
                  <div key={index} className="career-role career-role-skeleton home-rounded">
                    <span />
                    <span />
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div ref={entranceRef} className="career-empty home-rounded">
              <span className="home-icon-tile">
                <Briefcase size={22} aria-hidden="true" />
              </span>
              <div>
                {jobsFailed ? (
                  <h3>Open positions are temporarily unavailable</h3>
                ) : (
                  <>
                    <h3>No current openings</h3>
                    <p>You can still send an open application to our team.</p>
                  </>
                )}
              </div>
              <a href={openApplication} className="home-button home-button-accent">
                <Mail size={17} aria-hidden="true" /> Send Open Application
              </a>
            </div>
          )}
        </div>
      </section>

      <section className="career-culture home-wrap" aria-labelledby="career-culture-title">
        <div ref={entranceRef} className="career-culture-heading">
          <p className="home-kicker">Why Zaynco</p>
          <h2 id="career-culture-title">Perks &amp; Culture</h2>
        </div>
        <ul className="career-perks" role="list">
          {perks.map((perk, index) => {
            const Icon =
              typeof perk.icon === 'string' ? PERK_ICONS[perk.icon] || Compass : perk.icon;
            return (
              <li ref={entranceRef} className="home-rounded" key={index}>
                <span className="home-icon-tile">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <h3>{perk.title}</h3>
                <p>{perk.desc}</p>
              </li>
            );
          })}
        </ul>
      </section>

      {applyingJob && (
        <ApplicationDialog
          job={applyingJob}
          siteKey={turnstileSiteKey}
          onDismiss={() => setApplyingJob(null)}
        />
      )}
    </div>
  );
}

const applicationFields = [
  {
    name: 'name',
    label: 'Full Name *',
    type: 'text',
    autoComplete: 'name',
    required: true,
    placeholder: 'John Doe',
  },
  {
    name: 'email',
    label: 'Email Address *',
    type: 'email',
    autoComplete: 'email',
    required: true,
    placeholder: 'john@example.com',
  },
  {
    name: 'resume',
    label: 'Link to Resume (URL) *',
    type: 'url',
    required: true,
    placeholder: 'https://drive.google.com/...',
  },
  {
    name: 'linkedin',
    label: 'LinkedIn Profile (URL)',
    type: 'url',
    placeholder: 'https://linkedin.com/in/...',
  },
  {
    name: 'github',
    label: 'GitHub / GitLab (URL)',
    type: 'url',
    placeholder: 'https://github.com/...',
  },
];

function ApplicationDialog({
  job,
  siteKey,
  onDismiss,
}: {
  job: JobRole;
  siteKey: string;
  onDismiss: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const confirmation = useRef<HTMLHeadingElement>(null);
  const { state, errors, submit } = useLeadSubmit();
  const [token, setToken] = useState('');
  const [challenge, setChallenge] = useState(0);
  const [applicant, setApplicant] = useState({ name: '', email: '' });
  const submitting = state === 'submitting';

  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);

  useEffect(() => {
    if (state === 'success') confirmation.current?.focus();
  }, [state]);

  async function handleApply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || (siteKey && !token)) return;
    const values = new FormData(event.currentTarget);
    const read = (key: string) => String(values.get(key) ?? '');
    const name = read('name');
    const email = read('email');
    setApplicant({ name, email });
    await submit({
      source: 'career',
      name,
      email,
      message: `Role: ${job.title}\nResume: ${read('resume')}\nLinkedIn: ${read('linkedin')}\nGitHub: ${read('github')}\nNote: ${read('note')}`,
      service: job.title,
      consent: true,
      token,
      website: read('website'),
    });
    if (siteKey) {
      setToken('');
      setChallenge((previous) => previous + 1);
    }
  }

  return (
    <dialog
      ref={dialog}
      className="career-dialog home-rounded"
      aria-labelledby="career-application-title"
      onClose={onDismiss}
      onCancel={(event) => {
        if (submitting) event.preventDefault();
      }}
      onClick={(event) => {
        if (!submitting && event.target === event.currentTarget) dialog.current?.close();
      }}
    >
      <div className="career-dialog-shell">
        <div className="career-dialog-header">
          <div>
            <p className="home-kicker">Job Application</p>
            <h2 id="career-application-title">{job.title}</h2>
          </div>
          <button
            type="button"
            className="career-role-icon"
            aria-label="Close application"
            disabled={submitting}
            onClick={() => dialog.current?.close()}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {state === 'success' ? (
          <div className="career-confirmation">
            <CheckCircle2 size={34} aria-hidden="true" />
            <h3 ref={confirmation} tabIndex={-1}>
              Application Received!
            </h3>
            <p>
              Thank you for applying, <strong>{applicant.name}</strong>. We've logged your interest
              in the <strong>{job.title}</strong> role. Md. Khalid Hossain (Head of Business) will
              review your resume and reach back via <strong>{applicant.email}</strong> within 3
              business days.
            </p>
            <button
              type="button"
              className="home-button home-button-outline"
              onClick={() => dialog.current?.close()}
            >
              Close Portal
            </button>
          </div>
        ) : (
          <form className="career-form" onSubmit={(event) => void handleApply(event)}>
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              className="home-honeypot"
              aria-hidden="true"
            />
            <div className="career-form-fields">
              {applicationFields.map(({ label, ...field }) => (
                <label key={field.name}>
                  {label}
                  <input {...field} />
                </label>
              ))}
            </div>
            <label>
              Cover Note (Optional)
              <textarea
                name="note"
                rows={4}
                placeholder="Introduce yourself briefly and explain why you're a good fit..."
              />
            </label>
            {siteKey && (
              <Turnstile
                key={challenge}
                siteKey={siteKey}
                onToken={setToken}
                theme="light"
                size="compact"
              />
            )}
            {errors && (
              <div className="home-form-error" role="alert">
                {Object.entries(errors).map(([key, error]) => (
                  <p key={key}>{error}</p>
                ))}
              </div>
            )}
            <button
              type="submit"
              className="home-button home-button-accent"
              disabled={submitting || (!!siteKey && !token)}
            >
              {submitting ? 'Submitting Application...' : 'Submit Application'}{' '}
              <Send size={16} aria-hidden="true" />
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
