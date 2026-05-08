import { useEffect, useRef } from 'react';
import { useShadowMode } from '../hooks/useShadowMode';

export const CursorTrail = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { isShadowMode } = useShadowMode();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let dots: { x: number, y: number, alpha: number }[] = [];
    const MAX_DOTS = 25;
    
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const onMouseMove = (e: MouseEvent) => {
      dots.push({ x: e.clientX, y: e.clientY, alpha: 0.7 });
      if (dots.length > MAX_DOTS) {
        dots.shift();
      }
    };
    
    window.addEventListener('mousemove', onMouseMove);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const r = isShadowMode ? 255 : 99;
      const g = isShadowMode ? 0 : 179;
      const b = isShadowMode ? 0 : 237;

      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${dot.alpha})`;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 3, 0, Math.PI * 2);
        ctx.fill();
        dot.alpha -= 0.02;
      }
      
      dots = dots.filter(dot => dot.alpha > 0);
      
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isShadowMode]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[100]"
    />
  );
};
