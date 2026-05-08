import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, SkipForward, Coffee, Brain } from 'lucide-react';
import { useAudio } from '../hooks/useAudio';

interface FocusTimerProps {
  onSessionComplete: () => void;
}

const PRESETS = [
  { label: '25 min', work: 25, break: 5 },
  { label: '50 min', work: 50, break: 10 },
  { label: '90 min', work: 90, break: 20 },
] as const;

const SIZE = 260;
const STROKE = 5;
const RADIUS = (SIZE - STROKE * 2) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const FocusTimer = ({ onSessionComplete }: FocusTimerProps) => {
  const [preset, setPreset] = useState(0);
  const WORK_TIME  = PRESETS[preset].work  * 60;
  const BREAK_TIME = PRESETS[preset].break * 60;

  const [timeLeft, setTimeLeft]   = useState(WORK_TIME);
  const [isActive, setIsActive]   = useState(false);
  const [isWork, setIsWork]       = useState(true);
  const [sessions, setSessions]   = useState(0);
  const { playClick, playSuccess } = useAudio();

  // Reset when preset changes
  useEffect(() => {
    setIsActive(false);
    setIsWork(true);
    setTimeLeft(PRESETS[preset].work * 60);
  }, [preset]);

  // Keyboard: space to play/pause
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        setIsActive(a => !a);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    if (!isActive) return;
    const id = window.setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(id);
          setIsActive(false);
          if (isWork) {
            setSessions(s => s + 1);
            onSessionComplete();
            playSuccess();
            setIsWork(false);
            return BREAK_TIME;
          } else {
            playSuccess();
            setIsWork(true);
            return PRESETS[preset].work * 60;
          }
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isActive, isWork, BREAK_TIME, preset, onSessionComplete, playSuccess]);

  const toggle = useCallback(() => { playClick(); setIsActive(a => !a); }, [playClick]);
  const reset  = useCallback(() => {
    playClick();
    setIsActive(false);
    setTimeLeft(isWork ? WORK_TIME : BREAK_TIME);
  }, [playClick, isWork, WORK_TIME, BREAK_TIME]);

  const skip = useCallback(() => {
    playClick();
    setIsActive(false);
    if (isWork) { setIsWork(false); setTimeLeft(BREAK_TIME); }
    else         { setIsWork(true);  setTimeLeft(WORK_TIME); }
  }, [playClick, isWork, WORK_TIME, BREAK_TIME]);

  const total    = isWork ? WORK_TIME : BREAK_TIME;
  const elapsed  = total - timeLeft;
  const progress = elapsed / total;
  const offset   = CIRCUMFERENCE * (1 - progress);
  const minutes  = Math.floor(timeLeft / 60);
  const seconds  = timeLeft % 60;

  const pct = Math.round(progress * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-3xl mx-auto px-4 py-8"
    >
      <div className="glass-card-deep rounded-2xl overflow-hidden">
        {/* Header */}
        <div className={`px-6 py-4 border-b border-primary/15 flex items-center justify-between transition-colors duration-500 ${isWork ? 'bg-primary/5' : 'bg-secondary/5'}`}>
          <div className="flex items-center gap-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={isWork ? 'brain' : 'coffee'}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {isWork
                  ? <Brain className="w-4 h-4 text-primary" />
                  : <Coffee className="w-4 h-4 text-secondary" />
                }
              </motion.div>
            </AnimatePresence>
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-primary">{isWork ? 'Deep Focus' : 'Recovery'}</div>
              <div className="text-[9px] text-muted-foreground font-mono uppercase tracking-widest">
                {sessions > 0 && `${sessions} cycle${sessions !== 1 ? 's' : ''} complete`}
                {sessions === 0 && 'Flow state inactive'}
              </div>
            </div>
          </div>
          <div className="text-[10px] font-mono text-muted-foreground/60 tracking-wider uppercase">
            SPACE to toggle
          </div>
        </div>

        <div className="p-6 md:p-10 flex flex-col items-center gap-8">
          {/* Preset selector */}
          <div className="flex gap-2">
            {PRESETS.map((p, i) => (
              <motion.button
                key={p.label}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => { if (!isActive) { playClick(); setPreset(i); } }}
                disabled={isActive}
                className={`px-4 py-1.5 rounded-full text-xs font-mono uppercase tracking-widest transition-all border ${
                  preset === i
                    ? 'bg-primary/20 border-primary/50 text-primary shadow-[0_0_12px_hsl(var(--primary)/0.25)]'
                    : 'bg-transparent border-border/30 text-muted-foreground hover:border-primary/30 hover:text-primary/70'
                } disabled:opacity-40 disabled:cursor-not-allowed`}
              >
                {p.label}
              </motion.button>
            ))}
          </div>

          {/* Timer ring */}
          <div className="relative flex items-center justify-center" style={{ width: SIZE, height: SIZE }}>
            {/* Ambient pulse */}
            {isActive && (
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background: `radial-gradient(circle, ${isWork ? 'hsl(var(--primary)/0.12)' : 'hsl(var(--secondary)/0.12)'} 0%, transparent 70%)`,
                  animation: 'pulse-glow 2.5s ease-in-out infinite',
                }}
              />
            )}

            {/* Track ring */}
            <svg
              width={SIZE} height={SIZE}
              viewBox={`0 0 ${SIZE} ${SIZE}`}
              className="-rotate-90 absolute inset-0"
            >
              {/* Background track */}
              <circle
                cx={SIZE / 2} cy={SIZE / 2} r={RADIUS}
                fill="none"
                stroke="hsl(var(--primary)/0.1)"
                strokeWidth={STROKE}
              />
              {/* Background tick marks */}
              {Array.from({ length: 60 }, (_, i) => {
                const a = (i * 360 / 60) * (Math.PI / 180);
                const outerR = RADIUS + STROKE;
                const innerR = RADIUS + STROKE - (i % 5 === 0 ? 8 : 4);
                return (
                  <line
                    key={i}
                    x1={SIZE/2 + Math.cos(a) * innerR}
                    y1={SIZE/2 + Math.sin(a) * innerR}
                    x2={SIZE/2 + Math.cos(a) * outerR}
                    y2={SIZE/2 + Math.sin(a) * outerR}
                    stroke={`hsl(var(--primary)/${i % 5 === 0 ? '0.2' : '0.08'})`}
                    strokeWidth={i % 5 === 0 ? 1.5 : 0.8}
                  />
                );
              })}
              {/* Progress arc */}
              <circle
                cx={SIZE / 2} cy={SIZE / 2} r={RADIUS}
                fill="none"
                stroke={isWork ? 'hsl(var(--primary))' : 'hsl(var(--secondary))'}
                strokeWidth={STROKE}
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={offset}
                style={{
                  transition: 'stroke-dashoffset 0.95s ease-in-out',
                  filter: `drop-shadow(0 0 6px ${isWork ? 'hsl(var(--primary)/0.7)' : 'hsl(var(--secondary)/0.7)'})`,
                }}
              />
            </svg>

            {/* Center content */}
            <div className="relative z-10 flex flex-col items-center select-none">
              <motion.div
                key={`${minutes}:${seconds}`}
                initial={{ scale: 0.94, opacity: 0.6 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="font-mono text-5xl md:text-6xl font-black tracking-tighter text-foreground"
                style={{ textShadow: '0 0 20px hsl(var(--primary)/0.35)' }}
              >
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </motion.div>
              <div className="text-[10px] font-mono text-muted-foreground/60 tracking-widest uppercase mt-1">
                {pct}% elapsed
              </div>
              {sessions > 0 && (
                <div className="flex gap-1 mt-2">
                  {Array.from({ length: Math.min(sessions, 6) }, (_, i) => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-secondary/70" />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4">
            <motion.button
              onClick={reset}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              className="p-3.5 rounded-full glass-card hover:bg-destructive/15 hover:border-destructive/30 transition-all group"
              title="Reset"
            >
              <RotateCcw className="w-5 h-5 text-muted-foreground group-hover:text-destructive transition-colors" />
            </motion.button>

            <motion.button
              onClick={toggle}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              className={`p-5 rounded-full transition-all btn-glow relative ${
                isWork
                  ? 'bg-primary/15 border border-primary/50 hover:bg-primary/25'
                  : 'bg-secondary/15 border border-secondary/50 hover:bg-secondary/25'
              }`}
              style={{
                boxShadow: isActive
                  ? `0 0 20px ${isWork ? 'hsl(var(--primary)/0.4)' : 'hsl(var(--secondary)/0.4)'}`
                  : 'none',
              }}
              title={isActive ? 'Pause' : 'Start'}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={isActive ? 'pause' : 'play'}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  {isActive
                    ? <Pause className={`w-7 h-7 ${isWork ? 'text-primary' : 'text-secondary'}`} />
                    : <Play  className={`w-7 h-7 translate-x-0.5 ${isWork ? 'text-primary' : 'text-secondary'}`} />
                  }
                </motion.div>
              </AnimatePresence>
              {isActive && (
                <div
                  className="absolute inset-0 rounded-full animate-pulse-ring pointer-events-none"
                  style={{ border: `1px solid ${isWork ? 'hsl(var(--primary)/0.4)' : 'hsl(var(--secondary)/0.4)'}` }}
                />
              )}
            </motion.button>

            <motion.button
              onClick={skip}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              className="p-3.5 rounded-full glass-card hover:bg-secondary/15 hover:border-secondary/30 transition-all group"
              title={isWork ? 'Skip to break' : 'Skip to focus'}
            >
              <SkipForward className="w-5 h-5 text-muted-foreground group-hover:text-secondary transition-colors" />
            </motion.button>
          </div>

          {/* Phase label */}
          <div className="text-center pb-2">
            <p className="text-xs text-muted-foreground/50 font-mono tracking-widest uppercase">
              {isWork
                ? `Break in ${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`
                : `Focus resumes in ${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`
              }
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
