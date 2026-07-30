import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mail,
  Phone,
  Clock,
  MapPin,
  Send,
  CheckCircle2,
  ChevronRight,
  MessageSquare,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router';
import { PageHero, SectionLabel, TiltCard, SEO } from '../_shared';
import { Turnstile } from '../components/Turnstile';
import { useLeadSubmit } from '../lib/useLeadSubmit';
import type { LeadPayload } from '../lib/leads';

// Helper to determine office status based on timezone
function getOfficeStatus(timezoneOffset: number) {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const localTime = new Date(utc + 3600000 * timezoneOffset);
  const hours = localTime.getHours();

  if (hours >= 9 && hours < 18) {
    return { status: 'Active Now', color: '#10B981', desc: 'Our team is online and responding.' };
  } else if (hours >= 18 && hours < 22) {
    return {
      status: 'Evening Shift',
      color: '#F59E0B',
      desc: 'Limited team online for urgent inquiries.',
    };
  } else {
    return { status: 'Closed', color: '#EF4444', desc: 'Resting. Back online in the morning.' };
  }
}

export function ContactPage() {
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [budget, setBudget] = useState<string>('$10k - $30k');
  const [formData, setFormData] = useState({ name: '', email: '', company: '', message: '' });
  const [consentChecked, setConsentChecked] = useState(false);
  const [pageData, setPageData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/pages/contact')
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data.content_json === 'string') {
          try {
            data.content_json = JSON.parse(data.content_json);
          } catch {}
        }
        setPageData(data);
      })
      .catch((err) => console.error('Failed to fetch contact page data:', err));
  }, []);

  const { state, errors, submit } = useLeadSubmit();
  const [token, setToken] = useState('');
  const [turnstileSiteKey, setTurnstileSiteKey] = useState(
    import.meta.env.VITE_TURNSTILE_SITE_KEY || '0x4AAAAAAEAQ-3rAHo8HhnLB',
  );
  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data: any) => {
        if (data.turnstileEnabled === '0' || data.turnstileEnabled === 'false') {
          setTurnstileSiteKey('');
        } else if (data.turnstileSiteKey) {
          setTurnstileSiteKey(data.turnstileSiteKey);
        }
      })
      .catch(console.error);
  }, []);

  const [dhakaStatus, setDhakaStatus] = useState(getOfficeStatus(6));
  const [vilniusStatus, setVilniusStatus] = useState(getOfficeStatus(3)); // GMT+3 EEST (Lithuania summer offset)

  useEffect(() => {
    const interval = setInterval(() => {
      setDhakaStatus(getOfficeStatus(6));
      setVilniusStatus(getOfficeStatus(3));
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const toggleService = (service: string) => {
    setSelectedServices((prev) =>
      prev.includes(service) ? prev.filter((s) => s !== service) : [...prev, service],
    );
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      alert('Please fill in all required fields.');
      return;
    }
    if (!consentChecked) {
      alert('Please agree to the Privacy Policy to submit your inquiry.');
      return;
    }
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
      website: '', // honeypot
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

      <PageHero
        label={pageData?.content_json?.hero?.label || 'Get in Touch'}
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
              {"Let's Design, Build,"}
              <br />
              <span
                style={{
                  background: 'linear-gradient(135deg,#2776ea,#00E8FF)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                and Grow Together
              </span>
            </>
          )
        }
        subtitle={
          pageData?.content_json?.hero?.subtitle ||
          "Have a bold product idea, a brand that needs rebuilding, or a growth problem no one's solved yet? Tell us where you're stuck below, and the right specialists — strategists, engineers, or growth leads, depending on what you actually need — will review it and get back to you."
        }
      />

      <section className="pb-32 pt-4 relative z-10">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 grid lg:grid-cols-12 gap-12">
          {/* ═══ FORM COL */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {state !== 'success' ? (
                <motion.div
                  key="contact-form"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.5 }}
                >
                  <form
                    onSubmit={handleSubmit}
                    className="space-y-8 p-8 md:p-10 rounded-3xl relative overflow-hidden"
                    style={{
                      background: 'var(--card)',
                      border: '1px solid var(--border)',
                      backdropFilter: 'blur(14px)',
                    }}
                  >
                    <div
                      className="absolute top-0 right-0 w-64 h-64 rounded-full pointer-events-none"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(39,118,234,0.06) 0%, transparent 70%)',
                        filter: 'blur(40px)',
                      }}
                    />

                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      className="absolute -left-[9999px] w-px h-px overflow-hidden"
                      aria-hidden="true"
                    />

                    {/* Inputs */}
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="relative group">
                        <label
                          htmlFor="contact-name"
                          className="block font-mono-z text-[0.68rem] font-bold uppercase tracking-[0.2em] mb-2"
                          style={{ color: 'var(--muted-foreground)' }}
                        >
                          Full Name *
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          name="name"
                          required
                          aria-required="true"
                          value={formData.name}
                          onChange={handleInputChange}
                          className="w-full bg-white/40 dark:bg-card/60 border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#2776ea] transition-colors"
                          style={{ border: '1px solid var(--border)', color: 'var(--foreground)' }}
                          placeholder="Zayn Rahman"
                          autoComplete="name"
                        />
                      </div>
                      <div className="relative group">
                        <label
                          htmlFor="contact-email"
                          className="block font-mono-z text-[0.68rem] font-bold uppercase tracking-[0.2em] mb-2"
                          style={{ color: 'var(--muted-foreground)' }}
                        >
                          Email Address *
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          name="email"
                          required
                          aria-required="true"
                          value={formData.email}
                          onChange={handleInputChange}
                          className="w-full bg-white/40 dark:bg-card/60 border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#2776ea] transition-colors"
                          style={{ border: '1px solid var(--border)', color: 'var(--foreground)' }}
                          placeholder="zayn@example.com"
                          autoComplete="email"
                        />
                      </div>
                    </div>

                    <div className="relative group">
                      <label
                        htmlFor="contact-company"
                        className="block font-mono-z text-[0.68rem] font-bold uppercase tracking-[0.2em] mb-2"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        Company (Optional)
                      </label>
                      <input
                        id="contact-company"
                        type="text"
                        name="company"
                        value={formData.company}
                        onChange={handleInputChange}
                        className="w-full bg-white/40 dark:bg-card/60 border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#2776ea] transition-colors"
                        style={{ border: '1px solid var(--border)', color: 'var(--foreground)' }}
                        placeholder="ZaynCo Partners"
                        autoComplete="organization"
                      />
                    </div>

                    {/* Services Selector */}
                    <div>
                      <div
                        id="services-selector-label"
                        className="block font-mono-z text-[0.68rem] font-bold uppercase tracking-[0.2em] mb-3.5"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        What services do you need?
                      </div>
                      <div
                        role="group"
                        aria-labelledby="services-selector-label"
                        className="flex flex-wrap gap-2.5"
                      >
                        {SERVICES_LIST.map((service) => {
                          const isSelected = selectedServices.includes(service);
                          return (
                            <button
                              key={service}
                              type="button"
                              onClick={() => toggleService(service)}
                              className="px-4 py-2 rounded-full font-mono-z text-[0.62rem] uppercase tracking-wider transition-all duration-200"
                              style={{
                                background: isSelected ? '#2776ea' : 'var(--muted)',
                                color: isSelected ? '#fff' : 'var(--muted-foreground)',
                                border: `1px solid ${isSelected ? '#2776ea' : 'var(--border)'}`,
                                boxShadow: isSelected ? '0 0 16px rgba(39,118,234,0.25)' : 'none',
                              }}
                            >
                              {service}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Budget Selector */}
                    <div>
                      <div
                        id="budget-selector-label"
                        className="block font-mono-z text-[0.68rem] font-bold uppercase tracking-[0.2em] mb-3.5"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        Project Budget
                      </div>
                      <div
                        role="group"
                        aria-labelledby="budget-selector-label"
                        className="grid grid-cols-2 md:grid-cols-4 gap-3"
                      >
                        {BUDGETS.map((b) => {
                          const isSelected = budget === b;
                          return (
                            <button
                              key={b}
                              type="button"
                              onClick={() => setBudget(b)}
                              className="px-3 py-3 rounded-xl font-display text-xs font-semibold text-center transition-all duration-200"
                              style={{
                                background: isSelected ? 'rgba(39,118,234,0.08)' : 'var(--muted)',
                                color: isSelected ? '#2776ea' : 'var(--muted-foreground)',
                                border: `1px solid ${isSelected ? '#2776ea' : 'var(--border)'}`,
                              }}
                            >
                              {b}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Message */}
                    <div className="relative">
                      <label
                        htmlFor="contact-message"
                        className="block font-mono-z text-[0.68rem] font-bold uppercase tracking-[0.2em] mb-2"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        Message *
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        required
                        aria-required="true"
                        rows={5}
                        value={formData.message}
                        onChange={handleInputChange}
                        className="w-full bg-white/40 dark:bg-card/60 border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#2776ea] transition-colors resize-none"
                        style={{
                          border: '1px solid var(--border)',
                          color: 'var(--foreground)',
                          lineHeight: '1.6',
                        }}
                        placeholder="Tell us about the features, scope, and technical challenges of your project..."
                      />
                    </div>

                    {/* Consent */}
                    <div className="relative group">
                      <label
                        className="flex items-start gap-2.5 text-xs"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        <input
                          type="checkbox"
                          name="consent"
                          required
                          aria-required="true"
                          checked={consentChecked}
                          onChange={(e) => setConsentChecked(e.target.checked)}
                          className="mt-0.5 h-4 w-4 shrink-0 rounded"
                          style={{ accentColor: '#2776ea', border: '1px solid var(--border)' }}
                        />
                        <span>
                          I agree to Zaynco&apos;s{' '}
                          <Link
                            to="/privacy"
                            className="hover:text-primary transition-colors"
                            style={{ color: '#2776ea' }}
                          >
                            Privacy Policy
                          </Link>{' '}
                          and consent to being contacted about my inquiry. *
                        </span>
                      </label>
                    </div>

                    {/* Turnstile */}
                    {turnstileSiteKey && (
                      <Turnstile siteKey={turnstileSiteKey} onToken={setToken} />
                    )}
                    {errors?.form && (
                      <p role="alert" className="text-sm" style={{ color: 'var(--destructive)' }}>
                        {errors.form}
                      </p>
                    )}

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={state === 'submitting'}
                      className="w-full inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full font-display font-bold text-sm transition-all duration-300 hover:gap-3.5"
                      style={{
                        background: 'linear-gradient(135deg,#2776ea 0%,#00317a 100%)',
                        color: '#fff',
                        boxShadow: '0 10px 40px rgba(39,118,234,0.45)',
                        cursor: state === 'submitting' ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {state === 'submitting' ? (
                        <>
                          <div
                            className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
                            aria-hidden="true"
                          />
                          Sending Message...
                        </>
                      ) : (
                        <>
                          Send Message <Send size={14} aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </form>
                </motion.div>
              ) : (
                <motion.div
                  key="success-card"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="p-10 md:p-16 rounded-3xl text-center relative overflow-hidden flex flex-col items-center justify-center min-h-[500px]"
                  style={{
                    background: 'var(--card)',
                    border: '1px solid rgba(39,118,234,0.3)',
                    backdropFilter: 'blur(14px)',
                  }}
                >
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 30%, rgba(39,118,234,0.08) 0%, transparent 65%)',
                    }}
                  />
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center mb-8"
                    style={{
                      background: 'rgba(39,118,234,0.1)',
                      border: '1px solid rgba(39,118,234,0.5)',
                      color: '#2776ea',
                    }}
                  >
                    <CheckCircle2 size={32} className="animate-pulse" />
                  </div>
                  <h3
                    className="font-display text-3xl font-bold mb-4"
                    style={{ color: 'var(--foreground)' }}
                  >
                    Message Received!
                  </h3>
                  <p
                    className="text-sm leading-relaxed max-w-md mx-auto mb-10"
                    style={{ color: 'var(--muted-foreground)', lineHeight: '1.8' }}
                  >
                    Thank you,{' '}
                    <span className="text-[var(--foreground)] font-bold">{formData.name}</span>.
                    We've received your message. Our team will review your inquiry and contact you
                    at <span className="text-[#2776ea] font-mono-z">{formData.email}</span> soon.
                  </p>
                  <button
                    onClick={() => {
                      // Reload or reset form? We can just reset form data but state is bound to useLeadSubmit.
                      // The hook doesn't have a reset. The easiest way is to reload.
                      window.location.reload();
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-mono-z text-[0.65rem] uppercase tracking-widest border transition-colors hover:bg-muted"
                    style={{ border: '1px solid rgba(39,118,234,0.3)', color: '#2776ea' }}
                  >
                    Submit Another Inquiry <ArrowRight size={12} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ═══ SIDEBAR COL */}
          <div className="lg:col-span-5 space-y-6">
            {(
              pageData?.content_json?.offices || [
                {
                  name: 'Dhaka, BD (HQ)',
                  address:
                    '4th Floor, 41/16 AB, Zohuri Mohollah, Mohammadpur, Dhaka-1207, Bangladesh',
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
              ]
            ).map((office: any, idx: number) => {
              const status = getOfficeStatus(office.timezone_offset ?? 6);
              return (
                <TiltCard
                  key={idx}
                  className="rounded-2xl p-6 relative overflow-hidden transition-all duration-300"
                  style={{
                    background: 'var(--card)',
                    border: '1px solid var(--border)',
                    backdropFilter: 'blur(14px)',
                  }}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-2.5">
                      <MapPin size={16} style={{ color: '#2776ea' }} />
                      <h3
                        className="font-display text-lg font-bold"
                        style={{ color: 'var(--foreground)' }}
                      >
                        {office.name || office.city}
                      </h3>
                    </div>
                    <div
                      className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono-z text-[0.52rem] uppercase tracking-wide"
                      style={{
                        background: `${status.color}15`,
                        color: status.color,
                        border: `1px solid ${status.color}30`,
                      }}
                    >
                      <div
                        className="w-1 h-1 rounded-full animate-ping"
                        style={{ background: status.color }}
                      />
                      {status.status}
                    </div>
                  </div>
                  <p
                    className="text-xs leading-relaxed mb-4"
                    style={{ color: 'var(--muted-foreground)' }}
                  >
                    {office.address}
                  </p>
                  <div
                    className="pt-4 border-t space-y-2 text-xs"
                    style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
                  >
                    <div className="flex items-center gap-2">
                      <Clock size={12} /> {office.hours || office.timezone}
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail size={12} /> {office.email}
                    </div>
                    <div className="flex items-center gap-2 text-xs" style={{ color: '#2776ea' }}>
                      <span>{status.desc}</span>
                    </div>
                  </div>
                </TiltCard>
              );
            })}

            {/* General Contact Info */}
            <div
              className="rounded-2xl p-6 space-y-4"
              style={{ background: 'rgba(39,118,234,0.03)', border: '1px solid var(--border)' }}
            >
              <h4
                className="font-mono-z text-[0.58rem] uppercase tracking-[0.2em]"
                style={{ color: '#2776ea' }}
              >
                Direct Inquiries
              </h4>
              <div className="space-y-2 text-xs" style={{ color: 'var(--muted-foreground)' }}>
                <div className="flex items-center gap-2.5">
                  <Phone size={13} style={{ color: '#2776ea' }} />
                  <a
                    href={`tel:${(pageData?.content_json?.direct?.phone || '+8801701754390').replace(/\s+/g, '')}`}
                    className="hover:text-primary transition-colors"
                  >
                    {pageData?.content_json?.direct?.phone || '+880 1701-754390'}
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail size={13} style={{ color: '#2776ea' }} />
                  <a
                    href={`mailto:${pageData?.content_json?.direct?.email || 'hello@zaynco.com'}`}
                    className="hover:text-primary transition-colors"
                  >
                    {pageData?.content_json?.direct?.email || 'hello@zaynco.com'}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
