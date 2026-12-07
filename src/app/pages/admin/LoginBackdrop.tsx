import { useEffect, useRef } from 'react';

/**
 * Animated backdrop for the admin login: flowing ribbons of brand-blue light along the lower
 * half and a living network of nodes that link up as they drift and reach toward the pointer.
 * Drawn on one canvas; pauses while the tab is hidden and renders a single still frame for
 * reduced motion.
 */
type Node = { x: number; y: number; vx: number; vy: number; r: number; tw: number };

const LINK_DISTANCE = 140;
const POINTER_DISTANCE = 190;

export function LoginBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let nodes: Node[] = [];
    let frame = 0;
    let start = performance.now();
    const pointer = { x: -9999, y: -9999, active: false };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.round(Math.min(110, Math.max(36, (width * height) / 16000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.32,
        vy: (Math.random() - 0.5) * 0.32,
        r: Math.random() * 1.4 + 0.6,
        tw: Math.random() * Math.PI * 2,
      }));
    };

    // Ribbons: layered sine waves that breathe and travel, brighter toward the centre.
    const drawRibbons = (t: number) => {
      const ribbons = 7;
      for (let i = 0; i < ribbons; i++) {
        const p = i / (ribbons - 1);
        const baseY = height * (0.62 + p * 0.22);
        const amp = height * (0.05 + 0.04 * Math.sin(t * 0.25 + i));
        const freq = 1.4 + p * 0.9;
        const speed = 0.35 + p * 0.25;

        const gradient = ctx.createLinearGradient(0, 0, width, 0);
        const alpha = 0.22 + (1 - Math.abs(p - 0.5) * 2) * 0.3;
        gradient.addColorStop(0, 'rgba(35,118,237,0)');
        gradient.addColorStop(0.3, `rgba(35,118,237,${alpha})`);
        gradient.addColorStop(0.55, `rgba(156,188,242,${alpha + 0.12})`);
        gradient.addColorStop(0.8, `rgba(26,86,192,${alpha})`);
        gradient.addColorStop(1, 'rgba(26,86,192,0)');

        ctx.beginPath();
        for (let x = 0; x <= width; x += 8) {
          const u = x / width;
          const y =
            baseY +
            Math.sin(u * Math.PI * freq + t * speed + i * 0.7) * amp +
            Math.sin(u * Math.PI * (freq * 2.3) - t * speed * 0.6 + i) * amp * 0.35;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = gradient;
        ctx.lineWidth = i === Math.floor(ribbons / 2) ? 2 : 1.2;
        ctx.stroke();
      }
    };

    const drawNetwork = (t: number, move: boolean) => {
      for (const n of nodes) {
        if (move) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < -20) n.x = width + 20;
          if (n.x > width + 20) n.x = -20;
          if (n.y < -20) n.y = height + 20;
          if (n.y > height + 20) n.y = -20;

          // Nodes lean gently toward the pointer.
          if (pointer.active) {
            const dx = pointer.x - n.x;
            const dy = pointer.y - n.y;
            const d = Math.hypot(dx, dy);
            if (d < POINTER_DISTANCE && d > 1) {
              n.x += (dx / d) * 0.25;
              n.y += (dy / d) * 0.25;
            }
          }
        }
      }

      ctx.lineWidth = 0.8;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK_DISTANCE * LINK_DISTANCE) {
            const o = 1 - Math.sqrt(d2) / LINK_DISTANCE;
            ctx.strokeStyle = `rgba(156,188,242,${o * 0.28})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        if (pointer.active) {
          const d = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          if (d < POINTER_DISTANCE) {
            ctx.strokeStyle = `rgba(207,224,251,${(1 - d / POINTER_DISTANCE) * 0.55})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      for (const n of nodes) {
        const glow = 0.55 + Math.sin(t * 1.6 + n.tw) * 0.35;
        ctx.fillStyle = `rgba(207,224,251,${glow})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const render = (now: number, move = true) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, width, height);
      drawRibbons(t);
      drawNetwork(t, move);
    };

    const loop = (now: number) => {
      render(now);
      frame = requestAnimationFrame(loop);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };
    const onVisibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden && !reduce) frame = requestAnimationFrame(loop);
    };
    const onResize = () => {
      resize();
      if (reduce) render(performance.now(), false);
    };

    resize();
    if (reduce) {
      render(start + 4000, false);
    } else {
      start = performance.now();
      frame = requestAnimationFrame(loop);
      window.addEventListener('pointermove', onPointerMove);
      document.addEventListener('pointerleave', onPointerLeave);
      document.addEventListener('visibilitychange', onVisibility);
    }
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div className="admin-login-scene" aria-hidden="true">
      <span className="admin-login-aurora admin-login-aurora--one" />
      <span className="admin-login-aurora admin-login-aurora--two" />
      <canvas ref={canvasRef} className="admin-login-canvas" />
      <span className="admin-login-vignette" />
    </div>
  );
}
