import { useState, useEffect, useRef } from 'react';
import { Shield, Zap, Target, Trophy, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface UserStats {
  xp: number;
  streak: number;
  totalGenerations: number;
  lastActive: number;
}

interface UserProfileProps {
  stats: UserStats;
}

export const UserProfile = ({ stats }: UserProfileProps) => {
  const level = Math.floor(stats.xp / 100) + 1;
  const xpToNextLevel = 100 - (stats.xp % 100);
  const progress = ((stats.xp % 100) / 100) * 100;
  
  const prevXpRef = useRef(stats.xp);
  const [xpGains, setXpGains] = useState<{ id: number, amount: number }[]>([]);

  useEffect(() => {
    if (stats.xp > prevXpRef.current) {
      const diff = stats.xp - prevXpRef.current;
      const newGain = { id: Date.now(), amount: diff };
      setXpGains(prev => [...prev, newGain]);
      
      setTimeout(() => {
        setXpGains(prev => prev.filter(g => g.id !== newGain.id));
      }, 2000);
    }
    prevXpRef.current = stats.xp;
  }, [stats.xp]);

  const badges = [
    { id: 'first', name: 'Initiate', icon: Shield, req: 10, desc: 'Generated first payload', color: 'text-blue-400' },
    { id: 'novice', name: 'Operator', icon: Target, req: 100, desc: 'Reached 100 XP', color: 'text-green-400' },
    { id: 'streak', name: 'Consistent', icon: Flame, req: 5, type: 'streak', desc: '5 Day Streak', color: 'text-orange-400' },
    { id: 'master', name: 'Architect', icon: Trophy, req: 500, desc: 'Reached 500 XP', color: 'text-purple-400' },
    { id: 'elite', name: 'Prime', icon: Zap, req: 1000, desc: 'Reached 1000 XP', color: 'text-yellow-400' },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 mb-12 relative">
      {/* Floating XP Animations */}
      <AnimatePresence>
        {xpGains.map(gain => (
          <motion.div
            key={gain.id}
            initial={{ opacity: 0, y: 0, scale: 0.8 }}
            animate={{ opacity: 1, y: -50, scale: 1.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="absolute left-[15%] top-0 text-secondary font-bold text-xl neon-text pointer-events-none z-50 font-mono"
          >
            +{gain.amount} XP
          </motion.div>
        ))}
      </AnimatePresence>

      <div className="glass-card rounded-2xl p-6 md:p-8 flex flex-col md:flex-row gap-8 items-center md:items-start relative overflow-hidden">
        
        {/* Level Identity */}
        <div className="flex flex-col items-center text-center min-w-[200px] relative">
          <div className="w-24 h-24 rounded-full border-2 border-primary/50 flex items-center justify-center mb-4 relative z-10">
            <div className="absolute inset-0 bg-primary/20 rounded-full animate-pulse-glow" />
            <motion.div
              animate={{ 
                scale: xpGains.length > 0 ? [1, 1.2, 1] : 1,
                opacity: xpGains.length > 0 ? [0.5, 1, 0.5] : 0.5
              }}
              transition={{ duration: 0.5 }}
              className="absolute inset-[-10px] rounded-full border-2 border-secondary blur-sm z-[-1]"
            />
            <span className="text-3xl font-display font-black text-primary drop-shadow-[0_0_8px_rgba(var(--primary)_/_0.8)]">
              L{level}
            </span>
          </div>
          <h3 className="text-xl font-bold uppercase tracking-widest text-foreground">Operative</h3>
          <p className="text-sm text-muted-foreground mt-1 tracking-wider">{stats.xp} Total XP</p>
        </div>

        {/* Stats & Progress */}
        <div className="flex-1 w-full flex flex-col justify-center relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-background/40 p-4 rounded-lg border border-border/50 text-center">
              <Flame className="w-6 h-6 mx-auto mb-2 text-orange-500" />
              <div className="text-2xl font-bold font-mono">{stats.streak}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">Day Streak</div>
            </div>
            <div className="bg-background/40 p-4 rounded-lg border border-border/50 text-center">
              <Zap className="w-6 h-6 mx-auto mb-2 text-primary" />
              <div className="text-2xl font-bold font-mono">{stats.totalGenerations}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">Generations</div>
            </div>
          </div>

          <div className="w-full bg-background/50 rounded-full h-3 mb-2 overflow-hidden border border-border relative">
            {/* Shimmer effect when gaining XP */}
            <motion.div 
              className="absolute inset-0 bg-white/20 z-10 skew-x-[-20deg] w-12 hidden"
              animate={xpGains.length > 0 ? { left: ["-10%", "110%"], display: ["block", "none"] } : {}}
              transition={{ duration: 0.6 }}
            />
            <motion.div 
              className="bg-gradient-to-r from-primary to-secondary h-full relative"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </div>
          <div className="text-xs text-right text-muted-foreground font-mono">
            {xpToNextLevel} XP to Level {level + 1}
          </div>
        </div>

        {/* Badges */}
        <div className="w-full md:w-auto grid grid-cols-3 sm:grid-cols-5 md:grid-cols-2 lg:grid-cols-3 gap-3 relative z-10">
          {badges.map((badge) => {
            const isUnlocked = badge.type === 'streak' 
              ? stats.streak >= badge.req 
              : stats.xp >= badge.req;
            const Icon = badge.icon;
            
            return (
              <div 
                key={badge.id}
                className={`p-3 rounded-lg border flex flex-col items-center justify-center text-center transition-all ${
                  isUnlocked 
                    ? 'bg-card border-primary/30 opacity-100 neon-border' 
                    : 'bg-background border-border/30 opacity-30 grayscale'
                }`}
                title={badge.desc}
              >
                <Icon className={`w-6 h-6 mb-1 ${isUnlocked ? badge.color : 'text-muted-foreground'}`} />
                <span className="text-[10px] font-bold uppercase tracking-wider leading-tight">{badge.name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
