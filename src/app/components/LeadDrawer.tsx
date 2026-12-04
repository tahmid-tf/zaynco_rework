import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle2, Sparkles, Shield, ArrowRight } from 'lucide-react';
import { Turnstile } from './Turnstile';
import { useLeadSubmit } from '../lib/useLeadSubmit';
import { fetchPublicJson } from '../lib/publicData';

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
  const { state, submit } = useLeadSubmit();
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
          setTurnstileSiteKey(data.turnstileSiteKey || import.meta.env.VITE_TURNSTILE_SITE_KEY || '');
        }
      })
      .catch(console.error);
  }, []);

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
        <div className="fixed inset-0 z-[9999] flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Drawer Content */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative w-full max-w-lg h-full bg-[var(--background)] border-l border-[var(--border)] shadow-2xl flex flex-col z-10 overflow-y-auto"
          >
            {/* Drawer Header */}
            <div className="p-6 md:p-8 border-b border-[var(--border)] flex items-center justify-between sticky top-0 bg-[var(--background)]/90 backdrop-blur-md z-20">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-mono-z font-bold uppercase tracking-wider mb-2">
                  <Sparkles className="w-3.5 h-3.5" /> Direct Consultation
                </div>
                <h3 className="font-display font-bold text-xl md:text-2xl text-[var(--foreground)]">
                  Start Your Project
                </h3>
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-full border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--card)] transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="p-6 md:p-8 flex-1">
              {state === 'success' ? (
                <div className="py-12 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="font-display font-bold text-2xl text-[var(--foreground)]">
                    Inquiry Received!
                  </h4>
                  <p className="text-sm text-[var(--muted-foreground)] max-w-sm mx-auto leading-relaxed">
                    Thank you, {name || 'there'}. Our engineering team will review your specs and contact you within 24 hours.
                  </p>
                  <button
                    onClick={onClose}
                    className="mt-6 px-6 py-3 rounded-xl bg-primary text-white font-bold text-sm shadow-lg shadow-primary/25 hover:opacity-90 transition-opacity"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono-z uppercase tracking-wider text-[var(--muted-foreground)]">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Alex Morgan"
                      className="w-full px-4 py-3 rounded-xl bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)] text-sm focus:outline-none focus:border-primary transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono-z uppercase tracking-wider text-[var(--muted-foreground)]">
                      Work Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@company.com"
                      className="w-full px-4 py-3 rounded-xl bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)] text-sm focus:outline-none focus:border-primary transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono-z uppercase tracking-wider text-[var(--muted-foreground)]">
                        Company Name
                      </label>
                      <input
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Company Inc."
                        className="w-full px-4 py-3 rounded-xl bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)] text-sm focus:outline-none focus:border-primary transition-colors"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono-z uppercase tracking-wider text-[var(--muted-foreground)]">
                        Est. Budget
                      </label>
                      <select
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)] text-sm focus:outline-none focus:border-primary transition-colors"
                      >
                        <option value="Under $2,000">Under $2,000</option>
                        <option value="$2k–5k">$2,000 – $5,000</option>
                        <option value="$5k–10k">$5,000 – $10,000</option>
                        <option value="$10k–25k">$10,000 – $25,000</option>
                        <option value="$25k+">$25,000+</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono-z uppercase tracking-wider text-[var(--muted-foreground)]">
                      Primary Capability Required
                    </label>
                    <select
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)] text-sm focus:outline-none focus:border-primary transition-colors"
                    >
                      <option value="Web Development">Web Platforms & Engineering</option>
                      <option value="Mobile Apps">Mobile App Development</option>
                      <option value="Industrial IoT">Industrial IoT & Energy</option>
                      <option value="DPP Europe">Digital Product Passport (DPP)</option>
                      <option value="Performance Marketing">Digital Marketing & SEO</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono-z uppercase tracking-wider text-[var(--muted-foreground)]">
                      Project Details / Goals
                    </label>
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Briefly describe your objectives, target audience, or requirements..."
                      className="w-full px-4 py-3 rounded-xl bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)] text-sm focus:outline-none focus:border-primary transition-colors resize-none"
                    />
                  </div>

                  {/* Honeypot anti-spam */}
                  <input
                    type="text"
                    name="website"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    style={{ display: 'none' }}
                    tabIndex={-1}
                    autoComplete="off"
                  />

                  {turnstileSiteKey && (
                    <div className="pt-2">
                      <Turnstile siteKey={turnstileSiteKey} onToken={setToken} />
                    </div>
                  )}

                  {state === 'error' && (
                    <p className="text-xs text-rose-400 bg-rose-500/10 p-3 rounded-lg border border-rose-500/20">
                      Failed to submit inquiry. Please check required fields and try again.
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={state === 'submitting'}
                    className="w-full py-4 rounded-xl bg-primary text-white font-display font-bold text-sm tracking-wide shadow-xl shadow-primary/25 hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {state === 'submitting' ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        Submit Project Brief <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <p className="text-[0.72rem] text-center text-[var(--muted-foreground)] flex items-center justify-center gap-1.5 pt-1">
                    <Shield className="w-3.5 h-3.5 text-primary" /> Strictly confidential. NDA signed upon request.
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
