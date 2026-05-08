import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAudio } from '../hooks/useAudio';

const BOOT_LINES = [
  { text: '> SYNAPSE SHADOW OS v3.0.0', delay: 0 },
  { text: '> Copyright (c) 2025 SYNAPSE CORP.', delay: 60 },
  { text: '', delay: 0 },
  { text: '> Initializing BIOS...', delay: 30 },
  { text: '  [OK] Memory: 32768MB DDR5 — VERIFIED', delay: 25 },
  { text: '  [OK] GPU: NEURAL MATRIX X1 — ONLINE', delay: 25 },
  { text: '  [OK] Quantum Processor: 128 cores — ACTIVE', delay: 25 },
  { text: '', delay: 0 },
  { text: '> Loading neural subsystems...', delay: 40 },
  { text: '  [OK] Language Model Interface — CONNECTED', delay: 25 },
  { text: '  [OK] Gemini 2.5 Flash Bridge — READY', delay: 25 },
  { text: '  [OK] Context Memory Engine — INITIALIZED', delay: 25 },
  { text: '', delay: 0 },
  { text: '> Establishing secure AI link...', delay: 50 },
  { text: '  [OK] Firewall: ARMED', delay: 25 },
  { text: '  [OK] Identity: VERIFIED', delay: 25 },
  { text: '', delay: 0 },
  { text: '> All systems nominal.', delay: 40 },
];

const CHAR_SPEED = 18; // ms per character — fast but readable

const TypeLine = ({ text, onComplete }: { text: string; onComplete?: () => void }) => {
  const [displayed, setDisplayed] = useState('');

  useEffect(() => {
    if (!text) { onComplete?.(); return; }
    let i = 0;
    const iv = setInterval(() => {
      setDisplayed(text.substring(0, i + 1));
      i++;
      if (i >= text.length) { clearInterval(iv); onComplete?.(); }
    }, CHAR_SPEED);
    return () => clearInterval(iv);
  }, [text, onComplete]);

  return (
    <div className={`font-mono text-xs leading-5 ${
      text.startsWith('  [OK]') ? 'text-emerald-400/85'
      : text.startsWith('>') ? 'text-primary'
      : 'text-muted-foreground/70'
    }`}>
      {displayed || '\u00A0'}
    </div>
  );
};

const OrbPowerUp = ({ progress }: { progress: number }) => {
  const a = progress / 100;
  return (
    <div className="flex flex-col items-center gap-4 my-6">
      <div className="relative w-28 h-28 flex items-center justify-center">
        {[0.62, 0.78, 0.92, 1.08].map((scale, i) => (
          <div
            key={i}
            className="absolute rounded-full border"
            style={{
              width: `${scale * 100}%`, height: `${scale * 100}%`,
              borderColor: `rgba(66,153,225,${a * (0.38 - i * 0.06)})`,
              animation: `rotate-ring ${9 + i*4}s linear infinite ${i%2===1?'reverse':''}`,
              opacity: a,
            }}
          />
        ))}
        <div
          className="absolute rounded-full transition-all duration-300"
          style={{
            width: '54%', height: '54%',
            background: 'radial-gradient(circle at 32% 32%, #93c5fd, #3b82f6)',
            boxShadow: `0 0 ${a*38}px rgba(59,130,246,${a*0.8}), 0 0 ${a*75}px rgba(59,130,246,${a*0.35})`,
            opacity: a,
          }}
        />
        <div className="absolute w-4 h-4 rounded-full bg-white" style={{ opacity: a * 0.88 }} />
      </div>
      <div className="text-center">
        <div className="text-primary font-mono text-xs tracking-widest uppercase">AI CORE</div>
        <div className="text-primary/55 font-mono text-[10px]">{Math.floor(a*100)}% POWER</div>
      </div>
    </div>
  );
};

export const BootSequence = () => {
  const [lineIndex, setLineIndex]     = useState(0);
  const [visibleLines, setVisible]    = useState<string[]>([]);
  const [stage, setStage]             = useState<'lines'|'orb'|'progress'|'ready'|'done'>('lines');
  const [progress, setProgress]       = useState(0);
  const [flash, setFlash]             = useState(false);
  const [isVisible]                   = useState(() => localStorage.getItem('synapse-booted') !== 'true');
  const { playBoot, playSuccess }      = useAudio();
  const containerRef                   = useRef<HTMLDivElement>(null);
  const alive                          = useRef(true);

  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  useEffect(() => { if (isVisible) playBoot(); }, [isVisible, playBoot]);

  // Advance through typed lines
  useEffect(() => {
    if (!isVisible || stage !== 'lines') return;
    if (lineIndex >= BOOT_LINES.length) {
      const t = setTimeout(() => { if (alive.current) setStage('orb'); }, 250);
      return () => clearTimeout(t);
    }
    const line = BOOT_LINES[lineIndex];
    const wait = line.text.length * CHAR_SPEED + line.delay + 80;
    setVisible(p => [...p, line.text]);
    const t = setTimeout(() => { if (alive.current) setLineIndex(i => i + 1); }, wait);
    return () => clearTimeout(t);
  }, [isVisible, stage, lineIndex]);

  // Orb power-up → progress
  useEffect(() => {
    if (!isVisible || stage !== 'orb') return;
    const t = setTimeout(async () => {
      if (!alive.current) return;
      setStage('progress');
      for (let i = 0; i <= 100; i += 3) {
        if (!alive.current) return;
        await new Promise(r => setTimeout(r, 30));
        setProgress(i);
      }
      if (!alive.current) return;
      setProgress(100);
      setStage('ready');
      playSuccess();
      await new Promise(r => setTimeout(r, 900));
      if (!alive.current) return;
      setFlash(true);
      await new Promise(r => setTimeout(r, 160));
      if (!alive.current) return;
      complete();
    }, 1600);
    return () => clearTimeout(t);
  }, [isVisible, stage, playSuccess]);

  useEffect(() => {
    containerRef.current?.scrollTo({ top: containerRef.current.scrollHeight, behavior: 'smooth' });
  }, [visibleLines, stage]);

  const complete = () => {
    localStorage.setItem('synapse-booted', 'true');
    setStage('done');
  };

  if (!isVisible || stage === 'done') return null;

  return (
    <AnimatePresence>
      <motion.div
        key="boot"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.7 }}
        className="fixed inset-0 z-[9999] bg-[#010208] font-mono flex flex-col overflow-hidden"
      >
        {/* White flash */}
        <div
          className="absolute inset-0 bg-white z-50 pointer-events-none transition-opacity duration-150"
          style={{ opacity: flash ? 0.92 : 0 }}
        />

        {/* Static scanlines */}
        <div
          className="absolute inset-0 z-10 pointer-events-none"
          style={{ background: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,255,0,0.015) 3px, rgba(0,255,0,0.015) 4px)' }}
        />

        {/* Moving scan beam */}
        <motion.div
          className="absolute left-0 right-0 h-[2px] pointer-events-none z-20"
          style={{ background: 'linear-gradient(to right, transparent, rgba(66,153,225,0.15), transparent)' }}
          animate={{ top: ['0%', '100%'] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
        />

        <div className="relative z-30 flex flex-col h-full p-5 md:p-10">
          {/* Header */}
          <div className="border-b border-primary/18 pb-3 mb-5 flex justify-between items-center flex-shrink-0">
            <span className="text-primary/90 text-[10px] tracking-[0.35em] uppercase font-bold">
              SYNAPSE SHADOW BOOT LOADER v3.0
            </span>
            <span className="text-primary/35 text-[10px] font-mono tabular-nums">
              {new Date().toISOString().slice(0, 19)}
            </span>
          </div>

          {/* Lines scroll area */}
          <div
            ref={containerRef}
            className="flex-1 overflow-y-auto flex flex-col gap-0.5 min-h-0"
            style={{ maskImage: 'linear-gradient(to bottom, transparent 0%, black 6%, black 94%, transparent 100%)' }}
          >
            {visibleLines.map((line, i) => (
              <div
                key={i}
                className={`text-xs leading-5 font-mono ${
                  line.startsWith('  [OK]') ? 'text-emerald-400/80'
                  : line.startsWith('>') ? 'text-primary'
                  : line === '' ? 'h-2'
                  : 'text-muted-foreground/65'
                }`}
              >
                {line || '\u00A0'}
              </div>
            ))}
            {stage === 'lines' && lineIndex < BOOT_LINES.length && (
              <TypeLine text={BOOT_LINES[lineIndex]?.text ?? ''} onComplete={() => {}} />
            )}
          </div>

          {/* Orb */}
          {(stage === 'orb' || stage === 'progress' || stage === 'ready') && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex-shrink-0 mt-4">
              <OrbPowerUp progress={stage === 'orb' ? 0 : stage === 'ready' ? 100 : progress} />
            </motion.div>
          )}

          {/* Progress bar */}
          {(stage === 'progress' || stage === 'ready') && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 flex-shrink-0">
              <div className="flex justify-between mb-1.5 text-[10px] font-mono text-primary/65 uppercase tracking-wider">
                <span>SYSTEM INITIALIZATION</span>
                <span className="tabular-nums">{Math.min(progress, 100)}%</span>
              </div>
              <div className="w-full h-[3px] bg-primary/10 rounded-full overflow-hidden border border-primary/15">
                <motion.div
                  className="h-full rounded-full relative overflow-hidden"
                  style={{
                    width: `${Math.min(progress, 100)}%`,
                    background: 'linear-gradient(to right, hsl(var(--primary)), hsl(var(--secondary)))',
                    boxShadow: '0 0 8px hsl(var(--primary)/0.6)',
                  }}
                  transition={{ ease: 'linear' }}
                >
                  <div className="absolute inset-0 bg-white/25 translate-x-[-100%] animate-shimmer" />
                </motion.div>
              </div>

              {stage === 'ready' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-8 text-center"
                >
                  <div className="text-2xl md:text-4xl font-black text-primary neon-text-intense tracking-[0.2em] animate-flicker uppercase">
                    ACCESS GRANTED
                  </div>
                  <div className="text-xs text-primary/45 font-mono tracking-widest mt-2 uppercase">
                    Welcome, Operative.
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </div>

        {/* Skip button */}
        <button
          onClick={complete}
          className="absolute bottom-5 right-5 text-[10px] text-primary/28 hover:text-primary/65 transition-colors uppercase tracking-widest font-mono z-40"
        >
          [skip sequence]
        </button>
      </motion.div>
    </AnimatePresence>
  );
};
