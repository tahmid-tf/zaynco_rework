import { useState, useEffect, useRef, createContext, useContext, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';
import { Turnstile } from './Turnstile';
import { useLeadSubmit } from '../lib/useLeadSubmit';
import { fetchPublicJson } from '../lib/publicData';
import './LeadDrawer.css';

interface LeadDrawerContextType {
  isOpen: boolean;
  initialService: string;
  openLeadDrawer: (service?: string) => void;
  closeLeadDrawer: () => void;
}

const LeadDrawerContext = createContext<LeadDrawerContextType>({
  isOpen: false,
  initialService: '',
  openLeadDrawer: () => {},
  closeLeadDrawer: () => {},
});

export const useLeadDrawer = () => useContext(LeadDrawerContext);

export function LeadDrawerProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [initialService, setInitialService] = useState('');

  const openLeadDrawer = (service?: string) => {
    if (service) setInitialService(service);
    setIsOpen(true);
  };

  const closeLeadDrawer = () => {
    setIsOpen(false);
  };

  useEffect(() => {
    const handleEvent = (e: Event) => {
      const customEvent = e as CustomEvent;
      openLeadDrawer(customEvent.detail?.service);
    };
    window.addEventListener('open-lead-drawer', handleEvent);
    return () => window.removeEventListener('open-lead-drawer', handleEvent);
  }, []);

  return (
    <LeadDrawerContext.Provider value={{ isOpen, initialService, openLeadDrawer, closeLeadDrawer }}>
      {children}
      <LeadDrawerModal isOpen={isOpen} onClose={closeLeadDrawer} defaultService={initialService} />
    </LeadDrawerContext.Provider>
  );
}

function LeadDrawerModal({
  isOpen,
  onClose,
  defaultService,
}: {
  isOpen: boolean;
  onClose: () => void;
  defaultService?: string;
}) {
  const { state, submit, reset } = useLeadSubmit();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [service, setService] = useState(defaultService || 'Web Development');
  const [budget, setBudget] = useState('$5k–10k');
  const [message, setMessage] = useState('');
  const [token, setToken] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [turnstileSiteKey, setTurnstileSiteKey] = useState('');

  useEffect(() => {
    if (defaultService) setService(defaultService);
  }, [defaultService]);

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

  // Reopening after a sent inquiry starts a fresh form instead of the old confirmation.
  useEffect(() => {
    if (!isOpen || state !== 'success') return;
    reset();
    setName('');
    setEmail('');
    setCompany('');
    setMessage('');
    // Only react to the drawer opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const firstFieldRef = useRef<HTMLInputElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Escape closes the drawer, the page behind it stops scrolling, and focus moves into the form.
  useEffect(() => {
    if (!isOpen) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    const focusTimer = window.setTimeout(() => firstFieldRef.current?.focus(), 80);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submit({
      source: 'lead-drawer',
      name,
      email,
      company,
      service,
      budget,
      message,
      consent: true,
      token,
      website: honeypot,
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="zayn-light-layout lead-drawer">
          <motion.div
            className="lead-drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.div
            className="lead-drawer-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-drawer-title"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <header className="lead-drawer-header">
              <div>
                <p className="home-kicker">Direct consultation</p>
                <h2 id="lead-drawer-title">Start your project</h2>
                <p className="lead-drawer-intro">
                  Share a few details and an engineer will reply within 24 hours.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="lead-drawer-close"
                aria-label="Close project form"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </header>

            <div className="lead-drawer-body">
              {state === 'success' ? (
                <div className="lead-drawer-success" role="status">
                  <span className="lead-drawer-success-icon">
                    <CheckCircle2 size={30} aria-hidden="true" />
                  </span>
                  <h3>Inquiry received</h3>
                  <p>
                    Thank you, {name || 'there'}. Our engineering team will review your specs and
                    contact you within 24 hours.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="home-button home-button-accent"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="home-contact-form lead-drawer-form">
                  <label>
                    Full name
                    <input
                      ref={firstFieldRef}
                      type="text"
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Alex Morgan"
                    />
                  </label>

                  <label>
                    Work email
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@company.com"
                    />
                  </label>

                  <div className="home-form-row">
                    <label>
                      Company <span>(optional)</span>
                      <input
                        type="text"
                        autoComplete="organization"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Company Inc."
                      />
                    </label>
                    <label>
                      Estimated budget
                      <select value={budget} onChange={(e) => setBudget(e.target.value)}>
                        <option value="Under $2,000">Under $2,000</option>
                        <option value="$2k–5k">$2,000 – $5,000</option>
                        <option value="$5k–10k">$5,000 – $10,000</option>
                        <option value="$10k–25k">$10,000 – $25,000</option>
                        <option value="$25k+">$25,000+</option>
                      </select>
                    </label>
                  </div>

                  <label>
                    Primary capability required
                    <select value={service} onChange={(e) => setService(e.target.value)}>
                      <option value="Web Development">Web Platforms & Engineering</option>
                      <option value="Mobile Apps">Mobile App Development</option>
                      <option value="Industrial IoT">Industrial IoT & Energy</option>
                      <option value="DPP Europe">Digital Product Passport (DPP)</option>
                      <option value="Performance Marketing">Digital Marketing & SEO</option>
                    </select>
                  </label>

                  <label>
                    Project details <span>(optional)</span>
                    <textarea
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Briefly describe your objectives, target audience, or requirements..."
                    />
                  </label>

                  {/* Honeypot anti-spam */}
                  <input
                    type="text"
                    name="website"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    className="home-honeypot"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                  />

                  {turnstileSiteKey && <Turnstile siteKey={turnstileSiteKey} onToken={setToken} />}

                  {state === 'error' && (
                    <p className="home-form-error" role="alert">
                      Failed to submit inquiry. Please check required fields and try again.
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={state === 'submitting'}
                    className="home-button home-button-accent lead-drawer-submit"
                  >
                    {state === 'submitting' ? (
                      <>
                        <span className="lead-drawer-spinner" aria-hidden="true" /> Sending…
                      </>
                    ) : (
                      <>
                        Submit project brief
                        <ArrowRight className="home-action-arrow" size={18} aria-hidden="true" />
                      </>
                    )}
                  </button>

                  <p className="lead-drawer-note">
                    <ShieldCheck size={16} aria-hidden="true" /> Strictly confidential. NDA signed
                    upon request.
                  </p>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
