import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAudio } from '../hooks/useAudio';

const BOOT_LINES = [
  { text: '> SYNAPSE SHADOW OS v3.0.0', delay: 0 },
  { text: '> Copyright (c) 2025 SYNAPSE CORP. All rights reserved.', delay: 80 },
  { text: '', delay: 0 },
  { text: '> Initializing BIOS...', delay: 40 },
  { text: '  [OK] Memory: 32768MB DDR5 — VERIFIED', delay: 40 },
  { text: '  [OK] GPU: NEURAL MATRIX X1 — ONLINE', delay: 40 },
  { text: '  [OK] Quantum Processor: 128 cores — ACTIVE', delay: 40 },
  { text: '', delay: 0 },
  { text: '> Loading neural subsystems...', delay: 60 },
  { text: '  [OK] Language Model Interface — CONNECTED', delay: 50 },
  { text: '  [OK] Gemini 2.5 Flash Bridge — READY', delay: 50 },
  { text: '  [OK] Context Memory Engine — INITIALIZED', delay: 50 },
  { text: '  [OK] Cryptographic Vault — SEALED', delay: 50 },
  { text: '', delay: 0 },
  { text: '> Scanning threat vectors...', delay: 60 },
  { text: '  [OK] No anomalies detected.', delay: 40 },
  { text: '  [OK] Firewall: ARMED', delay: 40 },
  { text: '  [OK] Identity protocol: ACTIVE', delay: 40 },
  { text: '', delay: 0 },
  { text: '> Establishing secure link to AI core...', delay: 80 },
];

const TypeLine = ({ text, speed = 35, onComplete }: { text: string; speed?: number; onComplete?: () => void }) => {
  const [displayed, setDisplayed] = useState('');

  useEffect(() => {
    if (text === '') {
      onComplete?.();
      return;
    }
    let i = 0;
    const iv = setInterval(() => {
      setDisplayed(text.substring(0, i + 1));
      i++;
      if (i >= text.length) {
        clearInterval(iv);
        onComplete?.();
      }
    }, speed);
    return () => clearInterval(iv);
  }, [text, speed, onComplete]);

  return (
    <div className={`font-mono text-sm md:text-base ${text.startsWith('  [OK]') ? 'text-primary/80' : text.startsWith('>') ? 'text-primary' : 'text-muted-foreground'}`}>
      {displayed || '\u00A0'}
    </div>
  );
};

const OrbPowerUp = ({ progress }: { progress: number }) => {
  const orbAlpha = progress / 100;
  const rings = [0.6, 0.75, 0.9, 1.05];
  return (
    <div className="flex flex-col items-center gap-6 my-4">
      <div className="relative w-32 h-32 flex items-center justify-center">
        {rings.map((scale, i) => (
          <div
            key={i}
            className="absolute rounded-full border"
            style={{
              width: `${scale * 100}%`,
              height: `${scale * 100}%`,
              borderColor: `rgba(66,153,225,${orbAlpha * (0.4 - i * 0.05)})`,
              animation: `rotate-ring ${8 + i * 4}s linear infinite ${i % 2 === 1 ? 'reverse' : ''}`,
              opacity: orbAlpha,
            }}
          />
        ))}
        <div
          className="absolute rounded-full transition-all duration-300"
          style={{
            width: '55%',
            height: '55%',
            background: `radial-gradient(circle at 35% 35%, #93c5fd, #3b82f6)`,
            boxShadow: `0 0 ${orbAlpha * 40}px rgba(59,130,246,${orbAlpha * 0.8}), 0 0 ${orbAlpha * 80}px rgba(59,130,246,${orbAlpha * 0.4})`,
            opacity: orbAlpha,
          }}
        />
        <div
          className="absolute w-5 h-5 rounded-full bg-white"
          style={{ opacity: orbAlpha * 0.9 }}
        />
      </div>
      <div className="text-center">
        <div className="text-primary font-mono text-sm tracking-widest mb-1">AI CORE CHARGING</div>
        <div className="text-primary/60 font-mono text-xs">{Math.floor(orbAlpha * 100)}% POWER</div>
      </div>
    </div>
  );
};

export const BootSequence = () => {
  const [lineIndex, setLineIndex] = useState(0);
  const [visibleLines, setVisibleLines] = useState<string[]>([]);
  const [stage, setStage] = useState<'lines' | 'orb' | 'progress' | 'ready' | 'flash' | 'done'>('lines');
  const [progress, setProgress] = useState(0);
  const [flash, setFlash] = useState(false);
  const [isVisible] = useState(() => localStorage.getItem('synapse-booted') !== 'true');
  const { playBoot, playSuccess } = useAudio();
  const containerRef = useRef<HTMLDivElement>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    playBoot();
  }, [isVisible, playBoot]);

  useEffect(() => {
    if (!isVisible || stage !== 'lines') return;
    if (lineIndex >= BOOT_LINES.length) {
      setTimeout(() => { if (mounted.current) setStage('orb'); }, 300);
      return;
    }
    const line = BOOT_LINES[lineIndex];
    const charTime = line.text.length * 35 + line.delay + 100;
    setVisibleLines(prev => [...prev, line.text]);
    const timer = setTimeout(() => {
      if (mounted.current) setLineIndex(i => i + 1);
    }, charTime);
    return () => clearTimeout(timer);
  }, [isVisible, stage, lineIndex]);

  useEffect(() => {
    if (!isVisible || stage !== 'orb') return;
    const timer = setTimeout(async () => {
      if (!mounted.current) return;
      setStage('progress');
      for (let i = 0; i <= 100; i += 2) {
        if (!mounted.current) return;
        await new Promise(r => setTimeout(r, 40));
        setProgress(i);
      }
      if (!mounted.current) return;
      setStage('ready');
      playSuccess();
      await new Promise(r => setTimeout(r, 1200));
      if (!mounted.current) return;
      setFlash(true);
      await new Promise(r => setTimeout(r, 180));
      if (!mounted.current) return;
      handleComplete();
    }, 2200);
    return () => clearTimeout(timer);
  }, [isVisible, stage, playSuccess]);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [visibleLines, stage]);

  const handleComplete = () => {
    localStorage.setItem('synapse-booted', 'true');
    setStage('done');
  };

  if (!isVisible || stage === 'done') return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.04 }}
        transition={{ duration: 1.0, ease: 'easeInOut' }}
        className="fixed inset-0 z-[9999] bg-black font-mono flex flex-col overflow-hidden"
      >
        {/* Flash overlay */}
        <div
          className="absolute inset-0 bg-white z-50 pointer-events-none transition-opacity duration-150"
          style={{ opacity: flash ? 1 : 0 }}
        />

        {/* Scanline overlay */}
        <div
          className="absolute inset-0 z-10 pointer-events-none opacity-30"
          style={{
            background: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,255,0,0.02) 3px, rgba(0,255,0,0.02) 4px)'
          }}
        />

        {/* Moving scan line */}
        <motion.div
          className="absolute left-0 right-0 h-px bg-primary/20 z-10 pointer-events-none"
          animate={{ top: ['0%', '100%'] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        />

        <div className="relative z-20 flex flex-col h-full p-6 md:p-12">
          {/* Header */}
          <div className="border-b border-primary/20 pb-4 mb-6 flex justify-between items-center">
            <span className="text-primary text-xs tracking-[0.4em] uppercase">SYNAPSE SHADOW BOOT LOADER v3.0</span>
            <span className="text-primary/40 text-xs font-mono">{new Date().toISOString().slice(0,19)}</span>
          </div>

          {/* Boot lines */}
          <div
            ref={containerRef}
            className="flex-1 overflow-hidden flex flex-col gap-0.5 max-h-[45vh] md:max-h-[50vh]"
            style={{ maskImage: 'linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%)' }}
          >
            {visibleLines.map((line, i) => (
              <div
                key={i}
                className={`text-xs md:text-sm font-mono leading-relaxed ${
                  line.startsWith('  [OK]') ? 'text-emerald-400/80'
                  : line.startsWith('>') ? 'text-primary'
                  : line === '' ? 'h-2'
                  : 'text-muted-foreground'
                }`}
              >
                {line || '\u00A0'}
              </div>
            ))}
            {stage === 'lines' && lineIndex < BOOT_LINES.length && (
              <TypeLine
                text={BOOT_LINES[lineIndex]?.text ?? ''}
                speed={28}
                onComplete={() => {}}
              />
            )}
          </div>

          {/* Orb power-up stage */}
          {(stage === 'orb' || stage === 'progress' || stage === 'ready') && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4"
            >
              <OrbPowerUp progress={stage === 'orb' ? 0 : stage === 'ready' ? 100 : progress} />
            </motion.div>
          )}

          {/* Progress bar */}
          {(stage === 'progress' || stage === 'ready') && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-6"
            >
              <div className="flex justify-between mb-2 text-xs font-mono text-primary/70">
                <span>SYSTEM INITIALIZATION</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full h-1.5 bg-primary/10 rounded overflow-hidden border border-primary/20">
                <motion.div
                  className="h-full bg-gradient-to-r from-primary to-secondary"
                  style={{ width: `${progress}%` }}
                  transition={{ ease: 'linear' }}
                />
              </div>
              {stage === 'ready' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-8 text-center"
                >
                  <div className="text-3xl md:text-5xl font-black text-primary neon-text-intense tracking-widest animate-flicker">
                    ACCESS GRANTED
                  </div>
                  <div className="text-sm text-primary/50 font-mono tracking-widest mt-2 uppercase">
                    Welcome, Operative.
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </div>

        <button
          onClick={handleComplete}
          className="absolute bottom-6 right-6 text-xs text-primary/30 hover:text-primary transition-colors uppercase tracking-widest font-mono z-30"
        >
          [skip sequence]
        </button>
      </motion.div>
    </AnimatePresence>
  );
};
