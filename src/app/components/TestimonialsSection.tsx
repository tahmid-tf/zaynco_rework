import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Star } from 'lucide-react';

interface Testimonial {
  id: string;
  author: string;
  role: string;
  company: string;
  avatar: string;
  body: string;
  rating: number;
}

export function TestimonialsSection() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [index, setIndex] = useState(0);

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

  const item = items[index];
  if (!item) return null;

  function move(offset: number) {
    setIndex((current) => (current + offset + items.length) % items.length);
  }

  return (
    <section className="home-section home-testimonials" aria-labelledby="home-testimonials-title">
      <div className="home-wrap home-process-grid">
        <div>
          <p className="home-kicker">Client Feedback</p>
          <h2 id="home-testimonials-title">In our clients’ words.</h2>
        </div>
        <div>
          <figure aria-live="polite" aria-atomic="true">
            {item.rating > 0 && (
              <div
                className="home-testimonial-stars"
                role="img"
                aria-label={item.rating + ' out of 5 stars'}
              >
                {Array.from({ length: 5 }, (_, star) => (
                  <Star
                    key={star}
                    size={16}
                    fill={star < item.rating ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                ))}
              </div>
            )}
            <blockquote>
              <p>“{item.body}”</p>
            </blockquote>
            <figcaption>
              {item.avatar && (
                <img
                  src={item.avatar}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  width="40"
                  height="40"
                />
              )}
              <div>
                <strong>{item.author}</strong>
                <span>{[item.role, item.company].filter(Boolean).join(' · ')}</span>
              </div>
            </figcaption>
          </figure>
          {items.length > 1 && (
            <div
              className="home-testimonial-controls"
              role="group"
              aria-label="Browse testimonials"
            >
              <button type="button" aria-label="Previous testimonial" onClick={() => move(-1)}>
                <ArrowLeft size={18} aria-hidden="true" />
              </button>
              <span>
                {index + 1} / {items.length}
              </span>
              <button type="button" aria-label="Next testimonial" onClick={() => move(1)}>
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
