import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { useShadowMode } from '../hooks/useShadowMode';

interface HeroProps {
  onScrollDown: () => void;
}

export const Hero = ({ onScrollDown }: HeroProps) => {
  const { isShadowMode } = useShadowMode();

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center pt-20 pb-10 overflow-hidden">
      <div className="z-10 flex flex-col items-center text-center px-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="relative w-48 h-48 md:w-64 md:h-64 mb-12 flex items-center justify-center"
        >
          {/* Glowing Orb */}
          <div className={`absolute inset-0 rounded-full blur-2xl opacity-50 ${isShadowMode ? 'bg-red-600' : 'bg-blue-500'} animate-pulse-glow`} />
          <div className={`absolute w-32 h-32 md:w-40 md:h-40 rounded-full ${isShadowMode ? 'bg-red-600' : 'bg-blue-500'} shadow-[0_0_50px_rgba(var(--primary)_/_0.8)]`} />
          
          {/* Rotating Rings */}
          <div className="absolute inset-[-10%] rounded-full border-2 border-primary/30 border-t-primary animate-rotate-ring" />
          <div className="absolute inset-[0%] rounded-full border-2 border-secondary/30 border-b-secondary animate-rotate-ring-reverse" />
          <div className="absolute inset-[10%] rounded-full border border-primary/20 border-l-primary animate-rotate-ring" style={{ animationDuration: '7s' }} />
        </motion.div>

        <motion.h1
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-5xl md:text-7xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-br from-primary to-secondary neon-text mb-4"
        >
          SYNAPSE SHADOW
        </motion.h1>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-xl md:text-2xl text-muted-foreground font-medium tracking-[0.2em] uppercase"
        >
          Discipline. Strategy. Execution.
        </motion.p>

        <motion.button
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          onClick={onScrollDown}
          className="mt-16 p-4 rounded-full border border-primary/30 text-primary hover:bg-primary/10 transition-colors animate-bounce cursor-pointer"
        >
          <ArrowDown className="w-6 h-6" />
        </motion.button>
      </div>
    </section>
  );
};
