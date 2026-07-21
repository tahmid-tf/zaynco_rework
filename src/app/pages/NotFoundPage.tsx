import { Link } from 'react-router';
import { motion } from 'motion/react';
import { Home, Search, ArrowRight, Layers, Phone } from 'lucide-react';
import { SEO } from '../components/seo/SEO';

const QUICK_LINKS = [
  { to: '/', label: 'Home', icon: Home, desc: 'Back to homepage' },
  { to: '/services', label: 'Services', icon: Layers, desc: 'What we offer' },
  { to: '/contact', label: 'Contact', icon: Phone, desc: 'Get in touch' },
];

export function NotFoundPage() {
  return (
    <>
      <SEO
        title="404 — Page Not Found"
        description="The page you're looking for doesn't exist. Explore our services or get back to the Zaynco homepage."
        robots="noindex, nofollow"
        canonicalPath="/404"
      />

      <div
        className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden px-6 py-20"
        style={{ background: 'var(--background)' }}
      >
        {/* Ambient glow orbs */}
        <div
          className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[120px] pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(39,118,234,0.12) 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full blur-[100px] pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(0,232,255,0.07) 0%, transparent 70%)',
          }}
        />

        <div className="relative z-10 flex flex-col items-center text-center max-w-2xl w-full">
          {/* Glassy badge */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8 flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold backdrop-blur-sm"
            style={{
              background: 'rgba(39,118,234,0.12)',
              border: '1px solid rgba(39,118,234,0.25)',
              color: '#2776ea',
            }}
          >
            <Search size={11} />
            Error 404 · Page Not Found
          </motion.div>

          {/* 404 number */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, type: 'spring', stiffness: 120 }}
            className="font-mono-z font-extrabold leading-none select-none mb-6"
            style={{
              fontSize: 'clamp(5rem, 20vw, 10rem)',
              background: 'linear-gradient(135deg, #2776ea 0%, #00E8FF 50%, #7c3aed 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              filter: 'drop-shadow(0 0 40px rgba(39,118,234,0.35))',
            }}
          >
            404
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="font-display text-3xl md:text-4xl font-bold mb-4"
            style={{ color: 'var(--foreground)' }}
          >
            This page went off the grid
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="text-base mb-12 max-w-md leading-relaxed"
            style={{ color: 'var(--muted-foreground)' }}
          >
            The page you're looking for has moved, been deleted, or never existed. Let's get you
            somewhere useful.
          </motion.p>

          {/* Quick links grid */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full mb-10"
          >
            {QUICK_LINKS.map(({ to, label, icon: Icon, desc }) => (
              <Link
                key={to}
                to={to}
                className="group flex flex-col items-center gap-2 p-5 rounded-2xl text-center transition-all duration-300"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.07)',
                  backdropFilter: 'blur(12px)',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(39,118,234,0.08)';
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(39,118,234,0.3)';
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.03)';
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.07)';
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-1"
                  style={{ background: 'rgba(39,118,234,0.15)' }}
                >
                  <Icon size={18} style={{ color: '#2776ea' }} />
                </div>
                <p
                  className="font-display font-semibold text-sm"
                  style={{ color: 'var(--foreground)' }}
                >
                  {label}
                </p>
                <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                  {desc}
                </p>
              </Link>
            ))}
          </motion.div>

          {/* CTA button */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55, duration: 0.4 }}
          >
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-display font-semibold text-sm transition-all duration-300 hover:gap-3 hover:shadow-[0_8px_40px_rgba(39,118,234,0.5)]"
              style={{
                background: 'linear-gradient(135deg, #2776ea, #00317a)',
                color: '#fff',
                boxShadow: '0 8px 30px rgba(39,118,234,0.35)',
              }}
            >
              Take me home <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>

        {/* Bottom brand mark */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="absolute bottom-8 text-xs"
          style={{ color: 'rgba(255,255,255,0.2)' }}
        >
          © {new Date().getFullYear()} Zaynco. All rights reserved.
        </motion.p>
      </div>
    </>
  );
}
