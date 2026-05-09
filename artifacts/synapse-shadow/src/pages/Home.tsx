import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ParticleBackground } from "../components/ParticleBackground";
import { FocusTimer } from "../components/FocusTimer";
import { SavedOutputs, SavedOutput } from "../components/SavedOutputs";
import { CommandBar } from "../components/CommandBar";
import { SystemMessage, useSystemMessage } from "../components/SystemMessage";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useUsageQuota } from "../hooks/useUsageQuota";
import { useShadowMode } from "../hooks/useShadowMode";
import { Fingerprint, Terminal, Volume2, VolumeX, Timer, Flame, X } from "lucide-react";
import { useToast } from "../hooks/use-toast";
import { BootSequence } from "../components/BootSequence";
import { CursorTrail } from "../components/CursorTrail";
import { CommandConsole } from "../components/CommandConsole";
import { useAudio } from "../hooks/useAudio";

interface UserStats {
  streak: number;
  totalGenerations: number;
  lastActive: number;
}

export default function Home() {
  const { isShadowMode, toggleShadowMode } = useShadowMode();
  const { toast } = useToast();
  const { playClick, playAmbientStart, playAmbientStop } = useAudio();
  const quota = useUsageQuota();

  const defaultStats: UserStats = { streak: 0, totalGenerations: 0, lastActive: Date.now() };
  const [stats, setStats] = useLocalStorage<UserStats>("synapse-user-stats", defaultStats);
  const [savedOutputs, setSavedOutputs] = useLocalStorage<SavedOutput[]>("synapse-saved-outputs", []);

  const [isConsoleOpen, setIsConsoleOpen]   = useState(false);
  const [isAmbientOn, setIsAmbientOn]       = useState(false);
  const [showFocusTimer, setShowFocusTimer] = useState(false);

  const { trigger: sysMsgTrigger, notifyGeneration } = useSystemMessage();

  // Streak tracking
  useEffect(() => {
    const now = Date.now();
    const lastDay = new Date(stats.lastActive).setHours(0,0,0,0);
    const today   = new Date(now).setHours(0,0,0,0);
    const diff    = Math.round((today - lastDay) / 86400000);
    if      (diff === 1) setStats(p => ({ ...p, streak: p.streak + 1, lastActive: now }));
    else if (diff > 1)  setStats(p => ({ ...p, streak: 0,            lastActive: now }));
    else                setStats(p => ({ ...p,                        lastActive: now }));
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === '`' || e.key === '/')) {
        e.preventDefault(); setIsConsoleOpen(p => !p);
      }
      if (e.key === 'Escape') {
        setIsConsoleOpen(false);
        setShowFocusTimer(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleGenerationComplete = () => {
    setStats(prev => ({
      ...prev,
      totalGenerations: prev.totalGenerations + 1,
      lastActive: Date.now(),
    }));
    notifyGeneration();
  };

  const handleSaveOutput = (toolName: string, content: string, isFavorite = false) => {
    const item: SavedOutput = {
      id: Math.random().toString(36).slice(2),
      toolName, content,
      timestamp: Date.now(),
      isFavorite,
    };
    setSavedOutputs(prev => [item, ...prev]);
  };

  const handleToggleFavorite = (id: string) => {
    setSavedOutputs(prev => prev.map(o => o.id === id ? { ...o, isFavorite: !o.isFavorite } : o));
  };

  const handleDeleteOutput = (id: string) => setSavedOutputs(prev => prev.filter(o => o.id !== id));
  const handleClearAll     = () => setSavedOutputs([]);

  const onToggleShadow = () => {
    toggleShadowMode();
    playClick();
    toast({
      title: isShadowMode ? "SYSTEM RESTORED" : "SHADOW MODE ACTIVATED",
      description: isShadowMode ? "Standard operating parameters active." : "Overriding system protocols...",
      variant: isShadowMode ? "default" : "destructive",
    });
  };

  const onToggleAmbient = () => {
    playClick();
    if (isAmbientOn) { playAmbientStop(); setIsAmbientOn(false); }
    else             { playAmbientStart(); setIsAmbientOn(true); }
  };

  // Extended stats type for CommandConsole compatibility
  const fullStats = { ...stats, xp: stats.totalGenerations * 10 };
  const setFullStats = (updater: React.SetStateAction<typeof fullStats>) => {
    const next = typeof updater === 'function' ? updater(fullStats) : updater;
    setStats({ streak: next.streak, totalGenerations: next.totalGenerations, lastActive: next.lastActive });
  };

  return (
    <div className={`min-h-[100dvh] w-full text-foreground relative overflow-x-hidden`}>
      <BootSequence />
      <CursorTrail />
      <ParticleBackground />

      {/* ── NAVBAR ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-primary/12 bg-background/88 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 h-13 flex justify-between items-center gap-2" style={{ height: 52 }}>

          {/* Logo */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.55 }}
              className="p-1.5 rounded-lg bg-primary/10 border border-primary/20"
            >
              <Terminal className="w-3.5 h-3.5 text-primary" />
            </motion.div>
            <div>
              <span className="text-primary font-display font-black text-xs tracking-[0.2em] uppercase leading-none">
                Synapse Shadow
              </span>
              <div className="text-[8px] font-mono text-muted-foreground/45 tracking-widest uppercase">
                Neural OS
              </div>
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-1.5 md:gap-2">

            {/* Streak */}
            {stats.streak > 0 && (
              <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full border border-orange-400/25 bg-orange-400/8 text-orange-400">
                <Flame className="w-3 h-3" />
                <span className="text-[9px] font-bold font-mono">{stats.streak}</span>
              </div>
            )}

            {/* Quota pill */}
            <div className={`hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full border text-[9px] font-mono cursor-default ${
              quota.isPremium
                ? 'border-yellow-400/25 bg-yellow-400/8 text-yellow-400/80'
                : quota.remaining <= 3
                ? 'border-destructive/25 bg-destructive/8 text-destructive/70'
                : 'border-primary/18 bg-primary/5 text-primary/55'
            }`}>
              {quota.isPremium ? 'PRO' : `${quota.remaining}/${quota.limit}`}
            </div>

            {/* Focus timer */}
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => { playClick(); setShowFocusTimer(true); }}
              className="p-2 rounded-lg text-muted-foreground/50 hover:text-primary hover:bg-primary/10 border border-transparent transition-all"
              title="Focus Timer"
            >
              <Timer className="w-3.5 h-3.5" />
            </motion.button>

            {/* Ambient */}
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={onToggleAmbient}
              className={`p-2 rounded-lg border transition-all ${
                isAmbientOn
                  ? 'text-secondary bg-secondary/12 border-secondary/28 shadow-[0_0_10px_hsl(var(--secondary)/0.25)]'
                  : 'text-muted-foreground/50 hover:text-primary hover:bg-primary/10 border-transparent'
              }`}
              title="Ambient audio"
            >
              {isAmbientOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </motion.button>

            {/* Shadow mode */}
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={onToggleShadow}
              className={`p-2 rounded-lg border transition-all ${
                isShadowMode
                  ? 'text-destructive bg-destructive/10 border-destructive/28 shadow-[0_0_12px_rgba(255,0,0,0.3)]'
                  : 'text-muted-foreground/50 hover:text-primary hover:bg-primary/10 border-transparent'
              }`}
              title="Shadow Override"
            >
              <Fingerprint className="w-3.5 h-3.5" />
            </motion.button>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      </nav>

      {/* ── IDENTITY STRIP ── */}
      <div className="pt-[60px] pb-6 flex flex-col items-center text-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16,1,0.3,1] }}
          className="flex flex-col items-center gap-2 mt-6"
        >
          {/* Mini orb */}
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center mb-1"
            style={{
              background: 'radial-gradient(circle at 35% 35%, hsl(var(--primary)/0.6), hsl(var(--primary)/0.15))',
              boxShadow: '0 0 20px hsl(var(--primary)/0.35), 0 0 40px hsl(var(--primary)/0.12)',
              animation: 'orb-pulse 2.8s ease-in-out infinite',
            }}
          />
          <h1 className="text-primary font-display font-black text-lg md:text-xl tracking-[0.22em] uppercase neon-text-subtle">
            Synapse Shadow
          </h1>
          <p className="text-[10px] text-muted-foreground/45 font-mono tracking-[0.35em] uppercase">
            Discipline&nbsp;·&nbsp;Strategy&nbsp;·&nbsp;Execution
          </p>
        </motion.div>
      </div>

      {/* ── COMMAND BAR (above fold) ── */}
      <section className="px-4 pb-16">
        <CommandBar
          onSaveOutput={handleSaveOutput}
          onGenerationComplete={handleGenerationComplete}
          isPremium={quota.isPremium}
          canGenerate={quota.canGenerate}
          remaining={quota.remaining}
          usedToday={quota.usedToday}
          limit={quota.limit}
          consumeQuota={quota.consume}
        />
      </section>

      {/* ── DATA CORE ── */}
      <SavedOutputs
        outputs={savedOutputs}
        onDelete={handleDeleteOutput}
        onToggleFavorite={handleToggleFavorite}
        onClearAll={handleClearAll}
      />

      {/* Footer spacer */}
      <div className="h-24" />

      {/* ── FOCUS TIMER MODAL ── */}
      <AnimatePresence>
        {showFocusTimer && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowFocusTimer(false)}
              className="fixed inset-0 z-[200] bg-black/65 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 30 }}
              transition={{ type: 'spring', damping: 26, stiffness: 260 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-[201] max-w-2xl mx-auto"
            >
              <div className="relative">
                <button
                  onClick={() => setShowFocusTimer(false)}
                  className="absolute top-4 right-4 z-10 p-1.5 rounded-lg text-muted-foreground/50 hover:text-primary hover:bg-primary/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
                <FocusTimer onSessionComplete={() => {
                  handleGenerationComplete();
                  toast({ title: "Focus cycle complete" });
                }} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── COMMAND CONSOLE ── */}
      <CommandConsole
        isOpen={isConsoleOpen}
        onClose={() => setIsConsoleOpen(false)}
        stats={fullStats}
        setStats={setFullStats as any}
        toggleShadowMode={toggleShadowMode}
        isShadowMode={isShadowMode}
        activatePremium={quota.activatePremium}
      />

      {/* ── SYSTEM MESSAGES ── */}
      <SystemMessage trigger={sysMsgTrigger} />
    </div>
  );
}
