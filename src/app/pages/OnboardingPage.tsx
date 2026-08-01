import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router';
import {
  ArrowRight,
  ArrowLeft,
  Send,
  CheckCircle2,
  Copy,
  Smartphone,
  Cpu,
  Sparkles,
  Palette,
  Calendar,
  User,
  Building,
  Mail,
  FileText,
  Shield,
  Globe2,
  TrendingUp,
  Layers,
  Zap,
  Users,
  Building2,
  UploadCloud,
  X,
  FileCode,
  DollarSign,
  HelpCircle,
} from 'lucide-react';
import { PageHero, SectionLabel, TiltCard, SERVICES, SEO } from '../_shared';
import { Turnstile } from '../components/Turnstile';
import { useLeadSubmit } from '../lib/useLeadSubmit';

// ── Types ────────────────────────────────────────────────────────────────────

interface UploadedFile {
  name: string;
  size: string;
  url: string;
  mimeType?: string;
}

interface OnboardingState {
  projectType: string;
  problemOption: string;

  // Case A: New web
  webBranding: string;
  webCopywriting: string;
  webPhotography: string;
  webMultilingual: string;

  // Case B: Web redesign/slow
  webUrl: string;
  webDislike: string;
  webWorking: string;
  webCompetitors: string;

  // Case C: IoT Energy
  iotFacilityType: string;
  iotElectricityCost: string;
  iotSmartMeters: string;

  // Case D: DPP Export
  dppCategory: string;
  dppLabeling: string;
  dppGs1Prefix: string;
  dppDeadline: string;

  // Step 4: Business
  companyName: string;
  industry: string;
  companySize: string;
  businessWebsite: string;
  country: string;

  // Step 5: Goals
  goals: string[];

  // Step 6: Scope
  progressLevel: string;
  existingAssets: string[];

  // Step 7: Budget & Timeline
  budget: string;
  timeline: string;

  // Step 8: Files
  files: UploadedFile[];

  // Step 9: Final & Contact
  primaryProblem: string;
  name: string;
  email: string;
}

const INITIAL_STATE: OnboardingState = {
  projectType: '',
  problemOption: '',

  webBranding: '',
  webCopywriting: '',
  webPhotography: '',
  webMultilingual: '',

  webUrl: '',
  webDislike: '',
  webWorking: '',
  webCompetitors: '',

  iotFacilityType: '',
  iotElectricityCost: '',
  iotSmartMeters: '',

  dppCategory: '',
  dppLabeling: '',
  dppGs1Prefix: '',
  dppDeadline: '',

  companyName: '',
  industry: '',
  companySize: '',
  businessWebsite: '',
  country: '',

  goals: [],

  progressLevel: '',
  existingAssets: [],

  budget: '',
  timeline: '',

  files: [],

  primaryProblem: '',
  name: '',
  email: '',
};

// ── Service Verticals ────────────────────────────────────────────────────────

const PROJECT_TYPES = [
  {
    id: 'web-development',
    title: 'Web Development',
    desc: 'Corporate sites, CMS platforms, Laravel & WordPress, B2B/B2C eCommerce.',
    icon: Globe2,
    color: '#8B5CF6',
  },
  {
    id: 'mobile-apps',
    title: 'Mobile Apps',
    desc: 'Native iOS & Android apps, React Native and Flutter cross-platform builds.',
    icon: Smartphone,
    color: '#00E8FF',
  },
  {
    id: 'digital-marketing',
    title: 'Digital Marketing',
    desc: 'Technical SEO, search engine optimization, Google Ads, content marketing.',
    icon: TrendingUp,
    color: '#10B981',
  },
  {
    id: 'ux-design',
    title: 'UX Design',
    desc: 'User research, Figma wireframing, interactive prototypes, usability testing.',
    icon: Palette,
    color: '#F43F5E',
  },
  {
    id: 'iot-solutions',
    title: 'IoT Solutions',
    desc: 'Smart agricultural sensors, industrial automation, and Building Management Systems.',
    icon: Cpu,
    color: '#F97316',
  },
  {
    id: 'branding',
    title: 'Branding',
    desc: 'Logo design, full visual identity, brand voice, and packaging systems.',
    icon: Layers,
    color: '#A855F7',
  },
  {
    id: 'dpp',
    title: 'Digital Product Passport (DPP)',
    desc: 'ESPR regulatory compliance, GS1 QR codes, material traceability databases.',
    icon: Zap,
    color: '#0D9488',
  },
  {
    id: 'offshore-staff-augmentation',
    title: 'Offshore Staff Augmentation',
    desc: 'Scale your team with vetted senior offshore software developers, QA, and DevOps engineers.',
    icon: Users,
    color: '#EC4899',
  },
];

// ── Step 2 Questions ─────────────────────────────────────────────────────────

const PROBLEM_QUESTIONS: Record<string, { title: string; subtitle: string; options: string[] }> = {
  'web-development': {
    title: 'What best describes your situation?',
    subtitle: 'Identify the primary need or challenge driving this project.',
    options: [
      'I need a brand new website',
      'I already have a website but want to redesign it',
      'My website is outdated',
      'My website is slow',
      'I need an online store',
      'I need a customer portal',
      "I'm not sure yet",
    ],
  },
  'mobile-apps': {
    title: 'What best describes your situation?',
    subtitle: 'Help us understand your mobile app product model.',
    options: [
      'New mobile app',
      'Existing app redesign',
      'Convert website into app',
      'Internal company app',
      'Customer app',
      'Not sure',
    ],
  },
  'digital-marketing': {
    title: 'What best describes your situation?',
    subtitle: 'Select the growth or traffic challenge you want to focus on.',
    options: [
      'Need more leads',
      'Better Google ranking',
      'Google Ads',
      'Social media marketing',
      'Email marketing',
      'Complete marketing strategy',
    ],
  },
  branding: {
    title: 'What best describes your situation?',
    subtitle: 'Select the primary brand identity deliverable you need.',
    options: [
      'New logo',
      'Full brand identity',
      'Company rebranding',
      'Packaging design',
      'Brand guidelines',
    ],
  },
  'iot-solutions': {
    title: 'What would you like to improve?',
    subtitle: 'Select the primary operational metric or target for smart devices.',
    options: [
      'Reduce energy consumption',
      'Monitor machines remotely',
      'Automate production',
      'Monitor temperature',
      'Water management',
      'Agriculture',
      'Building automation',
      'Factory dashboard',
      "I'm not sure",
    ],
  },
  dpp: {
    title: 'What are you trying to achieve?',
    subtitle: 'Identify the compliance mandate or business goal.',
    options: [
      'Export products to Europe',
      'Comply with ESPR',
      'Track products',
      'QR codes',
      'Improve traceability',
      'Sustainability reporting',
      'I need guidance',
    ],
  },
  'ux-design': {
    title: 'What best describes your situation?',
    subtitle: 'Select the main design requirement.',
    options: [
      'New product design',
      'Redesign existing product',
      'Design audit / UX review',
      'Interactive prototype',
      'Scalable design system',
      "I'm not sure",
    ],
  },
  'offshore-staff-augmentation': {
    title: 'What best describes your situation?',
    subtitle: 'What capacity gap are you looking to fill?',
    options: [
      'Scale my development team',
      'Need specialized technical expertise',
      'Short-term project coverage',
      'QA & Testing support',
      'Not sure',
    ],
  },
  'staff-augmentation': {
    title: 'What best describes your situation?',
    subtitle: 'What capacity gap are you looking to fill?',
    options: [
      'Scale my development team',
      'Need specialized technical expertise',
      'Short-term project coverage',
      'QA & Testing support',
      'Not sure',
    ],
  },
};

// ── Step 5 Options ──────────────────────────────────────────────────────────

const BUSINESS_GOALS = [
  'Increase sales',
  'Save time',
  'Reduce manual work',
  'Improve customer experience',
  'Launch quickly',
  'Generate more leads',
  'Reduce operational costs',
  'Automate workflows',
  'Meet compliance requirements',
  'Scale internationally',
];

// ── Step 6 Options ──────────────────────────────────────────────────────────

const PROGRESS_LEVELS = [
  'Just an idea',
  'Planning',
  'Design ready',
  'Existing system',
  'Looking for improvements',
];

const EXISTING_ASSETS = [
  'Website',
  'Mobile App',
  'Brand Guidelines',
  'Wireframes',
  'Existing Software',
  'Nothing yet',
];

// ── Step 7 Options ──────────────────────────────────────────────────────────

const BUDGET_RANGES = [
  'Under $2,000',
  '$2k–5k',
  '$5k–10k',
  '$10k–25k',
  '$25k+',
  'Need consultation',
];

const TIMELINE_RANGES = ['ASAP', '1 month', '2–3 months', 'Flexible', 'Just exploring'];

const LOCAL_STORAGE_KEY = 'zaynco_project_brief_draft';

function loadSavedDraft(): { formData: OnboardingState; stepIndex: number } | null {
  try {
    const saved = typeof window !== 'undefined' ? localStorage.getItem(LOCAL_STORAGE_KEY) : null;
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed.formData === 'object' && typeof parsed.stepIndex === 'number') {
        return parsed;
      }
    }
  } catch {}
  return null;
}

export function OnboardingPage() {
  const [formData, setFormData] = useState<OnboardingState>(() => {
    const draft = loadSavedDraft();
    return draft ? { ...INITIAL_STATE, ...draft.formData } : INITIAL_STATE;
  });
  const [stepIndex, setStepIndex] = useState<number>(() => {
    const draft = loadSavedDraft();
    return draft ? draft.stepIndex : 0;
  });
  const [hasRestoredDraft, setHasRestoredDraft] = useState<boolean>(() => {
    return loadSavedDraft() !== null;
  });
  const [isCopied, setIsCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { state, submit } = useLeadSubmit();
  const [token, setToken] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [turnstileSiteKey, setTurnstileSiteKey] = useState('');
  const [pageData, setPageData] = useState<any>(null);

  // Auto-save draft changes
  useEffect(() => {
    try {
      if (JSON.stringify(formData) !== JSON.stringify(INITIAL_STATE) || stepIndex > 0) {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({ formData, stepIndex }));
      }
    } catch {}
  }, [formData, stepIndex]);

  // Clear draft on successful submission
  useEffect(() => {
    if (state === 'success') {
      try {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
      } catch {}
      setHasRestoredDraft(false);
    }
  }, [state]);

  const handleClearDraft = () => {
    try {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    } catch {}
    setFormData(INITIAL_STATE);
    setStepIndex(0);
    setHasRestoredDraft(false);
  };

  // Fetch settings for Cloudflare Turnstile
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

  // Fetch brief page SEO metadata
  useEffect(() => {
    fetch('/api/pages/brief')
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data.content_json === 'string') {
          try {
            data.content_json = JSON.parse(data.content_json);
          } catch {}
        }
        setPageData(data);
      })
      .catch((err) => console.error('Failed to fetch brief page data:', err));
  }, []);

  // Check if we show conditional questions based on selected option
  const hasConditionalStep =
    (formData.projectType === 'web-development' &&
      formData.problemOption === 'I need a brand new website') ||
    (formData.projectType === 'web-development' &&
      [
        'I already have a website but want to redesign it',
        'My website is outdated',
        'My website is slow',
      ].includes(formData.problemOption)) ||
    (formData.projectType === 'iot-solutions' &&
      formData.problemOption === 'Reduce energy consumption') ||
    (formData.projectType === 'dpp' && formData.problemOption === 'Export products to Europe');

  // Define step pipeline dynamically
  const steps = [
    { id: 'service', title: 'Choose Service' },
    { id: 'problem', title: 'Identify Problem' },
  ];

  if (hasConditionalStep) {
    steps.push({ id: 'conditional', title: 'Contextual Details' });
  }

  steps.push(
    { id: 'business', title: 'Your Business' },
    { id: 'goals', title: 'Project Goals' },
    { id: 'scope', title: 'Scope & Assets' },
    { id: 'budget', title: 'Budget & Timeline' },
    { id: 'files', title: 'File References' },
    { id: 'contact', title: 'Final & Contact' },
  );

  const currentStep = steps[stepIndex];
  const progressPercent = Math.round((stepIndex / (steps.length - 1)) * 100);

  // Handle value setters
  const setField = (field: keyof OnboardingState, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setField(e.target.name as keyof OnboardingState, e.target.value);
  };

  const handleToggleGoal = (goal: string) => {
    setFormData((prev) => {
      const active = prev.goals.includes(goal)
        ? prev.goals.filter((g) => g !== goal)
        : prev.goals.length < 3
          ? [...prev.goals, goal]
          : prev.goals;
      return { ...prev, goals: active };
    });
  };

  const handleToggleAsset = (asset: string) => {
    setFormData((prev) => {
      const active = prev.existingAssets.includes(asset)
        ? prev.existingAssets.filter((a) => a !== asset)
        : [...prev.existingAssets, asset];
      return { ...prev, existingAssets: active };
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const selectedFiles = Array.from(e.target.files);

    for (const file of selectedFiles) {
      try {
        const formDataUpload = new FormData();
        formDataUpload.append('file', file);

        const res = await fetch('/api/upload-brief-file', {
          method: 'POST',
          body: formDataUpload,
        });

        if (res.ok) {
          const uploaded = await res.json();
          setFormData((prev) => ({
            ...prev,
            files: [
              ...prev.files,
              {
                name: uploaded.name || file.name,
                size: uploaded.size || `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
                url: uploaded.url,
                mimeType: uploaded.mimeType || file.type,
              },
            ],
          }));
        } else {
          const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
          setFormData((prev) => ({
            ...prev,
            files: [...prev.files, { name: file.name, size: `${sizeMB} MB`, url: '' }],
          }));
        }
      } catch (err) {
        console.error('File upload failed:', err);
        const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
        setFormData((prev) => ({
          ...prev,
          files: [...prev.files, { name: file.name, size: `${sizeMB} MB`, url: '' }],
        }));
      }
    }
  };

  const handleRemoveFile = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      files: prev.files.filter((_, i) => i !== index),
    }));
  };

  // Generate a clean summary
  const generateSummaryText = () => {
    const serviceName =
      PROJECT_TYPES.find((t) => t.id === formData.projectType)?.title || formData.projectType;

    // Build conditional info block if relevant
    let conditionalInfo = '';
    if (
      formData.projectType === 'web-development' &&
      formData.problemOption === 'I need a brand new website'
    ) {
      conditionalInfo = `
[ Smart Details - Brand New Site ]
• Branding Ready? ${formData.webBranding || 'No'}
• Copywriting Needed? ${formData.webCopywriting || 'No'}
• Photography Needed? ${formData.webPhotography || 'No'}
• Multilingual Support? ${formData.webMultilingual || 'No'}`;
    } else if (formData.projectType === 'web-development') {
      conditionalInfo = `
[ Smart Details - Redesign / Improvements ]
• Current Website: ${formData.webUrl || 'None'}
• Dislikes / Pain Points: ${formData.webDislike || 'None'}
• Working Well Today: ${formData.webWorking || 'None'}
• Competitors Admired: ${formData.webCompetitors || 'None'}`;
    } else if (
      formData.projectType === 'iot-solutions' &&
      formData.problemOption === 'Reduce energy consumption'
    ) {
      conditionalInfo = `
[ Smart Details - Energy Monitoring ]
• Facility Type: ${formData.iotFacilityType || 'Not specified'}
• Approx. Monthly Electricity Cost: ${formData.iotElectricityCost || 'Not specified'}
• Using Smart Meters? ${formData.iotSmartMeters || 'No'}`;
    } else if (
      formData.projectType === 'dpp' &&
      formData.problemOption === 'Export products to Europe'
    ) {
      conditionalInfo = `
[ Smart Details - DPP Compliance ]
• Product Category: ${formData.dppCategory || 'Not specified'}
• Current Labeling Method: ${formData.dppLabeling || 'Not specified'}
• GS1 Company Prefix: ${formData.dppGs1Prefix || 'Not specified'}
• Target Compliance Deadline: ${formData.dppDeadline || 'Not specified'}`;
    }

    const filesStr =
      formData.files.length > 0
        ? formData.files.map((f) => `• ${f.name} (${f.size})`).join('\n')
        : 'None listed';

    return `ZAYNCO PROJECT BRIEF & ONBOARDING SPECIFICATION

[ Client Profile ]
Name: ${formData.name}
Email: ${formData.email}
Company: ${formData.companyName || 'Not specified'}
Industry: ${formData.industry || 'Not specified'}
Company Size: ${formData.companySize || 'Not specified'}
Website: ${formData.businessWebsite || 'Not specified'}
Country: ${formData.country || 'Not specified'}

[ Project Overview ]
Service: ${serviceName}
Situation / Need: ${formData.problemOption}
Goals: ${formData.goals.join(', ') || 'Not specified'}
Scope Status: ${formData.progressLevel || 'Not specified'}
Existing Assets: ${formData.existingAssets.join(', ') || 'None'}
Estimated Budget: ${formData.budget || 'Not specified'}
Preferred Timeline: ${formData.timeline || 'Not specified'}
${conditionalInfo}

[ Files Mentioned ]
${filesStr}

[ Primary Business Challenge ]
"${formData.primaryProblem || 'No specific single problem provided.'}"`;
  };

  const handleCopyBrief = () => {
    navigator.clipboard.writeText(generateSummaryText());
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const triggerEmailDispatch = () => {
    const serviceName =
      PROJECT_TYPES.find((t) => t.id === formData.projectType)?.title || formData.projectType;
    submit({
      source: 'brief',
      name: formData.name,
      email: formData.email,
      company: formData.companyName,
      message: generateSummaryText(),
      service: serviceName,
      budget: formData.budget,
      files: formData.files,
      consent: true,
      token,
      website: honeypot, // honeypot
    });
  };

  const nextStep = () => {
    if (stepIndex < steps.length - 1) {
      setStepIndex(stepIndex + 1);
    }
  };

  const prevStep = () => {
    if (stepIndex > 0) {
      setStepIndex(stepIndex - 1);
    }
  };

  // Determine validation requirements for each step
  const isNextDisabled = () => {
    const stepId = currentStep?.id;
    if (stepId === 'service') return !formData.projectType;
    if (stepId === 'problem') return !formData.problemOption;
    if (stepId === 'business') {
      return (
        !formData.companyName || !formData.industry || !formData.companySize || !formData.country
      );
    }
    if (stepId === 'goals') return formData.goals.length === 0;
    if (stepId === 'scope') return !formData.progressLevel;
    if (stepId === 'budget') return !formData.budget || !formData.timeline;
    return false;
  };

  return (
    <>
      <SEO
        title={pageData?.seo_title || 'Zaynco Project Planner'}
        description={
          pageData?.seo_desc ||
          'Describe your business problem instead of technical specifications using our interactive onboarding flow.'
        }
        schema={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'Zaynco Interactive Project Planner',
          description:
            'A discovery-first briefing flow designed to solve your core business problems.',
        }}
        canonicalUrl={pageData?.canonical_url}
        ogTitle={pageData?.og_title}
        ogDescription={pageData?.og_desc}
        ogImageAlt={pageData?.og_image_alt}
      />

      <PageHero
        label={pageData?.content_json?.hero?.label || 'Onboarding Discovery'}
        accent="#2776ea"
        title={
          pageData?.content_json?.hero?.title_lines ? (
            <>
              {pageData.content_json.hero.title_lines.map((line: string, i: number) => (
                <span key={i}>
                  {i > 0 && <br />}
                  {i === 1 ? (
                    <span
                      style={{
                        background: 'linear-gradient(135deg,#2776ea,#00E8FF)',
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
              {'Solve Your Business'}
              <br />
              <span
                style={{
                  background: 'linear-gradient(135deg,#2776ea,#00E8FF)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Core Challenges
              </span>
            </>
          )
        }
        subtitle={
          pageData?.content_json?.hero?.subtitle ||
          'Rather than asking for technical specifications, our interactive onboarding helps us understand your unique business problems, goals, and opportunities.'
        }
      />

      <section className="max-w-4xl mx-auto px-5 lg:px-8 pb-32 relative z-10">
        {state !== 'success' ? (
          <div
            className="rounded-3xl border p-6 md:p-12 overflow-hidden flex flex-col relative"
            style={{
              background: 'var(--card)',
              borderColor: 'var(--border)',
              backdropFilter: 'blur(16px)',
              boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
            }}
          >
            {/* Stepper Header */}
            <div className="mb-10">
              <div className="flex justify-between items-center mb-3">
                <span
                  className="font-mono-z text-[0.62rem] uppercase tracking-[0.25em]"
                  style={{ color: 'var(--muted-foreground)' }}
                >
                  Step {stepIndex + 1} of {steps.length} — {currentStep.title}
                </span>
                <span
                  className="font-mono-z text-[0.62rem] uppercase tracking-wider font-bold"
                  style={{ color: '#00E8FF' }}
                >
                  {progressPercent}% Completed
                </span>
              </div>
              <div className="w-full h-1 bg-muted rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-[#2776ea] to-[#00E8FF]"
                  initial={{ width: '0%' }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.35 }}
                />
              </div>
            </div>

            {/* Viewports */}
            <div className="min-h-[360px] flex flex-col justify-between">
              <AnimatePresence mode="wait">
                {/* Step 1: Service */}
                {currentStep.id === 'service' && (
                  <motion.div
                    key="step-service"
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -15 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-6"
                  >
                    <div>
                      <h3 className="font-display font-bold text-xl md:text-2xl text-[var(--foreground)] mb-2">
                        What are you looking to build?
                      </h3>
                      <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                        Select the primary capability or platform category that aligns with your
                        need.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      {PROJECT_TYPES.map((type) => {
                        const Icon = type.icon;
                        const isSelected = formData.projectType === type.id;
                        return (
                          <div
                            key={type.id}
                            role="button"
                            tabIndex={0}
                            aria-pressed={isSelected}
                            onClick={() => {
                              setFormData((prev) => ({
                                ...prev,
                                projectType: type.id,
                                problemOption: '', // Reset sub-option
                              }));
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setFormData((prev) => ({
                                  ...prev,
                                  projectType: type.id,
                                  problemOption: '', // Reset sub-option
                                }));
                              }
                            }}
                            className="cursor-pointer rounded-xl p-5 border transition-all duration-300 relative group flex gap-4 items-center"
                            style={{
                              background: isSelected ? 'rgba(39,118,234,0.12)' : 'var(--card)',
                              borderColor: isSelected ? '#2776ea' : 'var(--border)',
                            }}
                          >
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                              style={{
                                background: isSelected ? `${type.color}25` : 'var(--border)',
                                color: isSelected ? type.color : 'var(--muted-foreground)',
                              }}
                            >
                              <Icon size={20} />
                            </div>
                            <div>
                              <h4 className="font-display font-bold text-sm text-[var(--foreground)] mb-1">
                                {type.title}
                              </h4>
                              <p
                                className="text-[0.7rem]"
                                style={{ color: 'var(--muted-foreground)' }}
                              >
                                {type.desc}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {/* Step 2: Problem Option */}
                {currentStep.id === 'problem' && (
                  <motion.div
                    key="step-problem"
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -15 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-6"
                  >
                    <div>
                      <h3 className="font-display font-bold text-xl md:text-2xl text-[var(--foreground)] mb-2">
                        {PROBLEM_QUESTIONS[formData.projectType]?.title ||
                          'What best describes your challenge?'}
                      </h3>
                      <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                        {PROBLEM_QUESTIONS[formData.projectType]?.subtitle ||
                          'Identify the situation that matches your business need.'}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                      {(PROBLEM_QUESTIONS[formData.projectType]?.options || []).map((opt) => {
                        const isSelected = formData.problemOption === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setField('problemOption', opt)}
                            className="w-full text-left p-4 rounded-xl border font-display text-sm transition-all duration-200"
                            style={{
                              background: isSelected ? 'rgba(39,118,234,0.12)' : 'var(--card)',
                              borderColor: isSelected ? '#2776ea' : 'var(--border)',
                              color: isSelected ? 'var(--foreground)' : 'var(--muted-foreground)',
                            }}
                          >
                            <span className="flex items-center gap-3">
                              <span
                                className="w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0"
                                style={{
                                  borderColor: isSelected ? '#2776ea' : 'var(--border)',
                                }}
                              >
                                {isSelected && (
                                  <span className="w-2 h-2 rounded-full bg-[#00E8FF]" />
                                )}
                              </span>
                              {opt}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {/* Step 3: Conditional Details */}
                {currentStep.id === 'conditional' && (
                  <motion.div
                    key="step-conditional"
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -15 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-6"
                  >
                    <div>
                      <h3 className="font-display font-bold text-xl md:text-2xl text-[var(--foreground)] mb-2">
                        Tell us more about your configuration
                      </h3>
                      <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                        Smart details customized for your specific choice: {formData.problemOption}.
                      </p>
                    </div>

                    {/* Case 1: Web brand new website */}
                    {formData.projectType === 'web-development' &&
                      formData.problemOption === 'I need a brand new website' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                          {[
                            {
                              key: 'webBranding',
                              label: 'Do you already have branding assets/guidelines?',
                            },
                            {
                              key: 'webCopywriting',
                              label: 'Do you need professional copywriting services?',
                            },
                            {
                              key: 'webPhotography',
                              label: 'Do you need photography or custom asset generation?',
                            },
                            {
                              key: 'webMultilingual',
                              label: 'Do you require multi-language localization?',
                            },
                          ].map((q) => {
                            const val = (formData as any)[q.key];
                            return (
                              <div key={q.key} className="space-y-2">
                                <label className="block text-xs font-semibold text-[var(--foreground)]">
                                  {q.label}
                                </label>
                                <div className="flex gap-2">
                                  {['Yes', 'No'].map((ans) => {
                                    const isSel = val === ans;
                                    return (
                                      <button
                                        key={ans}
                                        type="button"
                                        onClick={() =>
                                          setField(q.key as keyof OnboardingState, ans)
                                        }
                                        className="px-5 py-2.5 rounded-lg border text-xs font-display flex-1 transition-all"
                                        style={{
                                          background: isSel
                                            ? 'rgba(39,118,234,0.15)'
                                            : 'var(--card)',
                                          borderColor: isSel ? '#2776ea' : 'var(--border)',
                                          color: isSel
                                            ? 'var(--foreground)'
                                            : 'var(--muted-foreground)',
                                        }}
                                      >
                                        {ans}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                    {/* Case 2: Web redesign / slow / outdated */}
                    {formData.projectType === 'web-development' &&
                      [
                        'I already have a website but want to redesign it',
                        'My website is outdated',
                        'My website is slow',
                      ].includes(formData.problemOption) && (
                        <div className="space-y-4 pt-2">
                          <div>
                            <label
                              htmlFor="webUrl"
                              className="block text-xs font-semibold text-[var(--foreground)] mb-1"
                            >
                              Current Website URL
                            </label>
                            <input
                              id="webUrl"
                              type="url"
                              name="webUrl"
                              value={formData.webUrl}
                              onChange={handleInputChange}
                              placeholder="https://example.com"
                              className="w-full bg-white/40 dark:bg-card/60 border rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#2776ea] transition-colors"
                              style={{
                                border: '1px solid var(--border)',
                                color: 'var(--foreground)',
                              }}
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <label
                                htmlFor="webDislike"
                                className="block text-xs font-semibold text-[var(--foreground)] mb-1"
                              >
                                What do you dislike about it?
                              </label>
                              <textarea
                                id="webDislike"
                                name="webDislike"
                                value={formData.webDislike}
                                onChange={handleInputChange}
                                rows={3}
                                placeholder="Design, loading speed, navigation problems..."
                                className="w-full bg-white/40 dark:bg-card/60 border rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#2776ea] transition-colors resize-none"
                                style={{
                                  border: '1px solid var(--border)',
                                  color: 'var(--foreground)',
                                  lineHeight: '1.6',
                                }}
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="webWorking"
                                className="block text-xs font-semibold text-[var(--foreground)] mb-1"
                              >
                                What's working well today?
                              </label>
                              <textarea
                                id="webWorking"
                                name="webWorking"
                                value={formData.webWorking}
                                onChange={handleInputChange}
                                rows={3}
                                placeholder="Good copy, product catalog layout, search tools..."
                                className="w-full bg-white/40 dark:bg-card/60 border rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#2776ea] transition-colors resize-none"
                                style={{
                                  border: '1px solid var(--border)',
                                  color: 'var(--foreground)',
                                  lineHeight: '1.6',
                                }}
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="webCompetitors"
                                className="block text-xs font-semibold text-[var(--foreground)] mb-1"
                              >
                                Any competitor websites you admire?
                              </label>
                              <textarea
                                id="webCompetitors"
                                name="webCompetitors"
                                value={formData.webCompetitors}
                                onChange={handleInputChange}
                                rows={3}
                                placeholder="Links or names, and what details you like..."
                                className="w-full bg-white/40 dark:bg-card/60 border rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#2776ea] transition-colors resize-none"
                                style={{
                                  border: '1px solid var(--border)',
                                  color: 'var(--foreground)',
                                  lineHeight: '1.6',
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      )}

                    {/* Case 3: IoT Energy Monitoring */}
                    {formData.projectType === 'iot-solutions' &&
                      formData.problemOption === 'Reduce energy consumption' && (
                        <div className="space-y-4 pt-2">
                          <div>
                            <div
                              id="facility-type-label"
                              className="block text-xs font-semibold text-[var(--foreground)] mb-2"
                            >
                              Facility Type
                            </div>
                            <div
                              role="group"
                              aria-labelledby="facility-type-label"
                              className="flex flex-wrap gap-2"
                            >
                              {[
                                'Factory',
                                'Office Building',
                                'Warehouse',
                                'Farm / Agri',
                                'Commercial Store',
                                'Other',
                              ].map((type) => {
                                const isSel = formData.iotFacilityType === type;
                                return (
                                  <button
                                    key={type}
                                    type="button"
                                    onClick={() => setField('iotFacilityType', type)}
                                    className="px-4 py-2 rounded-full border text-xs font-display transition-all"
                                    style={{
                                      background: isSel ? 'rgba(39,118,234,0.15)' : 'var(--card)',
                                      borderColor: isSel ? '#2776ea' : 'var(--border)',
                                      color: isSel
                                        ? 'var(--foreground)'
                                        : 'var(--muted-foreground)',
                                    }}
                                  >
                                    {type}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label
                                htmlFor="iotElectricityCost"
                                className="block text-xs font-semibold text-[var(--foreground)] mb-1"
                              >
                                Approximate Monthly Electricity Cost
                              </label>
                              <input
                                id="iotElectricityCost"
                                type="text"
                                name="iotElectricityCost"
                                value={formData.iotElectricityCost}
                                onChange={handleInputChange}
                                placeholder="e.g. $4,500 / month"
                                className="w-full bg-white/40 dark:bg-card/60 border rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#2776ea] transition-colors"
                                style={{
                                  border: '1px solid var(--border)',
                                  color: 'var(--foreground)',
                                }}
                              />
                            </div>

                            <div>
                              <div
                                id="smart-meters-label"
                                className="block text-xs font-semibold text-[var(--foreground)] mb-2"
                              >
                                Do you already use smart meters / smart panels?
                              </div>
                              <div
                                role="group"
                                aria-labelledby="smart-meters-label"
                                className="flex gap-2"
                              >
                                {['Yes', 'No', 'Some areas'].map((ans) => {
                                  const isSel = formData.iotSmartMeters === ans;
                                  return (
                                    <button
                                      key={ans}
                                      type="button"
                                      onClick={() => setField('iotSmartMeters', ans)}
                                      className="px-4 py-2.5 rounded-lg border text-xs font-display flex-1 transition-all"
                                      style={{
                                        background: isSel ? 'rgba(39,118,234,0.15)' : 'var(--card)',
                                        borderColor: isSel ? '#2776ea' : 'var(--border)',
                                        color: isSel
                                          ? 'var(--foreground)'
                                          : 'var(--muted-foreground)',
                                      }}
                                    >
                                      {ans}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                    {/* Case 4: DPP Export products to Europe */}
                    {formData.projectType === 'dpp' &&
                      formData.problemOption === 'Export products to Europe' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                          <div>
                            <label
                              htmlFor="dppCategory"
                              className="block text-xs font-semibold text-[var(--foreground)] mb-1"
                            >
                              Product Category
                            </label>
                            <input
                              id="dppCategory"
                              type="text"
                              name="dppCategory"
                              value={formData.dppCategory}
                              onChange={handleInputChange}
                              placeholder="e.g. Apparel / Electronics / Batteries"
                              className="w-full bg-white/40 dark:bg-card/60 border rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#2776ea] transition-colors"
                              style={{
                                border: '1px solid var(--border)',
                                color: 'var(--foreground)',
                              }}
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="dppLabeling"
                              className="block text-xs font-semibold text-[var(--foreground)] mb-1"
                            >
                              Current Product Labeling Method
                            </label>
                            <input
                              id="dppLabeling"
                              type="text"
                              name="dppLabeling"
                              value={formData.dppLabeling}
                              onChange={handleInputChange}
                              placeholder="e.g. Printed tags, QR codes, Barcode, None"
                              className="w-full bg-white/40 dark:bg-card/60 border rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#2776ea] transition-colors"
                              style={{
                                border: '1px solid var(--border)',
                                color: 'var(--foreground)',
                              }}
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="dppGs1Prefix"
                              className="block text-xs font-semibold text-[var(--foreground)] mb-1"
                            >
                              GS1 Company Prefix (if available)
                            </label>
                            <input
                              id="dppGs1Prefix"
                              type="text"
                              name="dppGs1Prefix"
                              value={formData.dppGs1Prefix}
                              onChange={handleInputChange}
                              placeholder="e.g. 1234567"
                              className="w-full bg-white/40 dark:bg-card/60 border rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#2776ea] transition-colors"
                              style={{
                                border: '1px solid var(--border)',
                                color: 'var(--foreground)',
                              }}
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="dppDeadline"
                              className="block text-xs font-semibold text-[var(--foreground)] mb-1"
                            >
                              Target Compliance Deadline
                            </label>
                            <input
                              id="dppDeadline"
                              type="text"
                              name="dppDeadline"
                              value={formData.dppDeadline}
                              onChange={handleInputChange}
                              placeholder="e.g. End of 2026"
                              className="w-full bg-white/40 dark:bg-card/60 border rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#2776ea] transition-colors"
                              style={{
                                border: '1px solid var(--border)',
                                color: 'var(--foreground)',
                              }}
                            />
                          </div>
                        </div>
                      )}
                  </motion.div>
                )}

                {/* Step 4: Business details */}
                {currentStep.id === 'business' && (
                  <motion.div
                    key="step-business"
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -15 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-5"
                  >
                    <div>
                      <h3 className="font-display font-bold text-xl md:text-2xl text-[var(--foreground)] mb-2">
                        Tell us about your business
                      </h3>
                      <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                        Provide key metrics about your organization so we can tailor our solution.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      <div>
                        <label
                          htmlFor="companyName"
                          className="block text-[0.62rem] uppercase font-mono-z tracking-wider text-[var(--muted-foreground)] mb-1"
                        >
                          Company Name *
                        </label>
                        <input
                          id="companyName"
                          type="text"
                          name="companyName"
                          value={formData.companyName}
                          onChange={handleInputChange}
                          placeholder="e.g. Acme Corp"
                          className="w-full bg-white/40 dark:bg-card/60 border rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#2776ea] transition-colors"
                          style={{ border: '1px solid var(--border)', color: 'var(--foreground)' }}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="industry"
                          className="block text-[0.62rem] uppercase font-mono-z tracking-wider text-[var(--muted-foreground)] mb-1"
                        >
                          Industry *
                        </label>
                        <input
                          id="industry"
                          type="text"
                          name="industry"
                          value={formData.industry}
                          onChange={handleInputChange}
                          placeholder="e.g. Manufacturing, Retail, Healthcare"
                          className="w-full bg-white/40 dark:bg-card/60 border rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#2776ea] transition-colors"
                          style={{ border: '1px solid var(--border)', color: 'var(--foreground)' }}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="businessWebsite"
                          className="block text-[0.62rem] uppercase font-mono-z tracking-wider text-[var(--muted-foreground)] mb-1"
                        >
                          Company Website (Optional)
                        </label>
                        <input
                          id="businessWebsite"
                          type="url"
                          name="businessWebsite"
                          value={formData.businessWebsite}
                          onChange={handleInputChange}
                          placeholder="https://example.com"
                          className="w-full bg-white/40 dark:bg-card/60 border rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#2776ea] transition-colors"
                          style={{ border: '1px solid var(--border)', color: 'var(--foreground)' }}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="country"
                          className="block text-[0.62rem] uppercase font-mono-z tracking-wider text-[var(--muted-foreground)] mb-1"
                        >
                          Country / Location *
                        </label>
                        <input
                          id="country"
                          type="text"
                          name="country"
                          value={formData.country}
                          onChange={handleInputChange}
                          placeholder="e.g. United States, Germany"
                          className="w-full bg-white/40 dark:bg-card/60 border rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#2776ea] transition-colors"
                          style={{ border: '1px solid var(--border)', color: 'var(--foreground)' }}
                        />
                      </div>

                      <div className="md:col-span-2">
                        <div
                          id="company-size-label"
                          className="block text-[0.62rem] uppercase font-mono-z tracking-wider text-[var(--muted-foreground)] mb-2"
                        >
                          Company Size *
                        </div>
                        <div
                          role="group"
                          aria-labelledby="company-size-label"
                          className="flex flex-wrap gap-2"
                        >
                          {['Just me', '2–10', '11–50', '51–200', '200+'].map((sz) => {
                            const isSel = formData.companySize === sz;
                            return (
                              <button
                                key={sz}
                                type="button"
                                onClick={() => setField('companySize', sz)}
                                className="px-4 py-2 rounded-full border text-xs font-display transition-all"
                                style={{
                                  background: isSel ? 'rgba(39,118,234,0.15)' : 'var(--card)',
                                  borderColor: isSel ? '#2776ea' : 'var(--border)',
                                  color: isSel ? 'var(--foreground)' : 'var(--muted-foreground)',
                                }}
                              >
                                {sz}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Step 5: Goals */}
                {currentStep.id === 'goals' && (
                  <motion.div
                    key="step-goals"
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -15 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-6"
                  >
                    <div>
                      <h3 className="font-display font-bold text-xl md:text-2xl text-[var(--foreground)] mb-2">
                        What are your main goals?
                      </h3>
                      <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                        Select up to 3 primary business outcomes you want to achieve with this
                        project.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                      {BUSINESS_GOALS.map((goal) => {
                        const isSelected = formData.goals.includes(goal);
                        const isLimitReached = formData.goals.length >= 3 && !isSelected;
                        return (
                          <button
                            key={goal}
                            type="button"
                            disabled={isLimitReached}
                            onClick={() => handleToggleGoal(goal)}
                            className="w-full text-left p-4 rounded-xl border text-sm font-display transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
                            style={{
                              background: isSelected ? 'rgba(39,118,234,0.12)' : 'var(--card)',
                              borderColor: isSelected ? '#2776ea' : 'var(--border)',
                              color: isSelected ? 'var(--foreground)' : 'var(--muted-foreground)',
                            }}
                          >
                            <span className="flex items-center gap-3">
                              <span
                                className="w-4 h-4 rounded border flex items-center justify-center flex-shrink-0"
                                style={{
                                  borderColor: isSelected ? '#2776ea' : 'var(--border)',
                                }}
                              >
                                {isSelected && (
                                  <span className="w-2.5 h-2.5 rounded bg-[#00E8FF]" />
                                )}
                              </span>
                              {goal}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {/* Step 6: Project Scope */}
                {currentStep.id === 'scope' && (
                  <motion.div
                    key="step-scope"
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -15 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-6"
                  >
                    <div>
                      <h3 className="font-display font-bold text-xl md:text-2xl text-[var(--foreground)] mb-2">
                        Project Scope & Status
                      </h3>
                      <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                        Tell us how far along the idea or infrastructure currently is.
                      </p>
                    </div>

                    <div className="space-y-6 pt-2">
                      <div>
                        <div
                          id="progress-level-label"
                          className="block text-[0.62rem] uppercase font-mono-z tracking-wider text-[var(--muted-foreground)] mb-3"
                        >
                          How far along are you? *
                        </div>
                        <div
                          role="group"
                          aria-labelledby="progress-level-label"
                          className="flex flex-wrap gap-2"
                        >
                          {PROGRESS_LEVELS.map((lvl) => {
                            const isSel = formData.progressLevel === lvl;
                            return (
                              <button
                                key={lvl}
                                type="button"
                                onClick={() => setField('progressLevel', lvl)}
                                className="px-4 py-2 rounded-full border text-xs font-display transition-all"
                                style={{
                                  background: isSel ? 'rgba(39,118,234,0.15)' : 'var(--card)',
                                  borderColor: isSel ? '#2776ea' : 'var(--border)',
                                  color: isSel ? 'var(--foreground)' : 'var(--muted-foreground)',
                                }}
                              >
                                {lvl}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <div
                          id="existing-assets-label"
                          className="block text-[0.62rem] uppercase font-mono-z tracking-wider text-[var(--muted-foreground)] mb-3"
                        >
                          Do you already have anything? (Select all that apply)
                        </div>
                        <div
                          role="group"
                          aria-labelledby="existing-assets-label"
                          className="flex flex-wrap gap-2"
                        >
                          {EXISTING_ASSETS.map((asset) => {
                            const isSel = formData.existingAssets.includes(asset);
                            return (
                              <button
                                key={asset}
                                type="button"
                                onClick={() => handleToggleAsset(asset)}
                                className="px-4 py-2 rounded-full border text-xs font-display transition-all"
                                style={{
                                  background: isSel ? 'rgba(16,185,129,0.15)' : 'var(--card)',
                                  borderColor: isSel ? '#10B981' : 'var(--border)',
                                  color: isSel ? 'var(--foreground)' : 'var(--muted-foreground)',
                                }}
                              >
                                {asset}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Step 7: Budget & Timeline */}
                {currentStep.id === 'budget' && (
                  <motion.div
                    key="step-budget"
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -15 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-6"
                  >
                    <div>
                      <h3 className="font-display font-bold text-xl md:text-2xl text-[var(--foreground)] mb-2">
                        Budget & Timeline Parameters
                      </h3>
                      <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                        Understanding your limits early helps us build a realistic roadmap.
                      </p>
                    </div>

                    <div className="space-y-6 pt-2">
                      <div>
                        <div
                          id="budget-bracket-label"
                          className="block text-[0.62rem] uppercase font-mono-z tracking-wider text-[var(--muted-foreground)] mb-3"
                        >
                          Estimated Budget Bracket *
                        </div>
                        <div
                          role="group"
                          aria-labelledby="budget-bracket-label"
                          className="flex flex-wrap gap-2"
                        >
                          {BUDGET_RANGES.map((b) => {
                            const isSel = formData.budget === b;
                            return (
                              <button
                                key={b}
                                type="button"
                                onClick={() => setField('budget', b)}
                                className="px-4 py-2.5 rounded-full border text-xs font-display transition-all"
                                style={{
                                  background: isSel ? 'rgba(39,118,234,0.15)' : 'var(--card)',
                                  borderColor: isSel ? '#2776ea' : 'var(--border)',
                                  color: isSel ? 'var(--foreground)' : 'var(--muted-foreground)',
                                }}
                              >
                                {b}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <div
                          id="target-timeline-label"
                          className="block text-[0.62rem] uppercase font-mono-z tracking-wider text-[var(--muted-foreground)] mb-3"
                        >
                          Target Timeline *
                        </div>
                        <div
                          role="group"
                          aria-labelledby="target-timeline-label"
                          className="flex flex-wrap gap-2"
                        >
                          {TIMELINE_RANGES.map((t) => {
                            const isSel = formData.timeline === t;
                            return (
                              <button
                                key={t}
                                type="button"
                                onClick={() => setField('timeline', t)}
                                className="px-4 py-2.5 rounded-full border text-xs font-display transition-all"
                                style={{
                                  background: isSel ? 'rgba(39,118,234,0.15)' : 'var(--card)',
                                  borderColor: isSel ? '#2776ea' : 'var(--border)',
                                  color: isSel ? 'var(--foreground)' : 'var(--muted-foreground)',
                                }}
                              >
                                {t}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Step 8: Files Upload */}
                {currentStep.id === 'files' && (
                  <motion.div
                    key="step-files"
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -15 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-6"
                  >
                    <div>
                      <h3 className="font-display font-bold text-xl md:text-2xl text-[var(--foreground)] mb-2">
                        Support Materials & Assets
                      </h3>
                      <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                        List any PDF, Excel sheets, Brand Guidelines, Wireframes, CAD, or photos you
                        plan to share so our team knows what to expect.
                      </p>
                    </div>

                    <div className="space-y-4 pt-2">
                      <div
                        className="rounded-xl p-3 text-[0.68rem] border"
                        style={{
                          background: 'rgba(245,158,11,0.08)',
                          borderColor: 'rgba(245,158,11,0.3)',
                          color: 'var(--foreground)',
                        }}
                      >
                        This form does not upload or transmit the actual files — it only records
                        filenames for your reference. Please email the real files to{' '}
                        <a
                          href="mailto:hello@zaynco.com"
                          className="font-semibold underline"
                          style={{ color: '#2776ea' }}
                        >
                          hello@zaynco.com
                        </a>{' '}
                        after you submit this form.
                      </div>

                      <div
                        role="button"
                        tabIndex={0}
                        aria-label="Upload file references"
                        onClick={() => fileInputRef.current?.click()}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            fileInputRef.current?.click();
                          }
                        }}
                        className="cursor-pointer border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center gap-2 transition-all hover:bg-white/5"
                        style={{
                          borderColor: 'rgba(255,255,255,0.15)',
                          background: 'var(--muted)',
                        }}
                      >
                        <input
                          type="file"
                          multiple
                          ref={fileInputRef}
                          onChange={handleFileChange}
                          className="hidden"
                          accept=".pdf,.xlsx,.xls,.doc,.docx,.png,.jpg,.jpeg,.zip,.cad,.dwg"
                        />
                        <UploadCloud size={32} style={{ color: '#2776ea' }} />
                        <span className="text-sm font-semibold text-[var(--foreground)]">
                          Click to list filenames (not uploaded)
                        </span>
                        <span
                          className="text-[0.68rem]"
                          style={{ color: 'var(--muted-foreground)' }}
                        >
                          PDF, Excel, Brand Guidelines, Wireframes, CAD, photos — for reference only
                        </span>
                      </div>

                      {formData.files.length > 0 && (
                        <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                          {formData.files.map((file, i) => (
                            <div
                              key={i}
                              className="flex items-center justify-between p-3 rounded-xl border text-xs"
                              style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
                            >
                              <span className="flex items-center gap-2 truncate">
                                <FileCode size={14} style={{ color: '#00E8FF' }} />
                                <span className="font-medium text-[var(--foreground)] truncate">
                                  {file.name}
                                </span>
                                <span style={{ color: 'var(--muted-foreground)' }}>
                                  ({file.size})
                                </span>
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveFile(i)}
                                className="p-1 rounded-lg hover:bg-white/10 text-rose-400"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* Step 9: Final & Contact */}
                {currentStep.id === 'contact' && (
                  <motion.div
                    key="step-contact"
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -15 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-5"
                  >
                    <div>
                      <h3 className="font-display font-bold text-xl md:text-2xl text-[var(--foreground)] mb-2">
                        One Final Challenge
                      </h3>
                      <p className="text-xs mb-4" style={{ color: 'var(--muted-foreground)' }}>
                        Tell us the single most important objective you want us to solve for your
                        business.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label
                          htmlFor="onboard-problem"
                          className="block font-mono-z text-[0.6rem] uppercase tracking-wider text-[var(--muted-foreground)] mb-1.5"
                        >
                          If we could solve only ONE problem for your business, what would it be? *
                        </label>
                        <textarea
                          id="onboard-problem"
                          name="primaryProblem"
                          rows={3}
                          required
                          aria-required="true"
                          value={formData.primaryProblem}
                          onChange={handleInputChange}
                          className="w-full bg-white/40 dark:bg-card/60 border rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#2776ea] transition-colors resize-none"
                          style={{
                            border: '1px solid var(--border)',
                            color: 'var(--foreground)',
                            lineHeight: '1.6',
                          }}
                          placeholder="e.g. Meet the EU compliance deadline by Dec 2026 without disrupting our inventory logistics..."
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="onboard-name"
                            className="block font-mono-z text-[0.6rem] uppercase tracking-wider text-[var(--muted-foreground)] mb-1.5"
                          >
                            Your Full Name *
                          </label>
                          <input
                            id="onboard-name"
                            type="text"
                            name="name"
                            required
                            aria-required="true"
                            value={formData.name}
                            onChange={handleInputChange}
                            className="w-full bg-white/40 dark:bg-card/60 border rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#2776ea] transition-colors"
                            style={{
                              border: '1px solid var(--border)',
                              color: 'var(--foreground)',
                            }}
                            placeholder="John Doe"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="onboard-email"
                            className="block font-mono-z text-[0.6rem] uppercase tracking-wider text-[var(--muted-foreground)] mb-1.5"
                          >
                            Email Address *
                          </label>
                          <input
                            id="onboard-email"
                            type="email"
                            name="email"
                            required
                            aria-required="true"
                            value={formData.email}
                            onChange={handleInputChange}
                            className="w-full bg-white/40 dark:bg-card/60 border rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#2776ea] transition-colors"
                            style={{
                              border: '1px solid var(--border)',
                              color: 'var(--foreground)',
                            }}
                            placeholder="john@example.com"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Navigation Actions bar */}
              <div
                className="flex justify-between items-center pt-8 mt-10 border-t"
                style={{ borderColor: 'var(--border)' }}
              >
                {stepIndex > 0 ? (
                  <button
                    onClick={prevStep}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full font-display text-xs text-[var(--muted-foreground)] hover:text-primary hover:bg-muted transition-all"
                  >
                    <ArrowLeft size={13} /> Back
                  </button>
                ) : (
                  <div />
                )}

                {stepIndex < steps.length - 1 ? (
                  <button
                    disabled={isNextDisabled()}
                    onClick={nextStep}
                    className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full font-display font-bold text-xs transition-all duration-300 disabled:opacity-25 disabled:cursor-not-allowed hover:gap-2.5"
                    style={{
                      background: 'linear-gradient(135deg,#2776ea,#00317a)',
                      color: '#fff',
                      boxShadow: isNextDisabled() ? 'none' : '0 8px 24px rgba(39,118,234,0.25)',
                    }}
                  >
                    Next Step <ArrowRight size={13} />
                  </button>
                ) : (
                  <div className="flex items-center gap-4">
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      className="absolute -left-[9999px] w-px h-px overflow-hidden"
                      aria-hidden="true"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                    {turnstileSiteKey && (
                      <Turnstile siteKey={turnstileSiteKey} onToken={setToken} />
                    )}
                    <button
                      disabled={
                        !formData.name ||
                        !formData.email ||
                        !formData.primaryProblem ||
                        state === 'submitting' ||
                        (turnstileSiteKey !== '' && !token)
                      }
                      onClick={triggerEmailDispatch}
                      className="inline-flex items-center gap-1.5 px-7 py-3 rounded-full font-display font-bold text-xs transition-all duration-300 disabled:opacity-25 disabled:cursor-not-allowed hover:gap-2.5"
                      style={{
                        background: 'linear-gradient(135deg,#2776ea,#00E8FF)',
                        color: '#fff',
                        boxShadow:
                          !formData.name || !formData.email || !formData.primaryProblem
                            ? 'none'
                            : '0 8px 30px rgba(39,118,234,0.25)',
                      }}
                    >
                      {state === 'submitting' ? (
                        'Submitting...'
                      ) : (
                        <>
                          Generate & Send Brief <Send size={12} />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-3xl border p-8 md:p-12 text-center space-y-8 flex flex-col items-center"
            style={{
              background: 'var(--card)',
              borderColor: 'rgba(16,185,129,0.3)',
              backdropFilter: 'blur(16px)',
              boxShadow: '0 24px 64px rgba(0,0,0,0.15)',
            }}
          >
            <div className="w-16 h-16 rounded-full bg-[#10B981]/10 border border-[#10B981]/40 flex items-center justify-center text-[#10B981]">
              <CheckCircle2 size={36} className="animate-bounce" />
            </div>

            <div className="space-y-3">
              <h3 className="font-display font-bold text-2xl md:text-3xl text-[var(--foreground)]">
                Project Brief Compiled!
              </h3>
              <p
                className="text-xs max-w-md mx-auto animate-pulse"
                style={{ color: 'var(--muted-foreground)', lineHeight: '1.7' }}
              >
                Thank you,{' '}
                <span className="font-bold text-[var(--foreground)]">{formData.name}</span>.
                We&apos;ve generated a clean, AI-ready executive summary of your goals and
                parameters. Our team will reach out within one business day with recommendation
                options.
              </p>
            </div>

            {/* Display formatted brief */}
            <div
              className="w-full text-left p-6 rounded-xl border relative group"
              style={{ background: 'var(--muted)', borderColor: 'var(--border)' }}
            >
              <div className="absolute right-3 top-3 opacity-60 group-hover:opacity-100 transition-opacity">
                <span className="text-[0.62rem] font-mono bg-white/5 border border-white/10 px-2 py-1 rounded">
                  AI-Ready Executive Summary
                </span>
              </div>
              <pre
                className="font-mono-z text-[0.65rem] leading-relaxed max-h-[300px] overflow-y-auto whitespace-pre-wrap select-all pt-4"
                style={{ color: 'var(--foreground)' }}
              >
                {generateSummaryText()}
              </pre>
            </div>

            <div className="flex flex-wrap gap-4 justify-center pt-2">
              <button
                type="button"
                onClick={handleCopyBrief}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-mono-z text-[0.62rem] uppercase tracking-widest border transition-all duration-300 cursor-pointer"
                style={{
                  borderColor: isCopied ? '#10B981' : 'var(--border)',
                  background: isCopied ? 'rgba(16,185,129,0.08)' : 'transparent',
                  color: isCopied ? '#10B981' : 'var(--muted-foreground)',
                }}
              >
                <Copy size={12} /> {isCopied ? 'Brief Copied!' : 'Copy Summary'}
              </button>
              <Link
                to="/"
                onClick={() => {
                  setStepIndex(0);
                  setFormData(INITIAL_STATE);
                  setToken('');
                }}
                className="inline-flex items-center gap-1.5 px-7 py-3 rounded-full font-display font-bold text-xs"
                style={{ background: 'linear-gradient(135deg,#2776ea,#00317a)', color: '#fff' }}
              >
                Return to Homepage
              </Link>
            </div>
          </motion.div>
        )}
      </section>
    </>
  );
}
