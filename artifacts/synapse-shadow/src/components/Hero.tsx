import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Cpu, Wifi, Shield, Zap } from 'lucide-react';
import { useShadowMode } from '../hooks/useShadowMode';

interface HeroProps {
  onScrollDown: () => void;
}

const STATUS_ITEMS = [
  { icon: Cpu, label: 'AI CORE', value: 'ONLINE' },
  { icon: Wifi, label: 'NEURAL LINK', value: 'ACTIVE' },
  { icon: Shield, label: 'SECURITY', value: 'ENGAGED' },
  { icon: Zap, label: 'POWER', value: '100%' },
];

interface OrbParticleProps {
  angle: number;
  radius: number;
  delay: number;
  isShadow: boolean;
}

const OrbParticle = ({ angle, radius, delay, isShadow }: OrbParticleProps) => {
  const x = Math.cos(angle * Math.PI / 180) * radius;
  const y = Math.sin(angle * Math.PI / 180) * radius;
  return (
    <motion.div
      className="absolute w-1.5 h-1.5 rounded-full"
      style={{
        left: `calc(50% + ${x}px)`,
        top: `calc(50% + ${y}px)`,
        transform: 'translate(-50%, -50%)',
        background: isShadow ? 'rgba(255,50,50,0.9)' : 'rgba(99,179,237,0.9)',
        boxShadow: isShadow ? '0 0 8px rgba(255,0,0,0.8)' : '0 0 8px rgba(99,179,237,0.8)',
      }}
      animate={{
        scale: [0.5, 1.5, 0.5],
        opacity: [0.3, 1, 0.3],
      }}
      transition={{ duration: 2.5, delay, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
};

interface EnergyBeamProps {
  angle: number;
  isShadow: boolean;
}

const EnergyBeam = ({ angle, isShadow }: EnergyBeamProps) => (
  <motion.div
    className="absolute left-1/2 top-1/2 origin-left h-px"
    style={{
      width: 65,
      transform: `rotate(${angle}deg)`,
      background: isShadow
        ? 'linear-gradient(to right, rgba(255,50,50,0.8), transparent)'
        : 'linear-gradient(to right, rgba(99,179,237,0.8), transparent)',
    }}
    animate={{ opacity: [0.2, 0.8, 0.2], scaleX: [0.8, 1.2, 0.8] }}
    transition={{ duration: 3, delay: angle / 360, repeat: Infinity, ease: 'easeInOut' }}
  />
);

interface HexGridProps {
  isShadow: boolean;
}

const HexGrid = ({ isShadow }: HexGridProps) => {
  const color = isShadow ? 'rgba(255,0,0,0.1)' : 'rgba(66,153,225,0.08)';
  const size = 26;
  const cols = 5;
  const rows = 5;
  const hexPoints = (s: number) =>
    `${s},0 ${s/2},${s*0.866} ${-s/2},${s*0.866} ${-s},0 ${-s/2},${-s*0.866} ${s/2},${-s*0.866}`;

  return (
    <svg className="absolute inset-0 w-full h-full" viewBox="-200 -150 400 300">
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => {
          const x = c * size * 1.75 - size * cols * 0.85;
          const y = r * size * 1.5 - size * rows * 0.7 + (c % 2) * size * 0.75;
          return (
            <polygon
              key={`${r}-${c}`}
              points={hexPoints(size)}
              fill="none"
              stroke={color}
              strokeWidth="1"
              transform={`translate(${x}, ${y})`}
            />
          );
        })
      )}
    </svg>
  );
};

const RING_CONFIGS = [
  { pct: 130, duration: 12, reverse: false, label: 'NEURAL-NET-ACTIVE' },
  { pct: 115, duration: 18, reverse: true, label: 'AI-CORE-v3.0' },
  { pct: 100, duration: 8, reverse: false, label: 'GEMINI-2.5-FLASH' },
];

const RING_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
const OUTER_PARTICLE_ANGLES = [0, 72, 144, 216, 288];
const INNER_PARTICLE_ANGLES = [36, 108, 180, 252, 324];

export const Hero = ({ onScrollDown }: HeroProps) => {
  const { isShadowMode } = useShadowMode();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    let frameId: number;
    let t = 0;

    const draw = () => {
      t += 0.006;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const maxR = Math.min(cx, cy) * 0.85;

      for (let i = 0; i < 3; i++) {
        const r = maxR * (0.5 + i * 0.18);
        const pulseR = r + Math.sin(t * 1.5 + i) * 8;
        const alpha = 0.08 - i * 0.02;
        const col = isShadowMode ? '255,0,0' : '66,153,225';
        const grd = ctx.createRadialGradient(cx, cy, pulseR * 0.6, cx, cy, pulseR);
        grd.addColorStop(0, `rgba(${col},${alpha})`);
        grd.addColorStop(1, 'transparent');
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
        ctx.fill();
      }

      frameId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(frameId);
  }, [isShadowMode]);

  const orbColor = isShadowMode ? '#cc0000' : '#3b82f6';
  const orbGlow = isShadowMode ? 'rgba(200,0,0,0.6)' : 'rgba(59,130,246,0.6)';

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center pt-20 pb-10 overflow-hidden">
      <div className="ambient-glow" />

      <div className="z-10 flex flex-col items-center text-center px-4 w-full max-w-5xl">
        {/* Main Orb */}
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative mb-16 flex items-center justify-center"
          style={{ width: 280, height: 280 }}
        >
          {/* Canvas glow backdrop */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full rounded-full"
          />

          {/* Hex grid */}
          <div className="absolute inset-0 overflow-hidden rounded-full opacity-50">
            <HexGrid isShadow={isShadowMode} />
          </div>

          {/* Energy beams */}
          {RING_ANGLES.map(a => <EnergyBeam key={a} angle={a} isShadow={isShadowMode} />)}

          {/* Orbital particles */}
          {OUTER_PARTICLE_ANGLES.map((angle, i) => (
            <OrbParticle key={`outer-${angle}`} angle={angle} radius={110} delay={i * 0.5} isShadow={isShadowMode} />
          ))}
          {INNER_PARTICLE_ANGLES.map((angle, i) => (
            <OrbParticle key={`inner-${angle}`} angle={angle} radius={80} delay={i * 0.3 + 0.2} isShadow={isShadowMode} />
          ))}

          {/* Data rings */}
          {RING_CONFIGS.map((ring, i) => {
            const ringSize = ring.pct * 2.8;
            return (
              <div
                key={i}
                className="absolute rounded-full border pointer-events-none flex items-start justify-center"
                style={{
                  width: ringSize,
                  height: ringSize,
                  left: `calc(50% - ${ringSize / 2}px)`,
                  top: `calc(50% - ${ringSize / 2}px)`,
                  borderColor: isShadowMode ? 'rgba(255,0,0,0.18)' : 'rgba(99,179,237,0.18)',
                  borderWidth: 1,
                  animation: `rotate-ring ${ring.duration}s linear infinite${ring.reverse ? ' reverse' : ''}`,
                }}
              >
                <span
                  className="text-[7px] font-mono tracking-widest uppercase mt-1"
                  style={{
                    color: isShadowMode ? 'rgba(255,100,100,0.55)' : 'rgba(99,179,237,0.55)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {ring.label}
                </span>
              </div>
            );
          })}

          {/* Core orb */}
          <div
            className="absolute rounded-full animate-orb-pulse"
            style={{
              width: '54%', height: '54%',
              left: '23%', top: '23%',
              background: `radial-gradient(circle at 35% 35%, ${isShadowMode ? '#ff4444' : '#60a5fa'}, ${orbColor})`,
              boxShadow: `0 0 30px ${orbGlow}, 0 0 60px ${orbGlow}, 0 0 100px ${isShadowMode ? 'rgba(200,0,0,0.25)' : 'rgba(59,130,246,0.18)'}`,
            }}
          />
          {/* Inner bright core */}
          <div
            className="absolute rounded-full"
            style={{
              width: '28%', height: '28%',
              left: '36%', top: '36%',
              background: `radial-gradient(circle at 30% 30%, #ffffff, ${isShadowMode ? '#ff8888' : '#bfdbfe'})`,
              opacity: 0.88,
              animation: 'orb-pulse 1.8s ease-in-out infinite reverse',
            }}
          />
          {/* Inner ring */}
          <div
            className="absolute rounded-full border-t-2 border-l-2"
            style={{
              inset: '18%',
              borderColor: isShadowMode ? 'rgba(255,100,100,0.4)' : 'rgba(147,197,253,0.5)',
              animation: 'rotate-ring 4s linear infinite',
            }}
          />
          {/* Outer glow ring */}
          <div
            className="absolute inset-[-5%] rounded-full"
            style={{
              border: `1px solid ${isShadowMode ? 'rgba(255,0,0,0.25)' : 'rgba(99,179,237,0.25)'}`,
              animation: 'pulse-glow 3s ease-in-out infinite',
            }}
          />
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="text-5xl md:text-8xl font-black tracking-wider text-transparent bg-clip-text mb-3 leading-none pb-2"
          style={{
            backgroundImage: isShadowMode
              ? 'linear-gradient(135deg, #ff4444 0%, #cc0000 50%, #ff6666 100%)'
              : 'linear-gradient(135deg, #60a5fa 0%, #a78bfa 50%, #38bdf8 100%)',
          }}
        >
          SYNAPSE<br />SHADOW
        </motion.h1>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="text-sm md:text-base text-muted-foreground font-mono tracking-[0.3em] uppercase mb-10"
        >
          Discipline&nbsp;·&nbsp;Strategy&nbsp;·&nbsp;Execution
        </motion.p>

        {/* System status */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="flex flex-wrap items-center justify-center gap-2 md:gap-4 mb-14"
        >
          {STATUS_ITEMS.map(({ icon: Icon, label, value }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8 + i * 0.1 }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/20 bg-primary/5 backdrop-blur-sm"
            >
              <div className="status-dot" />
              <Icon className="w-3 h-3 text-primary/60" />
              <span className="text-[9px] font-mono tracking-widest uppercase text-muted-foreground">{label}</span>
              <span className="text-[9px] font-mono tracking-widest uppercase text-primary font-bold">{value}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* Scroll button */}
        <motion.button
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.0 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={onScrollDown}
          className="p-4 rounded-full border border-primary/30 text-primary hover:bg-primary/10 transition-all animate-bounce cursor-pointer"
        >
          <ArrowDown className="w-6 h-6" />
        </motion.button>
      </div>
    </section>
  );
};
