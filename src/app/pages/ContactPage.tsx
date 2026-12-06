import { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  LayoutGrid,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Send,
  UserRound,
  WalletCards,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import './HomePage.css';
import './ContactPage.css';
import { Link } from 'react-router';
import { SEO } from '../_shared';
import { Turnstile } from '../components/Turnstile';
import { useLeadSubmit } from '../lib/useLeadSubmit';
import type { LeadPayload } from '../lib/leads';
import { useCmsPage } from '../lib/cmsPage';
import { useEntrances } from '../lib/pageMotion';
import { fetchPublicJson } from '../lib/publicData';

type Office = {
  name?: string;
  city?: string;
  address: string;
  hours?: string;
  timezone?: string;
  email?: string;
  timezone_offset?: number;
};

const defaultOffices: Office[] = [
  {
    name: 'Dhaka, BD (HQ)',
    address: '4th Floor, 41/16 AB, Zohuri Mohollah, Mohammadpur, Dhaka-1207, Bangladesh',
    hours: 'GMT+6 (9:00 AM - 6:00 PM)',
    email: 'hello@zaynco.com',
    timezone_offset: 6,
  },
  {
    name: 'Vilnius, LT (EU Hub)',
    address: 'Zaynco LLC, Vilnius, Girulių g. 5, LT-12124',
    hours: 'GMT+3 (9:00 AM - 6:00 PM)',
    email: 'hello@zaynco.com',
    timezone_offset: 3,
  },
];

function getOfficeStatus(now: number, offset: number) {
  const hour = new Date(now + offset * 3600000).getUTCHours();
  if (hour >= 9 && hour < 18)
    return { label: 'Active Now', tone: 'open', desc: 'Our team is online and responding.' };
  if (hour >= 18 && hour < 22)
    return {
      label: 'Evening Shift',
      tone: 'evening',
      desc: 'Limited team online for urgent inquiries.',
    };
  return { label: 'Closed', tone: 'closed', desc: 'Resting. Back online in the morning.' };
}

/** A form section heading: an icon tile, the title, and a short hint. */
function SectionTitle({
  icon: Icon,
  title,
  hint,
}: {
  icon: LucideIcon;
  title: string;
  hint: string;
}) {
  return (
    <>
      <span className="contact-section-icon" aria-hidden="true">
        <Icon size={16} />
      </span>
      <span className="contact-section-title">{title}</span>
      <small className="contact-section-hint">{hint}</small>
    </>
  );
}

export function ContactPage() {
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [budget, setBudget] = useState<string>('$10k - $30k');
  const [formData, setFormData] = useState({ name: '', email: '', company: '', message: '' });
  const [consentChecked, setConsentChecked] = useState(false);
  const { page: pageData, heroReady } = useCmsPage<any>('contact');
  const entranceRef = useEntrances();

  const { state, errors, submit } = useLeadSubmit();
  const [token, setToken] = useState('');
  const [turnstileSiteKey, setTurnstileSiteKey] = useState('');
  useEffect(() => {
    fetchPublicJson<any>('/api/settings')
      .then((data: any) => {
        if (data.turnstileEnabled === '1' || data.turnstileEnabled === 'true') {
          setTurnstileSiteKey(
            data.turnstileSiteKey || import.meta.env.VITE_TURNSTILE_SITE_KEY || '',
          );
        }
      })
      .catch(console.error);
  }, []);

  const [now, setNow] = useState(Date.now);
  const successHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (state === 'success') successHeading.current?.focus();
  }, [state]);

  const toggleService = (service: string) => {
    setSelectedServices((prev) =>
      prev.includes(service) ? prev.filter((s) => s !== service) : [...prev, service],
    );
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const payload: LeadPayload = {
      source: 'contact',
      name: formData.name,
      email: formData.email,
      company: formData.company,
      message: formData.message,
      service: selectedServices.join(', '),
      budget,
      consent: consentChecked,
      token,
      website: String(new FormData(e.currentTarget).get('website') || ''),
    };
    submit(payload);
  };

  const BUDGETS = ['Under $10k', '$10k - $30k', '$30k - $100k', '$100k+', "Let's Discuss"];
  const SERVICES_LIST = [
    'Web Dev',
    'Mobile Apps',
    'UX Design',
    'IoT Systems',
    'AI Automation',
    'Branding',
    'Digital Marketing',
  ];

  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact Zaynco Solution',
    description: 'Get in touch with our product architects and software engineering team.',
    mainEntity: {
      '@type': 'LocalBusiness',
      name: 'Zaynco Solution',
      image: 'https://zaynco.com/assets/zaynco-llc-logo.png',
      telephone: '+8801701754390',
      email: 'hello@zaynco.com',
      address: [
        {
          '@type': 'PostalAddress',
          streetAddress: '4th Floor, 41/16 AB, Zohuri Mohollah, Mohammadpur',
          addressLocality: 'Dhaka',
          postalCode: '1207',
          addressCountry: 'BD',
        },
        {
          '@type': 'PostalAddress',
          streetAddress: 'Girulių g. 5',
          addressLocality: 'Vilnius',
          postalCode: 'LT-12124',
          addressCountry: 'LT',
        },
      ],
    },
  };

  const content = pageData?.content_json;
  const hero = content?.hero;
  const lines: string[] = hero?.title_lines?.length
    ? hero.title_lines
    : ["Let's Design, Build,", 'and Grow Together'];
  const offices: Office[] = content?.offices ?? defaultOffices;
  const phone = content?.direct?.phone || '+880 1701-754390';
  const email = content?.direct?.email || 'hello@zaynco.com';

  return (
    <>
      <SEO
        title={pageData?.seo_title || 'Contact Us'}
        description={
          pageData?.seo_desc ||
          "Get in touch with our engineering hubs in Dhaka and Vilnius. Let's discuss your custom software, IoT automation, or product scale brief."
        }
        schema={contactSchema}
        canonicalUrl={pageData?.canonical_url}
        ogTitle={pageData?.og_title}
        ogDescription={pageData?.og_desc}
        ogImage={pageData?.og_image}
        ogImageAlt={pageData?.og_image_alt}
        robots={pageData?.robots}
      />

      <div className="zayn-contact">
        <header className="home-wrap contact-hero" data-hero-ready={heroReady ? '' : undefined}>
          <div>
            <p className="home-kicker" style={{ color: hero?.accent }}>
              {hero?.label || 'Get in Touch'}
            </p>
            <h1>
              {lines.map((line, index) => (
                <span key={index}>{line} </span>
              ))}
            </h1>
          </div>
          <div className="contact-intro">
            <p>
              {hero?.subtitle ||
                "Have a bold product idea, a brand that needs rebuilding, or a growth problem no one's solved yet? Tell us where you're stuck below, and the right specialists — strategists, engineers, or growth leads, depending on what you actually need — will review it and get back to you."}
            </p>
            <div className="contact-direct">
              <h2>Direct Inquiries</h2>
              <div>
                <a className="contact-direct-card" href={`tel:${phone.replace(/\s+/g, '')}`}>
                  <span className="home-icon-tile" aria-hidden="true">
                    <Phone size={18} />
                  </span>
                  <span>
                    <small>Call us</small>
                    <strong>{phone}</strong>
                  </span>
                </a>
                <a className="contact-direct-card" href={`mailto:${email}`}>
                  <span className="home-icon-tile" aria-hidden="true">
                    <Mail size={18} />
                  </span>
                  <span>
                    <small>Email us</small>
                    <strong>{email}</strong>
                  </span>
                </a>
              </div>
            </div>
          </div>
        </header>

        <div className="contact-body">
          <div className="home-wrap contact-layout">
            {state === 'success' ? (
              <section className="contact-panel contact-success">
                <CheckCircle2 size={36} aria-hidden="true" />
                <h2 tabIndex={-1} ref={successHeading}>
                  Message Received!
                </h2>
                <p>
                  Thank you, <strong>{formData.name}</strong>. We've received your message. Our team
                  will review your inquiry and contact you at <strong>{formData.email}</strong>{' '}
                  soon.
                </p>
                <button
                  type="button"
                  className="home-button home-button-outline"
                  onClick={() => window.location.reload()}
                >
                  Submit Another Inquiry <ArrowRight size={16} aria-hidden="true" />
                </button>
              </section>
            ) : (
              <form
                ref={entranceRef}
                className="contact-panel contact-form"
                onSubmit={handleSubmit}
                aria-labelledby="contact-form-title"
              >
                <div className="contact-form-head">
                  <h2 id="contact-form-title">Project inquiry</h2>
                  <p>Share a few details and the right specialists will get back to you.</p>
                </div>
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  className="home-honeypot"
                  aria-hidden="true"
                />
                <fieldset>
                  <legend>
                    <SectionTitle
                      icon={UserRound}
                      title="Your details"
                      hint="How we can reach you"
                    />
                  </legend>
                  <div className="contact-fields">
                    <label htmlFor="contact-name">
                      Full Name *
                      <input
                        id="contact-name"
                        name="name"
                        required
                        autoComplete="name"
                        placeholder="Zayn Rahman"
                        value={formData.name}
                        onChange={handleInputChange}
                      />
                    </label>
                    <label htmlFor="contact-email">
                      Email Address *
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="zayn@example.com"
                        value={formData.email}
                        onChange={handleInputChange}
                      />
                    </label>
                    <label htmlFor="contact-company">
                      Company <small>(Optional)</small>
                      <input
                        id="contact-company"
                        name="company"
                        autoComplete="organization"
                        placeholder="ZaynCo Partners"
                        value={formData.company}
                        onChange={handleInputChange}
                      />
                    </label>
                  </div>
                </fieldset>
                <fieldset>
                  <legend>
                    <SectionTitle
                      icon={LayoutGrid}
                      title="What services do you need?"
                      hint="Select all that apply"
                    />
                  </legend>
                  <div className="contact-options">
                    {SERVICES_LIST.map((service) => (
                      <label key={service}>
                        <input
                          type="checkbox"
                          checked={selectedServices.includes(service)}
                          onChange={() => toggleService(service)}
                        />
                        <span>
                          <Check size={15} aria-hidden="true" />
                          {service}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <fieldset>
                  <legend>
                    <SectionTitle
                      icon={WalletCards}
                      title="Project Budget"
                      hint="An estimate is fine"
                    />
                  </legend>
                  <div className="contact-options">
                    {BUDGETS.map((option) => (
                      <label key={option}>
                        <input
                          type="radio"
                          name="budget"
                          value={option}
                          checked={budget === option}
                          onChange={() => setBudget(option)}
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label htmlFor="contact-message" className="contact-message">
                  <span className="contact-step-title">
                    <SectionTitle
                      icon={MessageSquareText}
                      title="Message *"
                      hint="Scope, goals and timeline"
                    />
                  </span>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    value={formData.message}
                    onChange={handleInputChange}
                    placeholder="Tell us about the features, scope, and technical challenges of your project..."
                  />
                </label>
                {turnstileSiteKey && (
                  <Turnstile
                    siteKey={turnstileSiteKey}
                    onToken={setToken}
                    theme="light"
                    size="normal"
                  />
                )}
                {errors && (
                  <div role="alert" className="home-form-error">
                    {Object.entries(errors).map(([field, message]) => (
                      <p key={field}>
                        {field !== 'form' && <strong>{field}: </strong>}
                        {message}
                      </p>
                    ))}
                  </div>
                )}
                {/* Consent and send share one row on wider screens. */}
                <div className="contact-form-footer">
                  <label className="contact-consent">
                    <input
                      type="checkbox"
                      name="consent"
                      required
                      checked={consentChecked}
                      onChange={(e) => setConsentChecked(e.target.checked)}
                    />
                    <span>
                      I agree to Zaynco's <Link to="/privacy">Privacy Policy</Link> and consent to
                      being contacted about my inquiry. *
                    </span>
                  </label>
                  <button
                    type="submit"
                    className="home-button home-button-accent"
                    disabled={state === 'submitting'}
                  >
                    {state === 'submitting' ? 'Sending Message...' : 'Send Message'}
                    <Send size={16} aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}
            {offices.length > 0 && (
              <aside
                ref={entranceRef}
                className="contact-offices"
                aria-labelledby="contact-offices-title"
              >
                <div className="contact-offices-head">
                  <p className="home-kicker">Global presence</p>
                  <h2 id="contact-offices-title">Our offices</h2>
                </div>
                {offices.map((office, index) => {
                  const offset = office.timezone_offset ?? 6;
                  const status = getOfficeStatus(now, offset);
                  const localTime = new Date(now + offset * 3600000).toISOString().slice(11, 16);
                  return (
                    <article key={index} className="contact-office">
                      <div className="contact-office-heading">
                        <span className="home-icon-tile" aria-hidden="true">
                          <MapPin size={19} />
                        </span>
                        <h3>{office.name || office.city}</h3>
                        <p className="contact-office-time">
                          <small>Local time</small>
                          <time>{localTime}</time>
                        </p>
                      </div>
                      <address>{office.address}</address>
                      <div className="contact-office-details">
                        <p>
                          <Clock size={16} aria-hidden="true" />
                          {office.hours || office.timezone}
                        </p>
                        {office.email && (
                          <a href={`mailto:${office.email}`}>
                            <Mail size={16} aria-hidden="true" />
                            {office.email}
                          </a>
                        )}
                      </div>
                      <div className="contact-status">
                        <strong data-tone={status.tone}>{status.label}</strong>
                        <span>{status.desc}</span>
                      </div>
                    </article>
                  );
                })}
              </aside>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
