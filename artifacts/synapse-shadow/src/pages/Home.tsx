import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ParticleBackground } from "../components/ParticleBackground";
import { Hero } from "../components/Hero";
import { ToolDashboard, ToolType } from "../components/ToolDashboard";
import { ToolPanel } from "../components/ToolPanel";
import { FocusTimer } from "../components/FocusTimer";
import { SavedOutputs, SavedOutput } from "../components/SavedOutputs";
import { UserProfile, UserStats } from "../components/UserProfile";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useShadowMode } from "../hooks/useShadowMode";
import { Fingerprint, Terminal, Volume2, VolumeX, Cpu } from "lucide-react";
import { useToast } from "../hooks/use-toast";
import { BootSequence } from "../components/BootSequence";
import { CursorTrail } from "../components/CursorTrail";
import { CommandConsole } from "../components/CommandConsole";
import { useAudio } from "../hooks/useAudio";

export default function Home() {
  const [activeTool, setActiveTool] = useState<ToolType | null>(null);
  const { isShadowMode, toggleShadowMode } = useShadowMode();
  const { toast } = useToast();
  const { playClick, playAmbientStart, playAmbientStop } = useAudio();

  const [savedOutputs, setSavedOutputs] = useLocalStorage<SavedOutput[]>("synapse-saved-outputs", []);
  const defaultStats: UserStats = { xp: 0, streak: 0, totalGenerations: 0, lastActive: Date.now() };
  const [stats, setStats] = useLocalStorage<UserStats>("synapse-user-stats", defaultStats);
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);
  const [isAmbientOn, setIsAmbientOn] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Clock update
  useEffect(() => {
    const iv = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(iv);
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === '`' || e.key === '/')) {
        e.preventDefault();
        setIsConsoleOpen(prev => !prev);
      }
      if (e.key === 'Escape' && !isConsoleOpen) setActiveTool(null);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'g') {
        e.preventDefault();
        document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" });
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setActiveTool('focus');
        document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isConsoleOpen]);

  // Streak tracking
  useEffect(() => {
    const now = Date.now();
    const lastD = new Date(stats.lastActive).setHours(0,0,0,0);
    const todayD = new Date(now).setHours(0,0,0,0);
    const diff = Math.round((todayD - lastD) / 86400000);
    if (diff === 1) setStats(p => ({ ...p, streak: p.streak + 1, lastActive: now }));
    else if (diff > 1) setStats(p => ({ ...p, streak: 0, lastActive: now }));
    else setStats(p => ({ ...p, lastActive: now }));
  }, []);

  const handleScrollDown = () => {
    document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleGenerationComplete = () => {
    setStats(prev => ({
      ...prev,
      xp: prev.xp + 10,
      totalGenerations: prev.totalGenerations + 1,
      lastActive: Date.now(),
    }));
  };

  const handleSaveOutput = (toolName: string, content: string) => {
    const newItem: SavedOutput = {
      id: Math.random().toString(36).substring(7),
      toolName,
      content,
      timestamp: Date.now(),
    };
    setSavedOutputs(prev => [newItem, ...prev]);
  };

  const handleDeleteOutput = (id: string) => setSavedOutputs(prev => prev.filter(i => i.id !== id));
  const handleClearAllOutputs = () => setSavedOutputs([]);

  const onToggleShadowMode = () => {
    toggleShadowMode();
    playClick();
    if (!isShadowMode) {
      toast({ title: "SHADOW MODE ACTIVATED", description: "Overriding system protocols...", variant: "destructive" });
    } else {
      toast({ title: "SYSTEM RESTORED", description: "Standard operating parameters active." });
    }
  };

  const onToggleAmbient = () => {
    playClick();
    if (isAmbientOn) {
      playAmbientStop();
      setIsAmbientOn(false);
    } else {
      playAmbientStart();
      setIsAmbientOn(true);
    }
  };

  const timeStr = currentTime.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <div className="min-h-[100dvh] w-full text-foreground relative pb-24">
      <BootSequence />
      <CursorTrail />
      <ParticleBackground />

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-primary/15 bg-background/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 h-14 flex justify-between items-center">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
              className="p-1.5 rounded-lg bg-primary/10 border border-primary/20"
            >
              <Terminal className="w-4 h-4 text-primary" />
            </motion.div>
            <div className="flex flex-col">
              <span className="text-primary font-display font-black text-sm tracking-[0.2em] uppercase leading-none">Synapse Shadow</span>
              <span className="text-[9px] font-mono text-muted-foreground/60 tracking-widest uppercase">v3.0 — Neural OS</span>
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* System clock */}
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary/5 border border-primary/10">
              <Cpu className="w-3 h-3 text-primary/40" />
              <span className="text-[10px] font-mono text-primary/50 tracking-wider">{timeStr}</span>
            </div>

            {/* Console hint */}
            <div className="hidden md:flex items-center gap-1.5 text-muted-foreground/50">
              <span className="kbd-hint">CTRL+/</span>
            </div>

            {/* Ambient audio toggle */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onToggleAmbient}
              className={`p-2 rounded-lg transition-all ${
                isAmbientOn
                  ? 'text-secondary bg-secondary/15 border border-secondary/30 shadow-[0_0_12px_rgba(139,92,246,0.3)]'
                  : 'text-muted-foreground/60 hover:text-primary hover:bg-primary/10 border border-transparent'
              }`}
              title={isAmbientOn ? 'Disable ambient audio' : 'Enable ambient audio'}
            >
              {isAmbientOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </motion.button>

            {/* Shadow mode toggle */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onToggleShadowMode}
              className={`p-2 rounded-lg transition-all border ${
                isShadowMode
                  ? 'text-destructive bg-destructive/10 border-destructive/30 shadow-[0_0_15px_rgba(255,0,0,0.35)]'
                  : 'text-muted-foreground/60 hover:text-primary hover:bg-primary/10 border-transparent'
              }`}
              title="Toggle Shadow Override"
            >
              <Fingerprint className="w-4 h-4" />
            </motion.button>
          </div>
        </div>

        {/* Progress line */}
        <div className="absolute bottom-0 left-0 h-[1px] bg-gradient-to-r from-transparent via-primary/40 to-transparent w-full" />
      </nav>

      {/* Content */}
      <Hero onScrollDown={handleScrollDown} />
      <UserProfile stats={stats} />
      <ToolDashboard activeTool={activeTool} onSelectTool={setActiveTool} />

      <div className="min-h-[400px]">
        {activeTool === 'focus' ? (
          <FocusTimer onSessionComplete={() => {
            handleGenerationComplete();
            toast({ title: "Focus Cycle Complete", description: "+10 XP awarded." });
          }} />
        ) : (
          <ToolPanel
            activeTool={activeTool}
            onSaveOutput={handleSaveOutput}
            onGenerationComplete={handleGenerationComplete}
          />
        )}
      </div>

      <SavedOutputs
        outputs={savedOutputs}
        onDelete={handleDeleteOutput}
        onClearAll={handleClearAllOutputs}
      />

      <CommandConsole
        isOpen={isConsoleOpen}
        onClose={() => setIsConsoleOpen(false)}
        stats={stats}
        setStats={setStats}
        toggleShadowMode={toggleShadowMode}
        isShadowMode={isShadowMode}
      />
    </div>
  );
}
