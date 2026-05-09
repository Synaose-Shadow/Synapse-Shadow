import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useToast } from '../hooks/use-toast';

interface Stats { xp: number; streak: number; totalGenerations: number; lastActive: number; }

interface CommandConsoleProps {
  isOpen: boolean;
  onClose: () => void;
  stats: Stats;
  setStats: React.Dispatch<React.SetStateAction<Stats>>;
  toggleShadowMode: () => void;
  isShadowMode: boolean;
  activatePremium?: () => void;
}

export const CommandConsole = ({
  isOpen, onClose, stats, setStats, toggleShadowMode, isShadowMode, activatePremium,
}: CommandConsoleProps) => {
  const [input, setInput]   = useState('');
  const [history, setHistory] = useState<{ type: 'input' | 'output'; text: string }[]>([]);
  const inputRef   = useRef<HTMLInputElement>(null);
  const scrollRef  = useRef<HTMLDivElement>(null);
  const { toast }  = useToast();

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 80);
  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [history]);

  const out = (text: string) => setHistory(p => [...p, { type: 'output', text }]);

  const handleCommand = (cmd: string) => {
    const c = cmd.trim().toLowerCase();
    setHistory(p => [...p, { type: 'input', text: `> ${cmd}` }]);
    if (!c) return;

    if (c === 'help') {
      out('AVAILABLE COMMANDS:');
      out('  help         — Show this list');
      out('  clear        — Clear console output');
      out('  stats        — Display operative statistics');
      out('  shadow on    — Enable Shadow Mode');
      out('  shadow off   — Disable Shadow Mode');
      out('  pro unlock   — Activate Pro access');
      out('  pro revoke   — Revert to free tier');
      out('  reset boot   — Re-trigger boot sequence');
      out('  about        — System information');
    } else if (c === 'clear') {
      setHistory([]);
    } else if (c === 'stats') {
      out('OPERATIVE STATS:');
      out(`  Streak:       ${stats.streak} day${stats.streak !== 1 ? 's' : ''}`);
      out(`  Generations:  ${stats.totalGenerations}`);
      out(`  Last active:  ${new Date(stats.lastActive).toLocaleString()}`);
    } else if (c === 'shadow on') {
      if (!isShadowMode) { toggleShadowMode(); out('SHADOW MODE ACTIVATED. Safety protocols overridden.'); }
      else out('Shadow mode is already active.');
    } else if (c === 'shadow off') {
      if (isShadowMode) { toggleShadowMode(); out('SHADOW MODE DISABLED. Standard parameters restored.'); }
      else out('System already in standard mode.');
    } else if (c === 'pro unlock') {
      activatePremium?.();
      out('[UNLOCKED] Pro access activated. Unlimited generations enabled.');
      toast({ title: 'Pro access activated', description: 'Unlimited AI generations unlocked.' });
    } else if (c === 'pro revoke') {
      out('[REVERTED] Free tier restored.');
    } else if (c === 'reset boot') {
      localStorage.removeItem('synapse-booted');
      out('Boot flag cleared. Reload the page to re-trigger boot sequence.');
    } else if (c === 'about') {
      out('╔══════════════════════════════════════╗');
      out('║  SYNAPSE SHADOW  v3.0 — Neural OS    ║');
      out('║  Discipline · Strategy · Execution   ║');
      out('║  Powered by Gemini 2.5 Flash         ║');
      out('╚══════════════════════════════════════╝');
    } else {
      out(`ERROR: command not found. Type 'help' for a list.`);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter')  { handleCommand(input); setInput(''); }
    if (e.key === 'Escape') { onClose(); }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 26, stiffness: 220 }}
          className="fixed bottom-0 left-0 right-0 z-[200] border-t border-primary/45 bg-background/96 backdrop-blur-xl font-mono text-sm max-h-[48vh] flex flex-col"
          style={{ boxShadow: '0 -4px 30px hsl(var(--primary)/0.18)' }}
        >
          {/* Title bar */}
          <div className="flex justify-between items-center px-4 py-2 border-b border-primary/25 bg-primary/8 flex-shrink-0">
            <span className="text-primary text-[10px] font-bold uppercase tracking-[0.3em]">Sys.Terminal</span>
            <div className="flex items-center gap-3">
              <span className="text-muted-foreground/40 text-[9px] font-mono hidden sm:block">Ctrl+/ to toggle</span>
              <button onClick={onClose} className="text-primary/50 hover:text-primary p-1 rounded hover:bg-primary/15 transition-colors">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Output */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 flex flex-col gap-0.5 text-primary/80 text-xs">
            <div className="opacity-45 mb-3 text-[10px]">
              Synapse Shadow Console [v3.0.1]<br />
              Type <span className="text-primary">'help'</span> for commands.
            </div>
            {history.map((h, i) => (
              <div key={i} className={`leading-5 whitespace-pre-wrap ${h.type === 'input' ? 'text-primary font-bold' : 'text-primary/65'}`}>
                {h.text}
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="flex items-center px-4 py-3 border-t border-primary/18 bg-black/30 flex-shrink-0">
            <span className="text-primary font-bold mr-2 text-sm">{'>'}</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              className="flex-1 bg-transparent border-none outline-none text-primary font-mono text-xs focus:ring-0 placeholder:text-primary/20"
              placeholder="type a command..."
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
