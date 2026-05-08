import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { UserStats } from './UserProfile';
import { useToast } from '../hooks/use-toast';

interface CommandConsoleProps {
  isOpen: boolean;
  onClose: () => void;
  stats: UserStats;
  setStats: React.Dispatch<React.SetStateAction<UserStats>>;
  toggleShadowMode: () => void;
  isShadowMode: boolean;
}

export const CommandConsole = ({ isOpen, onClose, stats, setStats, toggleShadowMode, isShadowMode }: CommandConsoleProps) => {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<{ type: 'input' | 'output', text: string }[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const addOutput = (text: string) => {
    setHistory(prev => [...prev, { type: 'output', text }]);
  };

  const handleCommand = (cmd: string) => {
    const trimmedCmd = cmd.trim().toLowerCase();
    setHistory(prev => [...prev, { type: 'input', text: `> ${cmd}` }]);
    
    if (trimmedCmd === '') return;
    
    if (trimmedCmd === 'help') {
      addOutput('AVAILABLE COMMANDS:');
      addOutput('  help       - Show this list');
      addOutput('  clear      - Clear console history');
      addOutput('  stats      - Display user statistics');
      addOutput('  shadow on  - Enable shadow override mode');
      addOutput('  shadow off - Disable shadow override mode');
      addOutput('  matrix     - Initialize Matrix protocol');
      addOutput('  about      - Display system info');
    } else if (trimmedCmd === 'clear') {
      setHistory([]);
    } else if (trimmedCmd === 'stats') {
      addOutput(`OPERATIVE STATS:`);
      addOutput(`  XP: ${stats.xp}`);
      addOutput(`  Streak: ${stats.streak} days`);
      addOutput(`  Generations: ${stats.totalGenerations}`);
    } else if (trimmedCmd === 'shadow on') {
      if (!isShadowMode) {
        toggleShadowMode();
        addOutput('SHADOW MODE ACTIVATED. Safety protocols overridden.');
      } else {
        addOutput('Shadow mode already active.');
      }
    } else if (trimmedCmd === 'shadow off') {
      if (isShadowMode) {
        toggleShadowMode();
        addOutput('SHADOW MODE DISABLED. Standard operating parameters restored.');
      } else {
        addOutput('System already in standard mode.');
      }
    } else if (trimmedCmd === 'matrix') {
      if (!isShadowMode) toggleShadowMode();
      addOutput('INITIALIZING MATRIX PROTOCOL...');
      addOutput('WAKE UP, NEO.');
    } else if (trimmedCmd.startsWith('xp ')) {
      const amount = parseInt(trimmedCmd.split(' ')[1], 10);
      if (!isNaN(amount)) {
        setStats(prev => ({ ...prev, xp: prev.xp + amount }));
        addOutput(`[EASTER EGG] Added ${amount} XP. Use responsibly.`);
      } else {
        addOutput('ERROR: Invalid amount. Usage: xp [number]');
      }
    } else if (trimmedCmd === 'unlock all') {
      setStats(prev => ({ ...prev, xp: Math.max(prev.xp, 1000), streak: Math.max(prev.streak, 5), totalGenerations: Math.max(prev.totalGenerations, 10) }));
      addOutput(`[EASTER EGG] All badges unlocked. Elite status achieved.`);
      toast({ title: "ACHIEVEMENT UNLOCKED", description: "Elite prime status granted." });
    } else if (trimmedCmd === 'about') {
      addOutput('   _____                             ');
      addOutput('  / ___/                            ');
      addOutput('  \\__ \\_  __ ____   ____ ___   ____  ');
      addOutput(' ___/ / |/ // __ \\ / __ `/ __ \\/ ___/ ');
      addOutput('/____/|___//_/ /_/ \\__,_/ .___/\\___/  ');
      addOutput('                       /_/            ');
      addOutput('SYNAPSE SHADOW v2.0 - Discipline. Strategy. Execution.');
    } else {
      addOutput(`ERROR: command not recognized. Type 'help'.`);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleCommand(input);
      setInput('');
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="fixed bottom-0 left-0 right-0 z-[200] border-t border-primary/50 shadow-[0_-5px_30px_rgba(var(--primary)_/_0.2)] bg-background/95 backdrop-blur-xl font-mono text-sm md:text-base max-h-[50vh] flex flex-col"
        >
          <div className="flex justify-between items-center p-2 border-b border-primary/30 bg-primary/10">
            <span className="text-primary font-bold px-2 uppercase tracking-widest text-xs">Sys.Terminal</span>
            <button onClick={onClose} className="text-primary hover:text-primary/70 transition-colors p-1 rounded hover:bg-primary/20">
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-1 text-primary/80">
            <div className="opacity-50 mb-4">
              Synapse Shadow Console [Version 2.0.1]<br/>
              (c) System Core. All rights reserved.<br/><br/>
              Type 'help' for a list of commands.
            </div>
            
            {history.map((h, i) => (
              <div key={i} className={h.type === 'input' ? 'text-primary font-bold' : 'text-primary/70 whitespace-pre-wrap'}>
                {h.text}
              </div>
            ))}
          </div>
          
          <div className="p-4 flex items-center border-t border-primary/20 bg-black/40">
            <span className="text-primary font-bold mr-2">{'>'}</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              className="flex-1 bg-transparent border-none outline-none text-primary font-mono w-full focus:ring-0"
              spellCheck="false"
              autoComplete="off"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
