import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Phone, FileText, Sparkles } from 'lucide-react';
import { useLeadDrawer } from './LeadDrawer';
import { fetchPublicJson } from '../lib/publicData';

export function MobileQuickActionBar() {
  const { openLeadDrawer } = useLeadDrawer();
  const location = useLocation();
  const [settings, setSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchPublicJson<any>('/api/settings')
      .then((data) => {
        if (data && typeof data === 'object') setSettings(data as Record<string, string>);
      })
      .catch((err) => console.error(err));
  }, []);

  const phone = settings.contactPhone || '+8801701754390';
  const cleanPhone = phone.replace(/[^0-9+]/g, '');
  const whatsappNum = (settings.whatsappNumber || cleanPhone).replace(/[^0-9]/g, '');
  const whatsappMsg = encodeURIComponent(
    settings.whatsappPrefillMessage ||
      'Hello Zaynco Solution, I would like to inquire about your services.',
  );
  const whatsappUrl = `https://wa.me/${whatsappNum}?text=${whatsappMsg}`;

  // Facebook messenger link
  const messengerUrl = settings.socialMessenger || 'https://m.me/zayncosolution';

  // Do not show on admin routes or onboarding
  if (
    location.pathname.startsWith('/bossman') ||
    location.pathname.startsWith('/admin') ||
    location.pathname === '/onboarding'
  ) {
    return null;
  }

  return (
    <div className="md:hidden fixed bottom-3 left-2.5 right-2.5 z-40 pointer-events-none pb-[env(safe-area-inset-bottom,0px)]">
      <div
        className="home-quick-actions-panel pointer-events-auto max-w-md mx-auto flex items-center justify-between p-1.5 rounded-[2rem] border shadow-2xl backdrop-blur-2xl transition-all duration-300"
        style={{
          background: 'rgba(6, 8, 15, 0.92)',
          borderColor: 'rgba(255, 255, 255, 0.12)',
          boxShadow: '0 16px 40px rgba(0, 0, 0, 0.6), 0 0 24px rgba(39, 118, 234, 0.25)',
        }}
      >
        {/* Call Icon Button */}
        <a
          href={`tel:${cleanPhone}`}
          className="flex-1 flex flex-col items-center justify-center py-1 rounded-2xl transition-all duration-200 hover:bg-white/10 active:scale-90 text-white/80 hover:text-white"
          aria-label="Call Zaynco Solution"
        >
          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-blue-500/20 text-[#00E8FF] mb-0.5 shadow-sm">
            <Phone size={15} />
          </div>
          <span className="font-mono-z text-[0.55rem] font-medium tracking-tight">Call</span>
        </a>

        {/* WhatsApp Icon Button */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 flex flex-col items-center justify-center py-1 rounded-2xl transition-all duration-200 hover:bg-white/10 active:scale-90 text-white/80 hover:text-white"
          aria-label="Chat on WhatsApp"
        >
          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-emerald-500/25 text-[#25D366] mb-0.5 shadow-sm">
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M12.012 2c-5.506 0-9.989 4.478-9.99 9.984 0 1.764.459 3.486 1.333 5.002L2 22l5.127-1.342a9.972 9.972 0 0 0 4.882 1.28h.003c5.505 0 9.987-4.478 9.988-9.985.001-2.666-1.033-5.172-2.918-7.058A9.929 9.929 0 0 0 12.012 2zm5.82 14.173c-.244.688-1.42 1.314-1.961 1.399-.504.078-1.157.111-3.32-.782a12.05 12.05 0 0 1-4.81-4.226c-.347-.577-1.157-1.654-1.157-3.155 0-1.501.785-2.24 1.062-2.545.244-.267.533-.333.712-.333.178 0 .356.002.511.009.167.008.389-.063.608.463.222.534.756 1.847.822 1.98.067.133.111.289.022.467-.089.178-.133.289-.267.444-.133.156-.28.348-.4.467-.133.133-.272.278-.117.545.156.267.69 1.138 1.482 1.844 1.018.908 1.877 1.19 2.144 1.323.267.133.422.111.578-.067.156-.178.667-.778.845-1.045.178-.267.356-.222.6-.133.244.089 1.556.734 1.822.867.267.133.444.2.511.311.067.111.067.644-.177 1.332z" />
            </svg>
          </div>
          <span className="font-mono-z text-[0.55rem] font-medium tracking-tight">WhatsApp</span>
        </a>

        {/* Messenger Icon Button */}
        <a
          href={messengerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 flex flex-col items-center justify-center py-1 rounded-2xl transition-all duration-200 hover:bg-white/10 active:scale-90 text-white/80 hover:text-white"
          aria-label="Message on Facebook Messenger"
        >
          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-blue-600/25 text-[#0084FF] mb-0.5 shadow-sm">
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M12 2C6.477 2 2 6.145 2 11.258c0 2.91 1.45 5.51 3.717 7.186V22l3.525-1.936c.885.246 1.824.38 2.758.38 5.523 0 10-4.145 10-9.258C22 6.145 17.523 2 12 2zm1.09 12.38l-2.54-2.71-4.96 2.71 5.45-5.79 2.6 2.71 4.9-2.71-5.45 5.79z" />
            </svg>
          </div>
          <span className="font-mono-z text-[0.55rem] font-medium tracking-tight">Messenger</span>
        </a>

        {/* Project Brief */}
        <Link
          to="/brief"
          className="flex-1 flex flex-col items-center justify-center py-1 rounded-2xl transition-all duration-200 hover:bg-white/10 active:scale-90 text-white/80 hover:text-white"
          aria-label="Start Project Brief"
        >
          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-purple-500/20 text-[#A855F7] mb-0.5">
            <FileText size={15} />
          </div>
          <span className="font-mono-z text-[0.55rem] font-medium tracking-tight">Brief</span>
        </Link>

        {/* Primary CTA - Get Quote */}
        <button
          onClick={() => openLeadDrawer('Mobile Quick Bar')}
          className="home-quick-quote flex items-center gap-1 px-3 py-2 rounded-full font-display text-[0.7rem] font-bold text-white transition-all duration-300 hover:scale-105 active:scale-95 shadow-md ml-0.5"
          style={{
            background:
              'var(--home-button-fill, linear-gradient(100deg,#0a3f8f,#1a56c0 52%,#1f68dc))',
            boxShadow: '0 4px 16px rgb(26 86 192 / 35%)',
          }}
        >
          <Sparkles size={12} className="text-white shrink-0" />
          <span className="whitespace-nowrap">Get Quote</span>
        </button>
      </div>
    </div>
  );
}
