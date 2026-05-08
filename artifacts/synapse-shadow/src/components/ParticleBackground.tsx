import { useEffect, useRef } from 'react';
import { useShadowMode } from '../hooks/useShadowMode';

interface Star {
  x: number; y: number;
  size: number; brightness: number;
  twinkle: boolean; twinklePhase: number; twinkleSpeed: number;
  vx: number; vy: number;
  layer: 0 | 1 | 2;
}

interface ShootingStar {
  x: number; y: number;
  vx: number; vy: number;
  length: number; alpha: number;
  active: boolean;
}

const isMobile = () => typeof window !== 'undefined' && window.innerWidth < 768;
const isLowPower = () => typeof navigator !== 'undefined' && (navigator as any).hardwareConcurrency <= 2;

export const ParticleBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { isShadowMode } = useShadowMode();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const mobile  = isMobile();
    const lowPow  = isLowPower();
    const density = mobile ? 6000 : lowPow ? 4500 : 3200;
    const maxShoot = mobile ? 0 : 2;

    let raf: number;
    let stars: Star[] = [];
    let shooters: ShootingStar[] = [];
    let matrixDrops: number[] = [];
    let matrixChars: string[] = [];
    let frame = 0;
    let lastTime = 0;
    const FPS = mobile ? 30 : 60;
    const INTERVAL = 1000 / FPS;

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
      if (isShadowMode) initMatrix();
      else initStars();
    };

    const initStars = () => {
      stars = [];
      const count = Math.floor((canvas.width * canvas.height) / density);
      for (let i = 0; i < count; i++) {
        const layer = (Math.random() < 0.62 ? 0 : Math.random() < 0.65 ? 1 : 2) as 0|1|2;
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size:       layer === 0 ? Math.random() * 0.5 + 0.15 : layer === 1 ? Math.random() * 0.8 + 0.45 : Math.random() * 1.3 + 0.9,
          brightness: layer === 0 ? Math.random() * 0.35 + 0.18 : layer === 1 ? Math.random() * 0.45 + 0.38 : Math.random() * 0.4 + 0.58,
          twinkle:      !mobile && Math.random() < 0.28,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: Math.random() * 0.025 + 0.008,
          vx: (Math.random() - 0.5) * (layer === 0 ? 0.035 : layer === 1 ? 0.07 : 0.13),
          vy: (Math.random() - 0.5) * (layer === 0 ? 0.035 : layer === 1 ? 0.07 : 0.13),
          layer,
        });
      }
    };

    const initMatrix = () => {
      const fontSize = mobile ? 12 : 14;
      const cols = Math.floor(canvas.width / fontSize);
      matrixDrops = Array.from({ length: cols }, () => Math.random() * -60);
      const src = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*ｱｲｳｴｵｶｷｸｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ01';
      matrixChars = src.split('');
    };

    const spawnShooter = () => {
      if (shooters.filter(s => s.active).length >= maxShoot) return;
      const angle = (Math.random() * 28 + 18) * (Math.PI / 180);
      const speed = Math.random() * 7 + 9;
      shooters.push({
        x: Math.random() * canvas.width * 0.75,
        y: Math.random() * canvas.height * 0.4,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: Math.random() * 110 + 70,
        alpha: 1,
        active: true,
      });
    };

    const drawStars = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      frame++;

      // Nebula glows — skip on mobile for performance
      if (!mobile) {
        const ng1 = ctx.createRadialGradient(canvas.width*0.22, canvas.height*0.28, 0, canvas.width*0.22, canvas.height*0.28, canvas.width*0.32);
        ng1.addColorStop(0, 'rgba(24,52,180,0.045)'); ng1.addColorStop(1, 'transparent');
        ctx.fillStyle = ng1; ctx.fillRect(0, 0, canvas.width, canvas.height);
        const ng2 = ctx.createRadialGradient(canvas.width*0.78, canvas.height*0.72, 0, canvas.width*0.78, canvas.height*0.72, canvas.width*0.28);
        ng2.addColorStop(0, 'rgba(90,24,190,0.032)'); ng2.addColorStop(1, 'transparent');
        ctx.fillStyle = ng2; ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      for (const star of stars) {
        star.x += star.vx;
        star.y += star.vy;
        if (star.x < 0) star.x = canvas.width;
        if (star.x > canvas.width) star.x = 0;
        if (star.y < 0) star.y = canvas.height;
        if (star.y > canvas.height) star.y = 0;

        let alpha = star.brightness;
        if (star.twinkle) {
          star.twinklePhase += star.twinkleSpeed;
          alpha = star.brightness * (0.45 + 0.55 * Math.sin(star.twinklePhase));
        }

        const r = star.layer === 0 ? 175 : 195;
        const g = star.layer === 0 ? 195 : 210;
        const b = 255;

        // Glow halo for larger stars
        if (star.size > 1.0 && !mobile) {
          const glow = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, star.size * 3.5);
          glow.addColorStop(0, `rgba(${r},${g},${b},${alpha * 0.55})`);
          glow.addColorStop(1, 'transparent');
          ctx.fillStyle = glow;
          ctx.fillRect(star.x - star.size*3.5, star.y - star.size*3.5, star.size*7, star.size*7);
        }

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
        ctx.fill();
      }

      // Shooting stars
      if (!mobile && frame % 200 === 0 && Math.random() < 0.45) spawnShooter();
      for (const s of shooters) {
        if (!s.active) continue;
        const spd = Math.sqrt(s.vx*s.vx + s.vy*s.vy);
        const tx = s.x - s.vx * (s.length / spd);
        const ty = s.y - s.vy * (s.length / spd);
        const grad = ctx.createLinearGradient(tx, ty, s.x, s.y);
        grad.addColorStop(0,   `rgba(140,200,255,0)`);
        grad.addColorStop(0.6, `rgba(170,215,255,${s.alpha * 0.38})`);
        grad.addColorStop(1,   `rgba(215,238,255,${s.alpha})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(s.x, s.y); ctx.stroke();
        s.x += s.vx; s.y += s.vy; s.alpha -= 0.014;
        if (s.alpha <= 0 || s.x > canvas.width+100 || s.y > canvas.height+100) s.active = false;
      }
      shooters = shooters.filter(s => s.active);
    };

    const drawMatrix = () => {
      ctx.fillStyle = 'rgba(0,0,0,0.09)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const fontSize = mobile ? 12 : 14;
      ctx.font = `${fontSize}px monospace`;
      for (let i = 0; i < matrixDrops.length; i++) {
        const y = matrixDrops[i] * fontSize;
        const char = matrixChars[Math.floor(Math.random() * matrixChars.length)];
        const isHead   = Math.random() > 0.94;
        const isBright = Math.random() > 0.84;
        if (isHead) {
          ctx.fillStyle = '#ffffff';
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#ff2200';
        } else if (isBright) {
          ctx.fillStyle = '#ff3333';
          ctx.shadowBlur = 5;
          ctx.shadowColor = '#ff0000';
        } else {
          ctx.fillStyle = `rgba(${140 + Math.floor(Math.random()*70)},0,0,${0.55 + Math.random()*0.45})`;
          ctx.shadowBlur = 0;
        }
        ctx.fillText(char, i * fontSize, y);
        if (y > canvas.height && Math.random() > 0.974) matrixDrops[i] = 0;
        matrixDrops[i] += 0.48;
      }
      ctx.shadowBlur = 0;
    };

    const animate = (time: number) => {
      raf = requestAnimationFrame(animate);
      const delta = time - lastTime;
      if (delta < INTERVAL) return;
      lastTime = time - (delta % INTERVAL);
      if (isShadowMode) drawMatrix();
      else drawStars();
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    raf = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, [isShadowMode]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: -1 }}
      aria-hidden="true"
    />
  );
};
