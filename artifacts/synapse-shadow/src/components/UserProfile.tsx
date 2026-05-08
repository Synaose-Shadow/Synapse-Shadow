import { useState, useEffect, useRef } from 'react';
import { Shield, Zap, Target, Trophy, Flame, Star } from 'lucide-react';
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

const BADGES = [
  { id: 'first', name: 'Initiate', icon: Shield, req: 10, type: 'xp', desc: 'First generation', color: 'text-blue-400', glow: 'rgba(59,130,246,0.4)' },
  { id: 'novice', name: 'Operator', icon: Target, req: 100, type: 'xp', desc: '100 XP earned', color: 'text-green-400', glow: 'rgba(34,197,94,0.4)' },
  { id: 'streak', name: 'Consistent', icon: Flame, req: 5, type: 'streak', desc: '5 day streak', color: 'text-orange-400', glow: 'rgba(249,115,22,0.4)' },
  { id: 'master', name: 'Architect', icon: Trophy, req: 500, type: 'xp', desc: '500 XP earned', color: 'text-purple-400', glow: 'rgba(168,85,247,0.4)' },
  { id: 'elite', name: 'Prime', icon: Zap, req: 1000, type: 'xp', desc: '1000 XP — Elite', color: 'text-yellow-400', glow: 'rgba(234,179,8,0.4)' },
  { id: 'legend', name: 'Legend', icon: Star, req: 5000, type: 'xp', desc: '5000 XP — Legend', color: 'text-pink-400', glow: 'rgba(236,72,153,0.4)' },
];

const LEVEL_TITLES: Record<number, string> = {
  1: 'Initiate',
  2: 'Operative',
  3: 'Specialist',
  4: 'Strategist',
  5: 'Commander',
  6: 'Architect',
  7: 'Prime',
  8: 'Shadow',
  9: 'Apex',
  10: 'Legend',
};

export const UserProfile = ({ stats }: UserProfileProps) => {
  const level = Math.min(10, Math.floor(stats.xp / 100) + 1);
  const xpForCurrentLevel = (level - 1) * 100;
  const xpIntoLevel = stats.xp - xpForCurrentLevel;
  const xpToNext = 100;
  const progress = Math.min(100, (xpIntoLevel / xpToNext) * 100);

  const prevXpRef = useRef(stats.xp);
  const prevLevelRef = useRef(level);
  const [xpGains, setXpGains] = useState<{ id: number; amount: number }[]>([]);
  const [levelUp, setLevelUp] = useState(false);

  useEffect(() => {
    if (stats.xp > prevXpRef.current) {
      const diff = stats.xp - prevXpRef.current;
      const gain = { id: Date.now(), amount: diff };
      setXpGains(prev => [...prev, gain]);
      setTimeout(() => setXpGains(prev => prev.filter(g => g.id !== gain.id)), 2200);

      if (level > prevLevelRef.current) {
        setLevelUp(true);
        setTimeout(() => setLevelUp(false), 700);
      }
    }
    prevXpRef.current = stats.xp;
    prevLevelRef.current = level;
  }, [stats.xp, level]);

  const levelTitle = LEVEL_TITLES[level] ?? 'Operative';

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 mb-8 relative">
      {/* Floating XP gains */}
      <AnimatePresence>
        {xpGains.map(gain => (
          <motion.div
            key={gain.id}
            className="absolute left-[12%] top-2 text-secondary font-black text-2xl neon-text pointer-events-none z-50 font-mono"
            style={{ textShadow: '0 0 20px rgba(139,92,246,0.8)' }}
            initial={{ opacity: 0, y: 0, scale: 0.6 }}
            animate={{ opacity: [0, 1, 1, 0], y: -70, scale: [0.6, 1.3, 1, 0.9] }}
            transition={{ duration: 2.0, ease: [0.4, 0, 0.2, 1] }}
          >
            +{gain.amount} XP
          </motion.div>
        ))}
      </AnimatePresence>

      <div className="glass-card rounded-2xl p-5 md:p-7 flex flex-col md:flex-row gap-6 items-center md:items-stretch relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/3 via-transparent to-secondary/3 pointer-events-none" />

        {/* Level Identity */}
        <div className="flex flex-col items-center text-center min-w-[160px] relative z-10">
          <motion.div
            className={`w-20 h-20 rounded-full border-2 border-primary/50 flex items-center justify-center mb-3 relative cursor-default ${levelUp ? 'animate-level-up' : ''}`}
            style={levelUp ? { boxShadow: '0 0 40px rgba(139,92,246,0.6)' } : {}}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/25 to-secondary/10 rounded-full" />
            <div
              className="absolute inset-0 rounded-full animate-pulse-glow opacity-60"
              style={{ background: 'radial-gradient(circle, transparent 40%, hsl(var(--primary) / 0.15) 100%)' }}
            />
            <div
              className="absolute inset-[-8px] rounded-full border border-secondary/20"
              style={{ animation: 'rotate-ring 8s linear infinite' }}
            />
            <span className="text-2xl font-display font-black text-primary drop-shadow-[0_0_10px_rgba(var(--primary)_/_0.9)] relative z-10">
              {level}
            </span>
          </motion.div>
          <div className="text-xs font-mono text-primary tracking-widest uppercase font-bold">{levelTitle}</div>
          <div className="text-[10px] text-muted-foreground mt-0.5 font-mono">{stats.xp} XP total</div>
        </div>

        {/* Stats + Progress */}
        <div className="flex-1 w-full flex flex-col justify-between relative z-10 gap-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { label: 'Day Streak', value: stats.streak, icon: Flame, color: 'text-orange-400', bg: 'bg-orange-400/10' },
              { label: 'Generations', value: stats.totalGenerations, icon: Zap, color: 'text-primary', bg: 'bg-primary/10' },
              { label: 'Level', value: level, icon: Star, color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
            ].map(({ label, value, icon: Icon, color, bg }) => (
              <div key={label} className={`${bg} p-3 rounded-xl border border-white/5 flex flex-col items-center justify-center text-center`}>
                <Icon className={`w-4 h-4 ${color} mb-1.5`} />
                <div className="text-xl font-bold font-mono text-foreground">{value}</div>
                <div className="text-[9px] text-muted-foreground uppercase tracking-widest mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          {/* XP Progress */}
          <div>
            <div className="flex justify-between text-[10px] font-mono text-muted-foreground mb-1.5 uppercase tracking-widest">
              <span>XP Progress — Level {level}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-background/50 rounded-full h-2 overflow-hidden border border-border/40 relative">
              <motion.div
                className="h-full rounded-full relative overflow-hidden"
                style={{ background: 'linear-gradient(to right, hsl(var(--primary)), hsl(var(--secondary)))' }}
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
              >
                <div className="absolute inset-0 bg-white/20 translate-x-[-100%] animate-shimmer" />
              </motion.div>
            </div>
            <div className="text-[9px] text-right text-muted-foreground font-mono mt-1">
              {100 - Math.floor(xpIntoLevel % 100)} XP to next level
            </div>
          </div>
        </div>

        {/* Badges */}
        <div className="w-full md:w-auto flex flex-row md:flex-col flex-wrap justify-center md:justify-start gap-2 relative z-10">
          <div className="w-full text-[9px] font-mono text-muted-foreground/50 uppercase tracking-widest text-center md:text-left mb-1 hidden md:block">Achievements</div>
          <div className="grid grid-cols-3 md:grid-cols-2 gap-2">
            {BADGES.map(badge => {
              const unlocked = badge.type === 'streak' ? stats.streak >= badge.req : stats.xp >= badge.req;
              const Icon = badge.icon;
              return (
                <motion.div
                  key={badge.id}
                  title={`${badge.name}: ${badge.desc}`}
                  className={`p-2.5 rounded-xl border flex flex-col items-center justify-center text-center transition-all duration-300 ${
                    unlocked
                      ? 'border-primary/20 bg-card/60'
                      : 'border-border/20 bg-background/20 opacity-25 grayscale'
                  }`}
                  style={unlocked ? { boxShadow: `0 0 12px ${badge.glow}` } : {}}
                  whileHover={unlocked ? { scale: 1.08 } : {}}
                >
                  <Icon className={`w-4 h-4 mb-1 ${unlocked ? badge.color : 'text-muted-foreground'}`} />
                  <span className="text-[8px] font-bold uppercase tracking-wide leading-tight text-foreground/80">{badge.name}</span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
