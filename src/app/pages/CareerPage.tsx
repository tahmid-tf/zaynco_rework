import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Briefcase,
  MapPin,
  DollarSign,
  Plus,
  Minus,
  Send,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Heart,
  Rocket,
  Compass,
  X,
} from 'lucide-react';
import { PageHero, SectionLabel, TiltCard, SEO } from '../_shared';
import { Turnstile } from '../components/Turnstile';
import { useLeadSubmit } from '../lib/useLeadSubmit';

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

const JOB_ROLES: JobRole[] = [
  {
    id: 'fs-engineer',
    title: 'Senior Full-Stack Engineer',
    department: 'Engineering',
    location: 'Dhaka Hub (Banani, Hybrid)',
    salary: 'BDT 150k - 250k / month',
    summary:
      'Lead product development cycles across React front ends and Laravel back ends. You will architect database schemas, design modular code libraries, and maintain server deployments.',
    responsibilities: [
      'Develop performant React interfaces using CSS-in-JS and tailwind-merge utilities.',
      "Build secure, modular REST and GraphQL APIs using Laravel's core structures.",
      'Optimize SQL database structures, utilizing indexing and caching with Redis.',
      'Mentor junior team members and conduct strict peer code reviews.',
    ],
    requirements: [
      '4+ years of professional full-stack development experience.',
      'Extensive knowledge of React (Hooks, state routers) and Laravel (Eloquent, Queues, Testing).',
      'Familiarity with cloud infrastructures (AWS EC2/S3, Docker containers, CI/CD pipelines).',
      'Strong English communication skills for cross-border collaboration.',
    ],
  },
  {
    id: 'uiux-designer',
    title: 'UI/UX Designer',
    department: 'Design',
    location: 'Vilnius Hub (Gedimino pr. / Remote)',
    salary: 'EUR 3,000 - 4,500 / month',
    summary:
      'Own design directions for our client platforms and SaaS products. You will turn wireframe flows into premium, high-interaction designs utilizing standardized tokens.',
    responsibilities: [
      'Design user flows, wireframes, and high-fidelity mockups in Figma.',
      'Create and maintain component libraries and design tokens in Figma.',
      'Conduct user research interviews and usability tests using tools like Maze and Hotjar.',
      'Collaborate directly with developers to ensure pixel-perfect layout execution.',
    ],
    requirements: [
      '3+ years of experience in product design (UI/UX).',
      'Stunning portfolio showing digital products with clean layouts, typography, and micro-interactions.',
      'Familiarity with visual design principles, color theory, and accessibility compliance (WCAG 2.1).',
      'Ability to prototype interactions in Figma, Principle, or ProtoPie.',
    ],
  },
  {
    id: 'marketing-lead',
    title: 'Growth Marketing Lead',
    department: 'Marketing',
    location: 'Vilnius Hub / Remote',
    salary: 'EUR 2,500 - 4,000 / month',
    summary:
      'Drive conversion growth, SEM keyword ranking campaigns, and technical SEO operations for our corporate agency and e-commerce clients.',
    responsibilities: [
      'Manage Google Ads and Meta Ads campaigns, optimizing daily ROAS metrics.',
      'Perform technical SEO audits, configuring indexing structures and metadata configurations.',
      'Structure automated email marketing sequences and inbound marketing flows.',
      'Provide transparent weekly analytics dashboard reports using GA4 and Looker Studio.',
    ],
    requirements: [
      '3+ years of performance marketing and SEO experience.',
      'Hands-on mastery of Semrush, Google Ads Manager, GA4, and email automation tools (HubSpot/Mailchimp).',
      'Analytical mindset focused on Conversion Rate Optimization (CRO).',
      'Creative copywriter capable of shaping brand voices that capture attention.',
    ],
  },
];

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

export function CareerPage() {
  const [expandedJob, setExpandedJob] = useState<string | null>(null);
  const [applyingJob, setApplyingJob] = useState<JobRole | null>(null);
  const { state, submit } = useLeadSubmit();
  const [token, setToken] = useState('');
  const [turnstileSiteKey, setTurnstileSiteKey] = useState('');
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
  const [dbJobs, setDbJobs] = useState<JobRole[]>([]);
  const [jobsLoaded, setJobsLoaded] = useState(false);
  const [pageData, setPageData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/pages/career')
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data.content_json === 'string') {
          try {
            data.content_json = JSON.parse(data.content_json);
          } catch {}
        }
        setPageData(data);
      })
      .catch((err) => console.error('Failed to fetch career page data:', err));
  }, []);

  const [applicantData, setApplicantData] = useState({
    name: '',
    email: '',
    resume: '',
    linkedin: '',
    github: '',
    note: '',
  });

  useEffect(() => {
    fetch('/api/jobs')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setDbJobs(
            data.map((j: any) => ({
              id: j.slug || j.id,
              title: j.title,
              department: j.department,
              location: j.location,
              salary: j.salary,
              summary: j.summary,
              responsibilities: Array.isArray(j.responsibilities_json)
                ? j.responsibilities_json
                : [],
              requirements: Array.isArray(j.requirements_json) ? j.requirements_json : [],
              focus_keyword: j.focus_keyword,
            })),
          );
        }
        setJobsLoaded(true);
      })
      .catch((err) => {
        console.error('Failed to fetch jobs:', err);
        setJobsLoaded(true);
      });
  }, []);

  const roles = jobsLoaded ? dbJobs : JOB_ROLES;

  const toggleJob = (id: string) => {
    setExpandedJob((prev) => (prev === id ? null : id));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setApplicantData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantData.name || !applicantData.email || !applicantData.resume) {
      alert('Please fill in all required fields.');
      return;
    }
    submit({
      source: 'career',
      name: applicantData.name,
      email: applicantData.email,
      message: `Role: ${applyingJob?.title}\nResume: ${applicantData.resume}\nLinkedIn: ${applicantData.linkedin}\nGitHub: ${applicantData.github}\nNote: ${applicantData.note}`,
      service: applyingJob?.title || 'Unknown Role',
      consent: true,
      token,
      website: '', // honeypot
    });
  };

  const careerSchema = {
    '@context': 'https://schema.org',
    '@graph': roles.map((role) => ({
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
          addressLocality: role.location.includes('Dhaka') ? 'Dhaka' : 'Vilnius',
          addressCountry: role.location.includes('Dhaka') ? 'BD' : 'LT',
        },
      },
    })),
  };

  return (
    <>
      <SEO
        title={pageData?.seo_title || 'Careers & Open Positions'}
        description={
          pageData?.seo_desc ||
          'Join our team at Zaynco Solution. We are hiring senior engineers, UI/UX designers, and growth marketers for our hubs in Dhaka and Vilnius.'
        }
        schema={careerSchema}
        canonicalUrl={pageData?.canonical_url}
        ogTitle={pageData?.og_title}
        ogDescription={pageData?.og_desc}
        ogImage={pageData?.og_image}
        ogImageAlt={pageData?.og_image_alt}
        robots={pageData?.robots}
      />
      <PageHero
        label={pageData?.content_json?.hero?.label || 'Careers'}
        accent={pageData?.content_json?.hero?.accent || '#A855F7'}
        title={
          <>
            {pageData?.content_json?.hero?.title_lines?.[0] || 'Help Us Build the'} <br />
            <span
              style={{
                background: 'linear-gradient(135deg,#2776ea,#A855F7)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              {pageData?.content_json?.hero?.title_lines?.[1] || 'Future of Software'}
            </span>
          </>
        }
        subtitle={
          pageData?.content_json?.hero?.subtitle ||
          'Zaynco is a remote-first, cross-border team of creators. We value transparency, persistence, and continuous learning. Explore our open positions in engineering, design, and marketing.'
        }
      />

      {/* ═══ PERKS SECTION */}
      <section
        className="py-20 relative overflow-hidden"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="mb-16 text-center max-w-xl mx-auto">
            <SectionLabel>Why Zaynco</SectionLabel>
            <h2 className="font-display text-3xl font-bold text-[var(--foreground)]">
              Perks & Culture
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {(pageData?.content_json?.perks || PERKS).map((perk: any, i: number) => {
              const Icon =
                typeof perk.icon === 'string' ? PERK_ICONS[perk.icon] || Compass : perk.icon;
              return (
                <TiltCard
                  key={perk.title}
                  className="rounded-2xl p-6 relative overflow-hidden transition-all duration-300"
                  style={{
                    background: 'var(--card)',
                    border: '1px solid var(--border)',
                    backdropFilter: 'blur(14px)',
                  }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center mb-5"
                    style={{
                      background: 'var(--border)',
                      border: '1px solid rgba(39,118,234,0.3)',
                      color: '#2776ea',
                    }}
                  >
                    <Icon size={18} />
                  </div>
                  <h3 className="font-display text-base font-bold text-[var(--foreground)] mb-2">
                    {perk.title}
                  </h3>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: 'var(--muted-foreground)', lineHeight: '1.7' }}
                  >
                    {perk.desc}
                  </p>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ ROLES LIST SECTION */}
      <section className="py-24 md:py-32 max-w-4xl mx-auto px-5">
        <div className="mb-16 text-center">
          <SectionLabel>Available Roles</SectionLabel>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-4">
            Open Positions
          </h2>
          <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
            {roles.length > 0
              ? 'Click on a role to review the scope, stack details, and application instructions.'
              : 'There are currently no open positions available.'}
          </p>
        </div>

        <div className="space-y-4">
          {roles.length === 0 ? (
            <div
              className="rounded-3xl p-10 md:p-14 text-center flex flex-col items-center justify-center border transition-all"
              style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
            >
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 bg-primary/10 border border-primary/20 text-primary">
                <Briefcase size={26} />
              </div>
              <h3 className="font-display text-xl md:text-2xl font-bold text-[var(--foreground)] mb-2">
                No Job Available
              </h3>
              <p className="text-sm max-w-md mx-auto mb-6" style={{ color: 'var(--muted-foreground)' }}>
                There are currently no active job openings available at this moment. You can still send your spontaneous application to our team.
              </p>
              <a
                href="mailto:hello@zaynco.com?subject=Open Application — Zaynco Careers"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-display text-sm font-semibold text-white transition-all hover:gap-3"
                style={{
                  background: 'linear-gradient(135deg, #2776ea 0%, #00317a 100%)',
                  boxShadow: '0 4px 20px rgba(39, 118, 234, 0.3)',
                }}
              >
                <Send size={15} /> Send Open Application
              </a>
            </div>
          ) : (
            roles.map((job) => {
            const isExpanded = expandedJob === job.id;
            return (
              <div
                key={job.id}
                className="rounded-2xl overflow-hidden transition-all duration-300"
                style={{
                  background: 'var(--card)',
                  border: `1px solid ${isExpanded ? 'var(--primary)' : 'var(--border)'}`,
                }}
              >
                {/* Accordion Trigger */}
                <div
                  role="button"
                  tabIndex={0}
                  aria-expanded={isExpanded}
                  onClick={() => toggleJob(job.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleJob(job.id);
                    }
                  }}
                  className="p-6 flex items-center justify-between cursor-pointer select-none"
                >
                  <div>
                    <h3 className="font-display text-lg font-bold text-[var(--foreground)] group-hover:text-primary transition-colors">
                      {job.title}
                    </h3>
                    <div
                      className="flex flex-wrap gap-4 mt-2 text-[0.62rem] font-mono-z uppercase tracking-widest"
                      style={{ color: 'var(--muted-foreground)' }}
                    >
                      <span className="flex items-center gap-1">
                        <Briefcase size={11} /> {job.department}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={11} /> {job.location}
                      </span>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-muted border border-border flex items-center justify-center text-[var(--muted-foreground)]">
                    {isExpanded ? <Minus size={14} /> : <Plus size={14} />}
                  </div>
                </div>

                {/* Collapsing Content */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div
                        className="p-6 border-t border-border space-y-6 text-xs md:text-sm"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        <div>
                          <span className="flex items-center gap-1.5 font-bold text-[var(--foreground)] mb-2">
                            <DollarSign size={13} style={{ color: '#2776ea' }} /> Compensation
                          </span>
                          <p className="font-mono-z text-xs text-primary">{job.salary}</p>
                        </div>

                        <div>
                          <h4 className="font-bold text-[var(--foreground)] mb-2">Role Summary</h4>
                          <p className="leading-relaxed">{job.summary}</p>
                        </div>

                        <div>
                          <h4 className="font-bold text-[var(--foreground)] mb-2">
                            Responsibilities
                          </h4>
                          <ul className="space-y-2">
                            {job.responsibilities.map((r, idx) => (
                              <li key={idx} className="flex gap-2.5 items-start">
                                <div className="w-1.5 h-1.5 rounded-full bg-[#2776ea] mt-1.5 flex-shrink-0" />
                                <span>{r}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-bold text-[var(--foreground)] mb-2">Requirements</h4>
                          <ul className="space-y-2">
                            {job.requirements.map((req, idx) => (
                              <li key={idx} className="flex gap-2.5 items-start">
                                <div className="w-1.5 h-1.5 rounded-full bg-[#2776ea] mt-1.5 flex-shrink-0" />
                                <span>{req}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="pt-4 border-t border-border">
                          <button
                            onClick={() => setApplyingJob(job)}
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-display font-bold text-xs"
                            style={{
                              background: 'linear-gradient(135deg,#2776ea,#00317a)',
                              color: '#fff',
                            }}
                          >
                            Apply for Role <ChevronRight size={13} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
        </div>
      </section>

      {/* ═══ APPLY MODAL OVERLAY */}
      <AnimatePresence>
        {applyingJob && (
          <motion.div key="apply-modal-wrapper" className="fixed inset-0 z-50 pointer-events-none">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                if (state !== 'submitting') {
                  setApplyingJob(null);
                  setToken('');
                }
              }}
              className="fixed inset-0 bg-[#000] cursor-pointer pointer-events-auto"
            />

            {/* Form Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-6 md:inset-x-20 md:inset-y-12 lg:inset-x-1/4 lg:inset-y-16 bg-card rounded-3xl overflow-hidden flex flex-col pointer-events-auto"
              style={{
                border: '1px solid rgba(39,118,234,0.25)',
                boxShadow: '0 24px 64px rgba(0,0,0,0.8)',
              }}
            >
              {/* Header */}
              <div
                className="p-5 flex items-center justify-between border-b"
                style={{ borderColor: 'var(--border)', background: 'var(--muted)' }}
              >
                <div>
                  <span
                    className="font-mono-z text-[0.58rem] uppercase tracking-[0.2em]"
                    style={{ color: 'var(--muted-foreground)' }}
                  >
                    Job Application
                  </span>
                  <h3 className="font-display font-bold text-sm text-[var(--foreground)]">
                    {applyingJob.title}
                  </h3>
                </div>
                <button
                  disabled={state === 'submitting'}
                  onClick={() => {
                    setApplyingJob(null);
                    setToken('');
                  }}
                  className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-muted border border-border text-[var(--foreground)]"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Body */}
              <div className="overflow-y-auto flex-1 p-6 md:p-10">
                {state !== 'success' ? (
                  <form onSubmit={handleApply} className="space-y-6">
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      className="absolute -left-[9999px] w-px h-px overflow-hidden"
                      aria-hidden="true"
                    />
                    <div>
                      <label
                        htmlFor="name"
                        className="block font-mono-z text-[0.62rem] uppercase tracking-[0.2em] mb-2"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        Full Name *
                      </label>
                      <input
                        id="name"
                        type="text"
                        name="name"
                        required
                        aria-required="true"
                        value={applicantData.name}
                        onChange={handleInputChange}
                        className="w-full bg-white/40 dark:bg-card/60 border border-[#10B981]/20 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#2776ea] transition-colors"
                        style={{ border: '1px solid var(--border)', color: 'var(--foreground)' }}
                        placeholder="John Doe"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="block font-mono-z text-[0.62rem] uppercase tracking-[0.2em] mb-2"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        Email Address *
                      </label>
                      <input
                        id="email"
                        type="email"
                        name="email"
                        required
                        aria-required="true"
                        value={applicantData.email}
                        onChange={handleInputChange}
                        className="w-full bg-white/40 dark:bg-card/60 border border-[#10B981]/20 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#2776ea] transition-colors"
                        style={{ border: '1px solid var(--border)', color: 'var(--foreground)' }}
                        placeholder="john@example.com"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="resume"
                        className="block font-mono-z text-[0.62rem] uppercase tracking-[0.2em] mb-2"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        Link to Resume (URL) *
                      </label>
                      <input
                        id="resume"
                        type="url"
                        name="resume"
                        required
                        aria-required="true"
                        value={applicantData.resume}
                        onChange={handleInputChange}
                        className="w-full bg-white/40 dark:bg-card/60 border border-[#10B981]/20 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#2776ea] transition-colors"
                        style={{ border: '1px solid var(--border)', color: 'var(--foreground)' }}
                        placeholder="https://drive.google.com/..."
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label
                          htmlFor="linkedin"
                          className="block font-mono-z text-[0.62rem] uppercase tracking-[0.2em] mb-2"
                          style={{ color: 'var(--muted-foreground)' }}
                        >
                          LinkedIn Profile (URL)
                        </label>
                        <input
                          id="linkedin"
                          type="url"
                          name="linkedin"
                          value={applicantData.linkedin}
                          onChange={handleInputChange}
                          className="w-full bg-white/40 dark:bg-card/60 border border-[#10B981]/20 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#2776ea] transition-colors"
                          style={{ border: '1px solid var(--border)', color: 'var(--foreground)' }}
                          placeholder="https://linkedin.com/in/..."
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="github"
                          className="block font-mono-z text-[0.62rem] uppercase tracking-[0.2em] mb-2"
                          style={{ color: 'var(--muted-foreground)' }}
                        >
                          GitHub / GitLab (URL)
                        </label>
                        <input
                          id="github"
                          type="url"
                          name="github"
                          value={applicantData.github}
                          onChange={handleInputChange}
                          className="w-full bg-white/40 dark:bg-card/60 border border-[#10B981]/20 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#2776ea] transition-colors"
                          style={{ border: '1px solid var(--border)', color: 'var(--foreground)' }}
                          placeholder="https://github.com/..."
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="note"
                        className="block font-mono-z text-[0.62rem] uppercase tracking-[0.2em] mb-2"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        Cover Note (Optional)
                      </label>
                      <textarea
                        id="note"
                        name="note"
                        rows={4}
                        value={applicantData.note}
                        onChange={handleInputChange}
                        className="w-full bg-white/40 dark:bg-card/60 border border-[#10B981]/20 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#2776ea] transition-colors resize-none"
                        style={{
                          border: '1px solid var(--border)',
                          color: 'var(--foreground)',
                          lineHeight: '1.6',
                        }}
                        placeholder="Introduce yourself briefly and explain why you're a good fit..."
                      />
                    </div>

                    {turnstileSiteKey && (
                      <Turnstile siteKey={turnstileSiteKey} onToken={setToken} />
                    )}
                    <button
                      type="submit"
                      disabled={state === 'submitting' || (turnstileSiteKey !== '' && !token)}
                      className="w-full inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full font-display font-bold text-sm transition-all duration-300 hover:gap-3.5"
                      style={{
                        background: 'linear-gradient(135deg,#2776ea,#00317a)',
                        color: '#fff',
                        boxShadow: '0 10px 40px rgba(39,118,234,0.4)',
                        cursor: state === 'submitting' ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {state === 'submitting' ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Submitting Application...
                        </>
                      ) : (
                        <>
                          Submit Application <Send size={13} />
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <div className="flex flex-col items-center justify-center min-h-[300px] text-center space-y-6">
                    <div className="w-14 h-14 rounded-full bg-[#10B981]/10 border border-[#10B981]/40 flex items-center justify-center text-[#10B981]">
                      <CheckCircle2 size={28} className="animate-bounce" />
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[var(--foreground)]">
                      Application Received!
                    </h3>
                    <p
                      className="text-xs leading-relaxed max-w-sm"
                      style={{ color: 'var(--muted-foreground)' }}
                    >
                      Thank you for applying,{' '}
                      <span className="font-bold text-[var(--foreground)]">
                        {applicantData.name}
                      </span>
                      . We've logged your interest in the{' '}
                      <span className="font-bold text-[#2776ea]">{applyingJob.title}</span> role.
                      Md. Khalid Hossain (Head of Business) will review your resume and reach back
                      via <span className="text-[#2776ea] font-mono-z">{applicantData.email}</span>{' '}
                      within 3 business days.
                    </p>
                    <button
                      onClick={() => {
                        window.location.reload();
                      }}
                      className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full font-mono-z text-[0.62rem] uppercase tracking-widest border border-border hover:bg-muted transition-colors"
                      style={{ color: 'var(--muted-foreground)' }}
                    >
                      Close Portal
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
