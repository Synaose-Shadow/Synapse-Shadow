import { useEffect, useRef } from 'react';
import { useShadowMode } from '../hooks/useShadowMode';

interface Dot {
  x: number; y: number;
  alpha: number;
  size: number;
}

const isTouch = () => typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);

export const CursorTrail = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { isShadowMode } = useShadowMode();

  useEffect(() => {
    // Skip entirely on touch devices
    if (isTouch()) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf: number;
    let dots: Dot[] = [];
    const MAX = 28;

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const onMove = (e: MouseEvent) => {
      dots.push({ x: e.clientX, y: e.clientY, alpha: 0.65, size: 2.5 + Math.random() * 1.5 });
      if (dots.length > MAX) dots.shift();
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const r = isShadowMode ? 255 : 99;
      const g = isShadowMode ? 30  : 175;
      const b = isShadowMode ? 30  : 237;

      for (let i = 0; i < dots.length; i++) {
        const dot  = dots[i];
        const frac = i / dots.length;

        // Glow halo
        if (dot.alpha > 0.25) {
          const glow = ctx.createRadialGradient(dot.x, dot.y, 0, dot.x, dot.y, dot.size * 4);
          glow.addColorStop(0, `rgba(${r},${g},${b},${dot.alpha * 0.22})`);
          glow.addColorStop(1, 'transparent');
          ctx.fillStyle = glow;
          ctx.fillRect(dot.x - dot.size*4, dot.y - dot.size*4, dot.size*8, dot.size*8);
        }

        // Core dot
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.size * frac, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${b},${dot.alpha})`;
        ctx.fill();

        dot.alpha -= 0.025;
        dot.size  *= 0.98;
      }

      dots = dots.filter(d => d.alpha > 0);
      raf = requestAnimationFrame(animate);
    };

    animate();
    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [isShadowMode]);

  if (isTouch()) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 100 }}
      aria-hidden="true"
    />
  );
};
