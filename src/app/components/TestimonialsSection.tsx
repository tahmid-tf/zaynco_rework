import { useEffect, useState } from 'react';
import { Pause, Play, Quote, Star } from 'lucide-react';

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
  const accent = item.accent || '#2776ea';

  return (
    <article
      className="home-testimonial-card w-[320px] sm:w-[410px] p-6 sm:p-7 rounded-2xl relative overflow-hidden flex-shrink-0 flex flex-col justify-between group transition-all duration-300"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
      }}
    >
      {/* Top accent hairline */}
      <div
        className="absolute top-0 inset-x-0 h-[2px] opacity-50 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          background: `linear-gradient(90deg, transparent, ${accent}, #00E8FF, transparent)`,
        }}
      />

      {/* Interactive hover spotlight */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          background: `radial-gradient(320px circle at var(--mx, 50%) var(--my, 30%), ${accent}22, transparent 55%)`,
        }}
      />

      {/* Subtle quote watermark */}
      <div
        className="absolute top-5 right-6 opacity-[0.07] group-hover:opacity-[0.14] transition-opacity duration-300 pointer-events-none"
        aria-hidden="true"
      >
        <Quote size={40} style={{ color: accent }} />
      </div>

      <div className="relative z-10">
        {item.rating > 0 && (
          <div
            className="flex items-center gap-1 mb-4"
            role="img"
            aria-label={`${item.rating} out of 5 stars`}
          >
            {Array.from({ length: 5 }, (_, star) => (
              <Star
                key={star}
                size={14}
                fill={star < item.rating ? '#F59E0B' : 'none'}
                style={{
                  color: star < item.rating ? '#F59E0B' : 'rgba(170, 187, 215, 0.3)',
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
        style={{ borderTop: '1px solid rgba(38, 54, 83, 0.85)' }}
      >
        {item.avatar ? (
          <img
            src={item.avatar}
            alt={item.author}
            loading="lazy"
            decoding="async"
            width="40"
            height="40"
            className="w-10 h-10 rounded-full object-cover flex-shrink-0 border"
            style={{ borderColor: `${accent}45` }}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <div
            className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center font-display text-sm font-bold border"
            style={{
              background: `${accent}20`,
              color: '#78b5ff',
              borderColor: `${accent}45`,
            }}
            aria-hidden="true"
          >
            {item.author?.[0]?.toUpperCase() || '?'}
          </div>
        )}
        <div className="min-w-0">
          <strong className="block text-sm font-semibold text-[#f3f7ff] truncate">
            {item.author}
          </strong>
          <span className="block text-xs text-[#aabbd7] truncate mt-0.5">
            {[item.role, item.company].filter(Boolean).join(' · ')}
          </span>
        </div>
      </div>

      {/* Hover inset border glow */}
      <div
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          boxShadow: `inset 0 0 0 1.5px ${accent}55`,
        }}
      />
    </article>
  );
}

export function TestimonialsSection() {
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
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[720px] h-[280px] rounded-full opacity-20 blur-3xl pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(39,118,234,0.45) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="home-wrap relative z-10">
        <div className="home-section-head items-end">
          <div>
            <p className="home-kicker">Client Feedback</p>
            <h2 id="home-testimonials-title">In our clients’ words.</h2>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <p className="text-[var(--home-muted-on-dark)] text-sm sm:text-base leading-relaxed">
              Verified perspectives from founders and engineering leaders we partner with worldwide.
            </p>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              aria-label={paused ? 'Resume client feedback carousel' : 'Pause client feedback carousel'}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-mono-z uppercase tracking-wider flex-shrink-0 cursor-pointer transition-colors duration-200 hover:border-[#78b5ff]"
              style={{
                background: 'rgba(17, 26, 41, 0.9)',
                border: '1px solid var(--home-line-on-dark)',
                color: '#dce7fc',
              }}
            >
              {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
              {paused ? 'Play' : 'Pause'}
            </button>
          </div>
        </div>
      </div>

      {/* Dual-row opposing marquee with edge fades */}
      <div
        className={`relative w-full space-y-6 overflow-hidden${paused ? ' home-testimonials-paused' : ''}`}
      >
        <div
          className="absolute inset-y-0 left-0 w-10 sm:w-28 pointer-events-none z-10"
          style={{
            background: 'linear-gradient(to right, var(--home-ink) 0%, transparent 100%)',
          }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-y-0 right-0 w-10 sm:w-28 pointer-events-none z-10"
          style={{
            background: 'linear-gradient(to left, var(--home-ink) 0%, transparent 100%)',
          }}
          aria-hidden="true"
        />

        <div className="marquee-container w-full overflow-hidden flex">
          <div className="marquee-track-ltr home-testimonials-track items-stretch">
            {row1Items.map((item, idx) => (
              <TestimonialCard key={`${item.id}-r1-${idx}`} item={item} />
            ))}
          </div>
        </div>

        <div className="marquee-container w-full overflow-hidden flex">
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
