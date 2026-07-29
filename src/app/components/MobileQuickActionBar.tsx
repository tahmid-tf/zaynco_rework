import { Link } from 'react-router';
import { Phone, FileText, Send, Sparkles } from 'lucide-react';
import { useLeadDrawer } from './LeadDrawer';

export function MobileQuickActionBar() {
  const { openLeadDrawer } = useLeadDrawer();

  return (
    <div className="md:hidden fixed bottom-4 left-4 right-4 z-40 pointer-events-none">
      <div
        className="pointer-events-auto max-w-sm mx-auto flex items-center justify-around p-2 rounded-full border shadow-2xl backdrop-blur-xl transition-all duration-300"
        style={{
          background: 'rgba(6, 8, 15, 0.85)',
          borderColor: 'rgba(39, 118, 234, 0.35)',
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.5), 0 0 20px rgba(39, 118, 234, 0.25)',
        }}
      >
        {/* Call Us */}
        <a
          href="tel:+8801828308304"
          className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-full text-white/80 hover:text-white transition-colors"
          aria-label="Call Zaynco Solution"
        >
          <Phone size={17} className="text-[#00E8FF]" />
          <span className="font-mono-z text-[0.6rem] uppercase tracking-wider font-medium">Call</span>
        </a>

        <div className="w-[1px] h-6 bg-white/10" />

        {/* Project Brief */}
        <Link
          to="/brief"
          className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-full text-white/80 hover:text-white transition-colors"
          aria-label="Start Project Brief"
        >
          <FileText size={17} className="text-[#8B5CF6]" />
          <span className="font-mono-z text-[0.6rem] uppercase tracking-wider font-medium">Brief</span>
        </Link>

        <div className="w-[1px] h-6 bg-white/10" />

        {/* Quick Lead Drawer CTA */}
        <button
          onClick={() => openLeadDrawer('General Quote')}
          className="flex items-center gap-2 px-4 py-2 rounded-full font-display text-xs font-semibold text-white transition-all duration-300 hover:scale-105 active:scale-95"
          style={{
            background: 'linear-gradient(135deg, #2776ea 0%, #00317a 100%)',
            boxShadow: '0 0 16px rgba(39, 118, 234, 0.4)',
          }}
        >
          <Sparkles size={13} className="text-[#00E8FF]" />
          <span>Get Quote</span>
        </button>
      </div>
    </div>
  );
}
