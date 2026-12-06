import type { ReactNode, RefCallback } from 'react';
import { Code2, PenTool, Rocket, TrendingUp } from 'lucide-react';
import './CtaCard.css';

/** Call-to-action card: the page's copy and buttons beside a project-window illustration. */
export function CtaCard({
  children,
  entranceRef,
  className = '',
}: {
  children: ReactNode;
  entranceRef?: RefCallback<HTMLElement>;
  className?: string;
}) {
  return (
    <div ref={entranceRef} className={('cta-card ' + className).trim()}>
      <div className="cta-card-copy">{children}</div>
      {/* A project window with the three disciplines (engineering, design, growth) around it. */}
      <div className="cta-card-visual" aria-hidden="true">
        <span className="cta-card-window">
          <span className="cta-card-window-bar">
            <span />
            <span />
            <span />
          </span>
          <span className="cta-card-window-body">
            <span className="cta-card-line" />
            <span className="cta-card-line" />
            <span className="cta-card-line cta-card-line--short" />
            <span className="cta-card-progress">
              <span />
            </span>
          </span>
        </span>
        <span className="cta-card-orbit cta-card-orbit--code">
          <Code2 size={20} />
        </span>
        <span className="cta-card-orbit cta-card-orbit--design">
          <PenTool size={20} />
        </span>
        <span className="cta-card-orbit cta-card-orbit--growth">
          <TrendingUp size={20} />
        </span>
        <span className="cta-card-launch">
          <Rocket size={20} />
        </span>
      </div>
    </div>
  );
}
