import { useEffect, useRef } from 'react';
import { useShadowMode } from '../hooks/useShadowMode';

interface Star {
  x: number;
  y: number;
  size: number;
  brightness: number;
  twinkle: boolean;
  twinklePhase: number;
  twinkleSpeed: number;
  vx: number;
  vy: number;
  layer: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  alpha: number;
  active: boolean;
}

export const ParticleBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { isShadowMode } = useShadowMode();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let stars: Star[] = [];
    let shootingStars: ShootingStar[] = [];
    let matrixDrops: number[] = [];
    let matrixChars: string[] = [];
    let frameCount = 0;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (isShadowMode) initMatrix();
      else initStars();
    };

    const initStars = () => {
      stars = [];
      const total = Math.floor((canvas.width * canvas.height) / 3500);
      for (let i = 0; i < total; i++) {
        const layer = Math.random() < 0.6 ? 0 : Math.random() < 0.7 ? 1 : 2;
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: layer === 0 ? Math.random() * 0.6 + 0.2 : layer === 1 ? Math.random() * 0.9 + 0.5 : Math.random() * 1.4 + 1,
          brightness: layer === 0 ? Math.random() * 0.4 + 0.2 : layer === 1 ? Math.random() * 0.5 + 0.4 : Math.random() * 0.4 + 0.6,
          twinkle: Math.random() < 0.3,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: Math.random() * 0.03 + 0.01,
          vx: (Math.random() - 0.5) * (layer === 0 ? 0.04 : layer === 1 ? 0.08 : 0.15),
          vy: (Math.random() - 0.5) * (layer === 0 ? 0.04 : layer === 1 ? 0.08 : 0.15),
          layer,
        });
      }
    };

    const initMatrix = () => {
      const fontSize = 14;
      const columns = Math.floor(canvas.width / fontSize);
      matrixDrops = Array.from({ length: columns }, () => Math.random() * -50);
      const charStr = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ01';
      matrixChars = charStr.split('');
    };

    const spawnShootingStar = () => {
      if (shootingStars.filter(s => s.active).length >= 2) return;
      const angle = (Math.random() * 30 + 20) * (Math.PI / 180);
      const speed = Math.random() * 8 + 10;
      shootingStars.push({
        x: Math.random() * canvas.width * 0.8,
        y: Math.random() * canvas.height * 0.4,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: Math.random() * 120 + 80,
        alpha: 1,
        active: true,
      });
    };

    const animateStars = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      frameCount++;

      // Nebula glow
      const ng1 = ctx.createRadialGradient(canvas.width * 0.2, canvas.height * 0.3, 0, canvas.width * 0.2, canvas.height * 0.3, canvas.width * 0.35);
      ng1.addColorStop(0, 'rgba(30,60,180,0.04)');
      ng1.addColorStop(1, 'transparent');
      ctx.fillStyle = ng1;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const ng2 = ctx.createRadialGradient(canvas.width * 0.8, canvas.height * 0.7, 0, canvas.width * 0.8, canvas.height * 0.7, canvas.width * 0.3);
      ng2.addColorStop(0, 'rgba(100,30,200,0.03)');
      ng2.addColorStop(1, 'transparent');
      ctx.fillStyle = ng2;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw stars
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
          alpha = star.brightness * (0.5 + 0.5 * Math.sin(star.twinklePhase));
        }

        const r = star.layer === 0 ? 180 : star.layer === 1 ? 200 : 220;
        const g = star.layer === 0 ? 200 : star.layer === 1 ? 210 : 230;
        const b = star.layer === 0 ? 255 : star.layer === 1 ? 255 : 255;

        if (star.size > 1.0) {
          const glow = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, star.size * 3);
          glow.addColorStop(0, `rgba(${r},${g},${b},${alpha * 0.6})`);
          glow.addColorStop(1, 'transparent');
          ctx.fillStyle = glow;
          ctx.fillRect(star.x - star.size * 3, star.y - star.size * 3, star.size * 6, star.size * 6);
        }

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
        ctx.fill();
      }

      // Shooting stars
      if (frameCount % 180 === 0 && Math.random() < 0.5) spawnShootingStar();

      for (const s of shootingStars) {
        if (!s.active) continue;
        const tailX = s.x - s.vx * (s.length / Math.sqrt(s.vx * s.vx + s.vy * s.vy));
        const tailY = s.y - s.vy * (s.length / Math.sqrt(s.vx * s.vx + s.vy * s.vy));

        const grad = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
        grad.addColorStop(0, `rgba(150,200,255,0)`);
        grad.addColorStop(0.6, `rgba(180,220,255,${s.alpha * 0.4})`);
        grad.addColorStop(1, `rgba(220,240,255,${s.alpha})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= 0.015;
        if (s.alpha <= 0 || s.x > canvas.width + 100 || s.y > canvas.height + 100) {
          s.active = false;
        }
      }
      shootingStars = shootingStars.filter(s => s.active);
    };

    const animateMatrix = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const fontSize = 14;
      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < matrixDrops.length; i++) {
        const y = matrixDrops[i] * fontSize;
        const char = matrixChars[Math.floor(Math.random() * matrixChars.length)];
        const isHead = Math.random() > 0.93;
        const isBright = Math.random() > 0.85;

        if (isHead) {
          ctx.fillStyle = '#ffffff';
          ctx.shadowBlur = 12;
          ctx.shadowColor = '#ff0000';
        } else if (isBright) {
          ctx.fillStyle = '#ff3333';
          ctx.shadowBlur = 6;
          ctx.shadowColor = '#ff0000';
        } else {
          ctx.fillStyle = `rgba(${150 + Math.floor(Math.random() * 60)},0,0,${0.6 + Math.random() * 0.4})`;
          ctx.shadowBlur = 0;
        }

        ctx.fillText(char, i * fontSize, y);

        if (y > canvas.height && Math.random() > 0.975) {
          matrixDrops[i] = 0;
        }
        matrixDrops[i] += 0.5;
      }
      ctx.shadowBlur = 0;
    };

    const animate = () => {
      if (isShadowMode) animateMatrix();
      else animateStars();
      animationFrameId = requestAnimationFrame(animate);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isShadowMode]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[-1]"
    />
  );
};
