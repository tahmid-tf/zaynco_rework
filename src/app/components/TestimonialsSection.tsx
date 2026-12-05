import { useEffect, useState, type RefCallback } from 'react';
import { Pause, Play, Star } from 'lucide-react';

interface Testimonial {
  id: string;
  author: string;
  role: string;
  company: string;
  avatar: string;
  body: string;
  rating: number;
  accent?: string;
}

function TestimonialCard({ item }: { item: Testimonial }) {
  return (
    <article className="home-testimonial-card w-[320px] sm:w-[410px] p-6 sm:p-7 home-rounded relative overflow-hidden flex-shrink-0 flex flex-col justify-between group">
      <div className="relative z-10">
        {item.rating > 0 && (
          <div
            className="home-testimonial-stars flex items-center gap-1 mb-4"
            role="img"
            aria-label={`${item.rating} out of 5 stars`}
          >
            {Array.from({ length: 5 }, (_, star) => (
              <Star
                key={star}
                size={14}
                fill={star < item.rating ? '#9c650b' : 'none'}
                style={{
                  color: star < item.rating ? '#9c650b' : '#9ca6b4',
                }}
                aria-hidden="true"
              />
            ))}
          </div>
        )}

        <blockquote className="m-0">
          <p className="home-testimonial-quote">“{item.body}”</p>
        </blockquote>
      </div>

      <div
        className="relative z-10 flex items-center gap-3 mt-6 pt-4"
        style={{ borderTop: '1px solid var(--home-rule, var(--home-line))' }}
      >
        {item.avatar ? (
          <img
            src={item.avatar}
            alt={item.author}
            loading="lazy"
            decoding="async"
            width="40"
            height="40"
            className="home-testimonial-avatar w-10 h-10 rounded-full object-cover flex-shrink-0 border"
            style={{ borderColor: 'var(--home-line)' }}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <div
            className="home-testimonial-avatar w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center font-display text-sm font-bold border"
            style={{
              background: 'var(--home-paper-alt)',
              color: 'var(--home-accent-text)',
              borderColor: 'var(--home-line)',
            }}
            aria-hidden="true"
          >
            {item.author?.[0]?.toUpperCase() || '?'}
          </div>
        )}
        <div className="min-w-0">
          <strong className="block text-sm font-semibold text-[var(--home-text)] truncate">
            {item.author}
          </strong>
          <span className="block text-xs text-[var(--home-muted)] truncate mt-0.5">
            {[item.role, item.company].filter(Boolean).join(' · ')}
          </span>
        </div>
      </div>
    </article>
  );
}

export function TestimonialsSection({ entranceRef }: { entranceRef?: RefCallback<HTMLElement> }) {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/testimonials', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setItems(data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) console.error('Failed to load testimonials:', error);
      });
    return () => controller.abort();
  }, []);

  if (items.length === 0) return null;

  const set1 = items.filter((_, idx) => idx % 2 === 0);
  const set2 = items.filter((_, idx) => idx % 2 !== 0);
  const baseRow1 = set1.length > 0 ? set1 : items;
  const baseRow2 = set2.length > 0 ? set2 : items;

  // Exactly 2x duplication aligns -50% keyframe seamlessly
  const row1Items = [...baseRow1, ...baseRow1];
  const row2Items = [...baseRow2, ...baseRow2];

  return (
    <section
      className="home-section home-testimonials relative overflow-hidden"
      aria-labelledby="home-testimonials-title"
    >
      {/* Subtle ambient glow */}

      <div className="home-wrap relative z-10">
        <div ref={entranceRef} className="home-section-head items-end">
          <div>
            <p className="home-kicker">Client Feedback</p>
            <h2 id="home-testimonials-title">In our clients’ words.</h2>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <p className="text-[var(--home-muted)] text-sm sm:text-base leading-relaxed">
              Verified perspectives from founders and engineering leaders we partner with worldwide.
            </p>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              aria-label={
                paused ? 'Resume client feedback carousel' : 'Pause client feedback carousel'
              }
              className="inline-flex items-center gap-2 px-3.5 py-2 home-rounded text-xs font-mono-z uppercase tracking-wider flex-shrink-0 cursor-pointer transition-colors duration-200 border border-[var(--home-line)] hover:border-[var(--home-blue)]"
              style={{
                background: 'var(--home-paper)',
                color: 'var(--home-text)',
              }}
            >
              {paused ? (
                <Play size={13} aria-hidden="true" />
              ) : (
                <Pause size={13} aria-hidden="true" />
              )}
              {paused ? 'Play' : 'Pause'}
            </button>
          </div>
        </div>
      </div>

      {/* Dual-row opposing marquee */}
      <div className={`relative w-full space-y-5${paused ? ' home-testimonials-paused' : ''}`}>
        <div className="marquee-container home-testimonials-row">
          <div className="marquee-track-ltr home-testimonials-track items-stretch">
            {row1Items.map((item, idx) => (
              <TestimonialCard key={`${item.id}-r1-${idx}`} item={item} />
            ))}
          </div>
        </div>

        <div className="marquee-container home-testimonials-row">
          <div className="marquee-track-rtl home-testimonials-track items-stretch">
            {row2Items.map((item, idx) => (
              <TestimonialCard key={`${item.id}-r2-${idx}`} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
