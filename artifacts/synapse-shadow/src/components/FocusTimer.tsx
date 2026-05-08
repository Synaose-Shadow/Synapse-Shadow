import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { useAudio } from '../hooks/useAudio';

interface FocusTimerProps {
  onSessionComplete: () => void;
}

export const FocusTimer = ({ onSessionComplete }: FocusTimerProps) => {
  const WORK_TIME = 25 * 60;
  const BREAK_TIME = 5 * 60;

  const [timeLeft, setTimeLeft] = useState(WORK_TIME);
  const [isActive, setIsActive] = useState(false);
  const [isWork, setIsWork] = useState(true);
  const [sessions, setSessions] = useState(0);
  const { playClick, playSuccess } = useAudio();

  useEffect(() => {
    let interval: number | undefined;

    if (isActive && timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      if (isWork) {
        setSessions(s => s + 1);
        onSessionComplete();
        playSuccess();
        setTimeLeft(BREAK_TIME);
        setIsWork(false);
      } else {
        setTimeLeft(WORK_TIME);
        setIsWork(true);
        playSuccess();
      }
      setIsActive(false);
    }

    return () => clearInterval(interval);
  }, [isActive, timeLeft, isWork, onSessionComplete, playSuccess]);

  const toggleTimer = () => {
    playClick();
    setIsActive(!isActive);
  };
  
  const resetTimer = () => {
    playClick();
    setIsActive(false);
    setTimeLeft(isWork ? WORK_TIME : BREAK_TIME);
  };

  const skipPhase = () => {
    playClick();
    setIsActive(false);
    if (isWork) {
      setTimeLeft(BREAK_TIME);
      setIsWork(false);
    } else {
      setTimeLeft(WORK_TIME);
      setIsWork(true);
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = isWork 
    ? ((WORK_TIME - timeLeft) / WORK_TIME) * 100 
    : ((BREAK_TIME - timeLeft) / BREAK_TIME) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      className="w-full max-w-4xl mx-auto px-4 py-8 flex flex-col items-center justify-center"
    >
      <div className="text-center mb-8">
        <h2 className="text-3xl font-display font-bold text-primary neon-text tracking-widest uppercase mb-2">
          {isWork ? 'Deep Focus' : 'System Cool Down'}
        </h2>
        <p className="text-muted-foreground tracking-widest text-sm">
          Completed Cycles: <span className="text-secondary font-bold">{sessions}</span>
        </p>
      </div>

      <div className="relative w-64 h-64 md:w-80 md:h-80 flex items-center justify-center mb-12">
        {/* Progress Ring Background */}
        <svg className="absolute inset-0 w-full h-full -rotate-90">
          <circle
            cx="50%"
            cy="50%"
            r="48%"
            className="stroke-primary/20 fill-none"
            strokeWidth="4"
          />
          <circle
            cx="50%"
            cy="50%"
            r="48%"
            className={`fill-none transition-all duration-1000 ${isWork ? 'stroke-primary' : 'stroke-secondary'}`}
            strokeWidth="4"
            strokeDasharray="300"
            strokeDashoffset={300 - (progress / 100) * 300}
            pathLength="100"
          />
        </svg>
        
        {/* Glowing inner orb */}
        <div className={`absolute inset-4 rounded-full opacity-20 blur-xl ${isActive ? 'animate-pulse' : ''} ${isWork ? 'bg-primary' : 'bg-secondary'}`} />

        <div className="relative z-10 flex flex-col items-center">
          <span className="font-mono text-6xl md:text-7xl font-bold tracking-tighter text-foreground drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </span>
        </div>
      </div>

      <div className="flex gap-6">
        <button
          onClick={toggleTimer}
          className="p-6 rounded-full glass-card hover:bg-primary/20 transition-all group btn-glow"
        >
          {isActive ? (
            <Pause className="w-8 h-8 text-primary group-hover:scale-110 transition-transform" />
          ) : (
            <Play className="w-8 h-8 text-primary group-hover:scale-110 transition-transform translate-x-0.5" />
          )}
        </button>
        <button
          onClick={resetTimer}
          className="p-6 rounded-full glass-card hover:bg-destructive/20 transition-all group"
        >
          <RotateCcw className="w-8 h-8 text-destructive group-hover:scale-110 transition-transform" />
        </button>
        <button
          onClick={skipPhase}
          className="px-6 py-4 rounded-full glass-card hover:bg-secondary/20 transition-all font-bold tracking-widest text-secondary text-sm uppercase"
        >
          Skip
        </button>
      </div>
    </motion.div>
  );
};
