import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Star, Quote } from 'lucide-react';
import { SectionLabel } from '../_shared';

interface Testimonial {
  id: string;
  author: string;
  role: string;
  company: string;
  avatar: string;
  body: string;
  rating: number;
  accent: string;
}

export function TestimonialsSection() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/testimonials')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setItems(data as Testimonial[]))
      .catch((err) => console.error('Failed to load testimonials:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-24 max-w-7xl mx-auto px-5 lg:px-8 text-center">
        <div className="h-6 w-24 bg-white/5 rounded-full animate-pulse mx-auto mb-4" />
        <div className="h-10 w-64 bg-white/5 rounded-lg animate-pulse mx-auto mb-16" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-64 bg-white/5 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) return null;

  // Split testimonials into two sets for the two marquee rows
  const set1 = items.filter((_, idx) => idx % 2 === 0);
  const set2 = items.filter((_, idx) => idx % 2 !== 0);

  // Duplicate items in each row to ensure smooth infinite loop without blanks
  const getDuplicatedItems = (list: Testimonial[]) => {
    if (list.length === 0) return [];
    // Ensure we have at least 10 items in the loop list to avoid gaps
    const repeats = Math.max(2, Math.ceil(12 / list.length));
    const result: Testimonial[] = [];
    for (let i = 0; i < repeats; i++) {
      result.push(...list);
    }
    return result;
  };

  const row1Items = getDuplicatedItems(set1);
  const row2Items = getDuplicatedItems(set2.length > 0 ? set2 : set1);

  const TestimonialCard = ({ item }: { item: Testimonial }) => {
    return (
      <div
        className="w-[320px] sm:w-[400px] p-6 sm:p-8 rounded-2xl transition-all duration-300 group overflow-hidden flex-shrink-0 relative select-none"
        style={{
          background: 'var(--card, #0D1117)',
          border: '1px solid var(--border, rgba(255,255,255,0.06))',
        }}
      >
        {/* Glow effect on hover */}
        <div
          className="absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{
            background: `radial-gradient(300px circle at var(--x, 50%) var(--y, 50%), ${item.accent}12, transparent 50%)`,
            border: `1px solid ${item.accent}25`,
          }}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            e.currentTarget.style.setProperty('--x', `${x}px`);
            e.currentTarget.style.setProperty('--y', `${y}px`);
          }}
        />

        {/* Quote Symbol Graphic */}
        <div className="absolute top-5 right-6 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity duration-300 pointer-events-none">
          <Quote size={44} style={{ color: item.accent }} />
        </div>

        {/* Stars */}
        <div className="flex gap-0.5 mb-4">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              size={12}
              fill={i < item.rating ? '#F59E0B' : 'transparent'}
              style={{ color: i < item.rating ? '#F59E0B' : 'var(--border)' }}
            />
          ))}
        </div>

        {/* Body Text */}
        <p
          className="text-xs sm:text-[0.88rem] leading-relaxed mb-6 font-normal tracking-wide"
          style={{ color: 'var(--muted-foreground)' }}
        >
          {item.body}
        </p>

        {/* Author Details */}
        <div className="flex items-center gap-3">
          {item.avatar ? (
            <img
              src={
                item.avatar.startsWith('/')
                  ? `${window.location.origin}${item.avatar}`
                  : item.avatar
              }
              alt={item.author}
              className="w-9 h-9 rounded-full object-cover flex-shrink-0 border"
              style={{ borderColor: 'rgba(255,255,255,0.06)' }}
              onError={(e) => {
                (e.target as HTMLImageElement).style.opacity = '0';
              }}
            />
          ) : (
            <div
              className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold border"
              style={{
                background: `${item.accent}15`,
                color: item.accent,
                borderColor: `${item.accent}30`,
              }}
            >
              {item.author?.[0]?.toUpperCase() || '?'}
            </div>
          )}

          <div className="min-w-0">
            <h4 className="text-xs font-semibold truncate" style={{ color: 'var(--foreground)' }}>
              {item.author}
            </h4>
            <p
              className="text-[0.65rem] truncate mt-0.5"
              style={{ color: 'var(--muted-foreground)' }}
            >
              {[item.role, item.company].filter(Boolean).join(' @ ')}
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      className="py-24 md:py-32 relative overflow-hidden"
      style={{ borderTop: '1px solid var(--border)' }}
    >
      <div className="max-w-7xl mx-auto px-5 lg:px-8 mb-16 text-center">
        <SectionLabel>Client Stories</SectionLabel>
        <h2
          className="font-display font-bold leading-tight max-w-xl mx-auto mt-2"
          style={{
            fontSize: 'clamp(2rem, 4.5vw, 3rem)',
            color: 'var(--foreground)',
            lineHeight: 1.1,
          }}
        >
          What Clients Say About
          <br />
          <span
            style={{
              background: 'linear-gradient(135deg,#A855F7,#00E8FF)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Our Partnership
          </span>
        </h2>
      </div>

      {/* Marquee Wrapper with soft edge fades */}
      <div className="relative w-full space-y-6 overflow-hidden">
        {/* Left and Right Edge Fade Gradients (Theme Adaptive) */}
        <div
          className="absolute inset-y-0 left-0 w-16 sm:w-32 pointer-events-none z-10"
          style={{
            background:
              'linear-gradient(to right, var(--background) 0%, transparent 100%)',
          }}
        />
        <div
          className="absolute inset-y-0 right-0 w-16 sm:w-32 pointer-events-none z-10"
          style={{
            background:
              'linear-gradient(to left, var(--background) 0%, transparent 100%)',
          }}
        />

        {/* Row 1: Left-to-Right / Forward */}
        <div className="marquee-container w-full overflow-hidden flex">
          <div className="marquee-track-ltr">
            {row1Items.map((item, idx) => (
              <TestimonialCard key={`${item.id}-row1-${idx}`} item={item} />
            ))}
          </div>
        </div>

        {/* Row 2: Right-to-Left / Reverse */}
        <div className="marquee-container w-full overflow-hidden flex">
          <div className="marquee-track-rtl">
            {row2Items.map((item, idx) => (
              <TestimonialCard key={`${item.id}-row2-${idx}`} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
