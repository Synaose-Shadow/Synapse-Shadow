import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAudio } from '../hooks/useAudio';

const Typewriter = ({ text, onComplete }: { text: string, onComplete?: () => void }) => {
  const [displayed, setDisplayed] = useState('');
  
  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setDisplayed(text.substring(0, i + 1));
      i++;
      if (i >= text.length) {
        clearInterval(interval);
        if (onComplete) onComplete();
      }
    }, 50);
    return () => clearInterval(interval);
  }, [text, onComplete]);

  return <span>{displayed}</span>;
};

export const BootSequence = () => {
  const [stage, setStage] = useState(0);
  const [progress, setProgress] = useState(0);
  const [flash, setFlash] = useState(false);
  const [isVisible, setIsVisible] = useState(() => {
    const isBooted = localStorage.getItem('synapse-booted') === 'true';
    return !isBooted;
  });
  const { playBoot } = useAudio();

  useEffect(() => {
    if (!isVisible) return;
    
    playBoot();

    let mounted = true;
    const runSequence = async () => {
      if (!mounted) return;
      await new Promise(r => setTimeout(r, 500));
      if (!mounted) return;
      setStage(1);
      await new Promise(r => setTimeout(r, 1200));
      if (!mounted) return;
      setStage(2);
      await new Promise(r => setTimeout(r, 1200));
      if (!mounted) return;
      setStage(3);
      await new Promise(r => setTimeout(r, 1000));
      if (!mounted) return;
      
      setStage(4);
      for (let i = 0; i <= 100; i += 4) {
        if (!mounted) return;
        setProgress(i > 100 ? 100 : i);
        await new Promise(r => setTimeout(r, 50));
      }
      
      if (!mounted) return;
      setStage(5);
      await new Promise(r => setTimeout(r, 800));
      if (!mounted) return;
      
      setFlash(true);
      await new Promise(r => setTimeout(r, 100));
      if (!mounted) return;
      
      handleComplete();
    };

    runSequence();
    return () => { mounted = false; };
  }, [isVisible, playBoot]);

  const handleComplete = () => {
    localStorage.setItem('synapse-booted', 'true');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.05 }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
        className="fixed inset-0 z-[9999] bg-black text-primary font-mono flex flex-col p-8 md:p-16 overflow-hidden"
      >
        <div className={`absolute inset-0 bg-white transition-opacity duration-100 pointer-events-none ${flash ? 'opacity-100 z-50' : 'opacity-0'}`} />
        
        <div className="flex flex-col gap-4 text-lg md:text-2xl neon-text max-w-3xl animate-flicker">
          {stage >= 1 && <div><Typewriter text="> SYNAPSE SHADOW v2.0" /></div>}
          {stage >= 2 && <div><Typewriter text="> Initializing neural pathways..." /></div>}
          {stage >= 3 && <div><Typewriter text="> Scanning threat vectors..." /></div>}
          
          {stage >= 4 && (
            <div className="mt-8">
              <div className="flex justify-between mb-2 text-sm md:text-base">
                <span>SYSTEM BOOT</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full h-2 bg-primary/20 rounded overflow-hidden">
                <div 
                  className="h-full bg-primary shadow-[0_0_10px_rgba(var(--primary)_/_0.8)]" 
                  style={{ width: `${progress}%` }} 
                />
              </div>
            </div>
          )}
          
          {stage >= 5 && (
            <div className="mt-8 text-2xl md:text-4xl font-bold text-center">
              <Typewriter text="SYSTEM READY. ACCESS GRANTED." />
            </div>
          )}
        </div>

        <button 
          onClick={handleComplete}
          className="absolute bottom-8 right-8 text-xs text-primary/50 hover:text-primary transition-colors uppercase tracking-widest"
        >
          [Skip Sequence]
        </button>
      </motion.div>
    </AnimatePresence>
  );
};
