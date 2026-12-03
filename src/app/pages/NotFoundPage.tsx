import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Home, Layers, Phone } from 'lucide-react';
import logo from '../../assets/zaynco-llc-logo.png';
import { SEO } from '../components/seo/SEO';
import './NotFoundPage.css';

const QUICK_LINKS = [
  { to: '/', label: 'Home', icon: Home, desc: 'Back to homepage' },
  { to: '/services', label: 'Services', icon: Layers, desc: 'What we offer' },
  { to: '/contact', label: 'Contact', icon: Phone, desc: 'Get in touch' },
];

export function NotFoundPage() {
  const reduceMotion = useReducedMotion();
  const main = useRef<HTMLElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="zayn-light-layout not-found-page">
      <SEO
        title="404 — Page Not Found"
        description="The page you're looking for doesn't exist. Explore our services or get back to the Zaynco homepage."
        robots="noindex, nofollow"
        canonicalPath="/404"
      />

      <header className="not-found-header">
        <div className="home-wrap">
          <img src={logo} width={104} height={24} alt="Zaynco" />
        </div>
      </header>

      <main
        className="home-wrap not-found-main"
        tabIndex={-1}
        ref={main}
        aria-labelledby="not-found-title"
      >
        <motion.div
          className="not-found-number"
          aria-hidden="true"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 135, damping: 18 }}
        >
          404
        </motion.div>
        <motion.h1
          id="not-found-title"
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.13, duration: 0.42 }}
        >
          Page not found
        </motion.h1>
        <motion.p
          className="not-found-copy"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.23, duration: 0.42 }}
        >
          The page you’re looking for may have moved, or the address may be incorrect.
        </motion.p>
        <motion.div
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.32, duration: 0.4 }}
        >
          <Link to="/" className="home-button home-button-accent">
            Take me home <ArrowRight className="home-action-arrow" size={17} aria-hidden="true" />
          </Link>
        </motion.div>

        <motion.nav
          className="not-found-links"
          aria-label="Quick links"
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.48 }}
        >
          {QUICK_LINKS.map(({ to, label, icon: Icon, desc }) => (
            <Link key={to} to={to} className="not-found-link home-rounded">
              <span className="home-icon-tile" aria-hidden="true">
                <Icon size={18} />
              </span>
              <span>
                <strong>{label}</strong>
                <span>{desc}</span>
              </span>
              <ArrowRight size={16} className="home-action-arrow" aria-hidden="true" />
            </Link>
          ))}
        </motion.nav>
      </main>

      <motion.footer
        className="not-found-footer"
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.55, duration: 0.4 }}
      >
        <p className="home-wrap">© {new Date().getFullYear()} Zaynco. All rights reserved.</p>
      </motion.footer>
    </div>
  );
}
