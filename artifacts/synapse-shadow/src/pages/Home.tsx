import { useState, useEffect } from "react";
import { ParticleBackground } from "../components/ParticleBackground";
import { Hero } from "../components/Hero";
import { ToolDashboard, ToolType } from "../components/ToolDashboard";
import { ToolPanel } from "../components/ToolPanel";
import { FocusTimer } from "../components/FocusTimer";
import { SavedOutputs, SavedOutput } from "../components/SavedOutputs";
import { UserProfile, UserStats } from "../components/UserProfile";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useShadowMode } from "../hooks/useShadowMode";
import { Fingerprint, Terminal } from "lucide-react";
import { useToast } from "../hooks/use-toast";

export default function Home() {
  const [activeTool, setActiveTool] = useState<ToolType | null>(null);
  const { isShadowMode, toggleShadowMode } = useShadowMode();
  const { toast } = useToast();

  const [savedOutputs, setSavedOutputs] = useLocalStorage<SavedOutput[]>("synapse-saved-outputs", []);
  
  const defaultStats: UserStats = { xp: 0, streak: 0, totalGenerations: 0, lastActive: Date.now() };
  const [stats, setStats] = useLocalStorage<UserStats>("synapse-user-stats", defaultStats);

  // Check and update streak on load
  useEffect(() => {
    const now = Date.now();
    const lastActiveDate = new Date(stats.lastActive).setHours(0, 0, 0, 0);
    const currentDate = new Date(now).setHours(0, 0, 0, 0);
    const diffDays = Math.round((currentDate - lastActiveDate) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      setStats(prev => ({ ...prev, streak: prev.streak + 1, lastActive: now }));
    } else if (diffDays > 1) {
      setStats(prev => ({ ...prev, streak: 0, lastActive: now }));
    } else {
      // Same day, just update lastActive
      setStats(prev => ({ ...prev, lastActive: now }));
    }
  }, []);

  const handleScrollDown = () => {
    document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleGenerationComplete = () => {
    setStats(prev => ({
      ...prev,
      xp: prev.xp + 10,
      totalGenerations: prev.totalGenerations + 1,
      lastActive: Date.now()
    }));
  };

  const handleSaveOutput = (toolName: string, content: string) => {
    const newItem: SavedOutput = {
      id: Math.random().toString(36).substring(7),
      toolName,
      content,
      timestamp: Date.now()
    };
    setSavedOutputs(prev => [newItem, ...prev]);
    toast({ title: "Saved to Data Core" });
  };

  const handleDeleteOutput = (id: string) => {
    setSavedOutputs(prev => prev.filter(item => item.id !== id));
  };

  const handleClearAllOutputs = () => {
    setSavedOutputs([]);
  };

  const onToggleShadowMode = () => {
    toggleShadowMode();
    if (!isShadowMode) {
      toast({
        title: "SHADOW MODE ACTIVATED",
        description: "Overriding system protocols...",
        variant: "destructive",
      });
    } else {
      toast({
        title: "SYSTEM RESTORED",
        description: "Standard operating parameters active.",
      });
    }
  };

  return (
    <div className="min-h-[100dvh] w-full text-foreground relative pb-20">
      <ParticleBackground />
      
      {/* Top Navbar */}
      <nav className="fixed top-0 left-0 right-0 p-4 z-50 flex justify-between items-center bg-background/80 backdrop-blur-sm border-b border-border/50">
        <div className="flex items-center gap-2 text-primary font-display font-bold tracking-widest uppercase">
          <Terminal className="w-5 h-5" />
          <span>Sys.Core</span>
        </div>
        <button
          onClick={onToggleShadowMode}
          className={`p-2 rounded-full transition-colors ${isShadowMode ? 'text-destructive bg-destructive/10' : 'text-muted-foreground hover:text-primary hover:bg-primary/10'}`}
          title="Toggle Override"
        >
          <Fingerprint className="w-5 h-5" />
        </button>
      </nav>

      <Hero onScrollDown={handleScrollDown} />
      
      <UserProfile stats={stats} />
      
      <ToolDashboard 
        activeTool={activeTool} 
        onSelectTool={setActiveTool} 
      />

      <div className="min-h-[400px]">
        {activeTool === 'focus' ? (
          <FocusTimer onSessionComplete={() => {
            handleGenerationComplete();
            toast({ title: "Focus Cycle Complete", description: "XP awarded." });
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
    </div>
  );
}
