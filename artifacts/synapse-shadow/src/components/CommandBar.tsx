import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Copy, Share2, Bookmark, Star, ChevronDown, ChevronUp,
  Quote, MessageSquare, BookOpen, Lightbulb, ArrowRight, Zap,
} from 'lucide-react';
import { useAudio } from '../hooks/useAudio';
import { useToast } from '../hooks/use-toast';
import { UpgradeModal } from './UpgradeModal';

type AITool = 'quote' | 'caption' | 'study' | 'business';

export interface Session {
  id: string;
  tool: AITool;
  toolLabel: string;
  input: string;
  output: string;
  timestamp: number;
  isFavorite: boolean;
}

interface CommandBarProps {
  onSaveOutput: (toolName: string, content: string, isFavorite: boolean) => void;
  onGenerationComplete: () => void;
  isPremium: boolean;
  canGenerate: boolean;
  remaining: number;
  usedToday: number;
  limit: number;
  consumeQuota: () => void;
}

const TOOLS: { id: AITool; label: string; icon: typeof Quote; hint: string; color: string; activeClass: string }[] = [
  { id: 'quote',    label: 'Quote',    icon: Quote,         hint: 'Optional: theme or topic', color: 'text-blue-400',    activeClass: 'bg-blue-500/15 border-blue-400/50 text-blue-400' },
  { id: 'caption',  label: 'Caption',  icon: MessageSquare, hint: 'Topic for your content',   color: 'text-purple-400',  activeClass: 'bg-purple-500/15 border-purple-400/50 text-purple-400' },
  { id: 'study',    label: 'Study',    icon: BookOpen,      hint: 'Subject to master',        color: 'text-cyan-400',    activeClass: 'bg-cyan-500/15 border-cyan-400/50 text-cyan-400' },
  { id: 'business', label: 'Business', icon: Lightbulb,     hint: 'Your skill or interest',   color: 'text-emerald-400', activeClass: 'bg-emerald-500/15 border-emerald-400/50 text-emerald-400' },
];

const TOOL_LABELS: Record<AITool, string> = {
  quote: 'Quote Generator', caption: 'Caption Generator',
  study: 'Study Assistant', business: 'Idea Generator',
};

const TOOL_COLORS: Record<AITool, string> = {
  quote: 'text-blue-400', caption: 'text-purple-400',
  study: 'text-cyan-400', business: 'text-emerald-400',
};

function exportCard(toolLabel: string, content: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080; canvas.height = 1080;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#03040d'; ctx.fillRect(0, 0, 1080, 1080);
  const grd = ctx.createRadialGradient(540, 540, 0, 540, 540, 600);
  grd.addColorStop(0, 'rgba(59,130,246,0.1)'); grd.addColorStop(0.5, 'rgba(139,92,246,0.05)'); grd.addColorStop(1, 'transparent');
  ctx.fillStyle = grd; ctx.fillRect(0, 0, 1080, 1080);
  [[90,90,1,1],[990,90,-1,1],[90,990,1,-1],[990,990,-1,-1]].forEach(([cx,cy,dx,dy]) => {
    ctx.strokeStyle = 'rgba(99,179,237,0.4)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + dx*34, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + dy*34); ctx.stroke();
  });
  ctx.fillStyle = 'rgba(59,130,246,0.1)'; ctx.strokeStyle = 'rgba(99,179,237,0.45)'; ctx.lineWidth = 1;
  const bw = 300, bh = 32; ctx.fillRect((1080-bw)/2, 86, bw, bh); ctx.strokeRect((1080-bw)/2, 86, bw, bh);
  ctx.fillStyle = '#93c5fd'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
  ctx.fillText(toolLabel.toUpperCase(), 540, 108);
  ctx.strokeStyle = 'rgba(99,179,237,0.15)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(110, 148); ctx.lineTo(970, 148); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(110, 870); ctx.lineTo(970, 870); ctx.stroke();
  ctx.fillStyle = '#e2e8f0'; ctx.font = '22px monospace'; ctx.textAlign = 'center';
  const words = content.replace(/\n/g,' ').split(' ');
  const lines: string[] = []; let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (ctx.measureText(t).width > 830 && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  const disp = lines.slice(0, 15); const lh = 48;
  const startY = Math.max(200, 540 - (disp.length * lh) / 2);
  disp.forEach((l, i) => { ctx.fillStyle = `rgba(226,232,240,${1 - i*0.012})`; ctx.fillText(l, 540, startY + i*lh, 830); });
  ctx.fillStyle = '#63b3ed'; ctx.shadowColor = 'rgba(99,179,237,0.7)'; ctx.shadowBlur = 14;
  ctx.font = 'bold 18px monospace'; ctx.fillText('SYNAPSE SHADOW', 540, 918); ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(99,179,237,0.4)'; ctx.font = '12px monospace';
  ctx.fillText('Discipline  ·  Strategy  ·  Execution', 540, 942);
  const a = document.createElement('a');
  a.download = `synapse-${toolLabel.toLowerCase().replace(/\s+/g,'-')}-${Date.now()}.png`;
  a.href = canvas.toDataURL('image/png'); a.click();
}

const ThinkingDots = () => (
  <div className="flex items-center gap-3 py-4">
    <div className="flex gap-1.5">
      <div className="thinking-dot" /><div className="thinking-dot" /><div className="thinking-dot" />
    </div>
    <span className="text-[10px] font-mono text-primary/50 uppercase tracking-widest animate-pulse">
      Accessing neural core...
    </span>
  </div>
);

const SessionBlock = ({
  session, onToggleFavorite, onSave, onCopy, onExport,
}: {
  session: Session;
  onToggleFavorite: (id: string) => void;
  onSave: (s: Session) => void;
  onCopy: (text: string) => void;
  onExport: (label: string, text: string) => void;
}) => {
  const [expanded, setExpanded] = useState(true);
  const toolColor = TOOL_COLORS[session.tool];
  const t = new Date(session.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16,1,0.3,1] }}
      className="border-b border-border/20 last:border-0 group"
    >
      {/* Session header */}
      <div className="flex items-center justify-between py-3 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border bg-background/40 border-current flex-shrink-0 ${toolColor}`}>
            {session.toolLabel}
          </span>
          {session.input && (
            <span className="text-[10px] text-muted-foreground/50 font-mono truncate hidden sm:block">
              "{session.input.length > 32 ? session.input.slice(0,32)+'…' : session.input}"
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span className="text-[9px] text-muted-foreground/40 font-mono">{t}</span>
          <button
            onClick={() => setExpanded(e => !e)}
            className="text-muted-foreground/30 hover:text-primary/60 transition-colors"
          >
            {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Output */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pb-3 pr-2">
              <p className="text-sm text-foreground/85 leading-relaxed whitespace-pre-wrap font-sans">
                {session.output}
              </p>
            </div>

            {/* Actions */}
            <div className="pb-4 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <button onClick={() => onCopy(session.output)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[9px] font-mono uppercase tracking-wider bg-primary/6 hover:bg-primary/14 text-primary/60 hover:text-primary transition-all">
                <Copy className="w-3 h-3" />Copy
              </button>
              <button onClick={() => onExport(session.toolLabel, session.output)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[9px] font-mono uppercase tracking-wider bg-secondary/6 hover:bg-secondary/14 text-secondary/60 hover:text-secondary transition-all">
                <Share2 className="w-3 h-3" />Export
              </button>
              <button onClick={() => onSave(session)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[9px] font-mono uppercase tracking-wider bg-emerald-500/6 hover:bg-emerald-500/14 text-emerald-400/60 hover:text-emerald-400 transition-all">
                <Bookmark className="w-3 h-3" />Save
              </button>
              <button onClick={() => onToggleFavorite(session.id)}
                className={`p-1.5 rounded-lg transition-all ${session.isFavorite ? 'text-yellow-400 bg-yellow-400/10' : 'text-muted-foreground/30 hover:text-yellow-400/60 hover:bg-yellow-400/8'}`}>
                <Star className="w-3 h-3" fill={session.isFavorite ? 'currentColor' : 'none'} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export const CommandBar = ({
  onSaveOutput, onGenerationComplete,
  isPremium, canGenerate, remaining, usedToday, limit, consumeQuota,
}: CommandBarProps) => {
  const [tool, setTool]               = useState<AITool>('quote');
  const [input, setInput]             = useState('');
  const [sessions, setSessions]       = useState<Session[]>([]);
  const [isThinking, setIsThinking]   = useState(false);
  const [isStreaming, setIsStreaming]  = useState(false);
  const [streamText, setStreamText]   = useState('');
  const [showUpgrade, setShowUpgrade] = useState(false);
  const { playClick, playSuccess, playTyping } = useAudio();
  const { toast }    = useToast();
  const scrollRef    = useRef<HTMLDivElement>(null);
  const inputRef     = useRef<HTMLInputElement>(null);
  const autoScroll   = useRef(true);

  // Auto-scroll
  useEffect(() => {
    if (autoScroll.current && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [sessions, streamText, isThinking]);

  // Typing sound every few tokens
  const tokenCount = useRef(0);
  useEffect(() => {
    if (!isStreaming) return;
    tokenCount.current++;
    if (tokenCount.current % 5 === 0) playTyping();
  }, [streamText, isStreaming, playTyping]);

  const handleGenerate = useCallback(async () => {
    if (isThinking || isStreaming) return;
    if (!canGenerate) {
      setShowUpgrade(true);
      return;
    }

    const prompt = input.trim();
    if (tool !== 'quote' && !prompt) {
      toast({ title: 'Input required', description: 'Enter a topic for this tool.', variant: 'destructive' });
      return;
    }

    playClick();
    autoScroll.current = true;

    // Build context from last 2 sessions
    const context = sessions.slice(-2)
      .map(s => `AI (${s.toolLabel}): ${s.output}`)
      .join('\n') || undefined;

    setInput('');
    setIsThinking(true);
    setStreamText('');
    consumeQuota();

    await new Promise(r => setTimeout(r, 500 + Math.random() * 300));
    setIsThinking(false);
    setIsStreaming(true);

    let fullText = '';
    let buffer = '';
    tokenCount.current = 0;

    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tool, input: prompt || undefined, context }),
      });

      if (!res.ok || !res.body) throw new Error('Generation failed');
      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.content) { fullText += data.content; setStreamText(fullText); }
            if (data.done) break;
            if (data.error) throw new Error(data.error);
          } catch {}
        }
      }

      if (!fullText) throw new Error('Empty response');

      const newSession: Session = {
        id: Math.random().toString(36).slice(2),
        tool,
        toolLabel: TOOL_LABELS[tool],
        input: prompt,
        output: fullText,
        timestamp: Date.now(),
        isFavorite: false,
      };

      setSessions(prev => [...prev, newSession]);
      setStreamText('');
      setIsStreaming(false);
      onGenerationComplete();
      playSuccess();

    } catch {
      setIsThinking(false);
      setIsStreaming(false);
      setStreamText('');
      toast({ title: 'Generation failed', description: 'Check your connection and try again.', variant: 'destructive' });
    }
  }, [tool, input, sessions, isThinking, isStreaming, canGenerate, consumeQuota, onGenerationComplete, playClick, playSuccess, playTyping, toast]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleGenerate(); }
  };

  const handleToggleFavorite = (id: string) => {
    setSessions(prev => prev.map(s => s.id === id ? { ...s, isFavorite: !s.isFavorite } : s));
  };

  const handleSave = (s: Session) => {
    onSaveOutput(s.toolLabel, s.output, s.isFavorite);
    playClick();
    toast({ title: 'Saved to Data Core' });
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    playClick();
    toast({ title: 'Copied to clipboard' });
  };

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
    autoScroll.current = atBottom;
  };

  const isActive = isThinking || isStreaming;
  const currentTool = TOOLS.find(t => t.id === tool)!;

  return (
    <>
      <div className="w-full max-w-3xl mx-auto" id="command-bar">
        <div className="glass-card-deep rounded-2xl overflow-hidden flex flex-col" style={{ minHeight: 440 }}>

          {/* Tool selector */}
          <div className="px-4 pt-4 pb-3 border-b border-border/20 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-0.5 flex-1">
              {TOOLS.map(t => {
                const Icon = t.icon;
                const active = tool === t.id;
                return (
                  <motion.button
                    key={t.id}
                    whileHover={!active ? { scale: 1.04 } : {}}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => { if (!isActive) { setTool(t.id); playClick(); } }}
                    disabled={isActive}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[10px] font-bold uppercase tracking-widest whitespace-nowrap transition-all flex-shrink-0 ${
                      active ? t.activeClass : 'border-border/25 text-muted-foreground/50 hover:text-primary/60 hover:border-primary/25 bg-transparent'
                    } disabled:opacity-50`}
                  >
                    <Icon className="w-3 h-3" />
                    {t.label}
                  </motion.button>
                );
              })}
            </div>
            {/* Quota badge */}
            <button
              onClick={() => !isPremium && setShowUpgrade(true)}
              className={`flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[9px] font-mono uppercase tracking-widest transition-all ${
                isPremium
                  ? 'border-yellow-400/30 bg-yellow-400/8 text-yellow-400/80 cursor-default'
                  : remaining <= 3
                  ? 'border-destructive/30 bg-destructive/8 text-destructive/80 hover:bg-destructive/14'
                  : 'border-primary/20 bg-primary/5 text-primary/60 hover:bg-primary/10'
              }`}
            >
              {isPremium
                ? <><Star className="w-2.5 h-2.5" />Pro</>
                : <><Zap className="w-2.5 h-2.5" />{remaining}/{limit}</>
              }
            </button>
          </div>

          {/* Session log */}
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto px-5 py-2"
            style={{ maxHeight: 380, minHeight: 220 }}
          >
            {sessions.length === 0 && !isThinking && !isStreaming && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full flex flex-col items-center justify-center text-center py-12"
              >
                <div className="w-10 h-10 rounded-full border border-primary/20 bg-primary/5 flex items-center justify-center mb-3">
                  <Sparkles className="w-4 h-4 text-primary/50" />
                </div>
                <p className="text-sm text-muted-foreground/50 font-mono">Select a module, enter your prompt, generate.</p>
                <p className="text-[10px] text-muted-foreground/30 font-mono mt-1 uppercase tracking-widest">
                  {currentTool.hint}
                </p>
              </motion.div>
            )}

            {sessions.map(s => (
              <SessionBlock
                key={s.id}
                session={s}
                onToggleFavorite={handleToggleFavorite}
                onSave={handleSave}
                onCopy={handleCopy}
                onExport={exportCard}
              />
            ))}

            {/* Live stream block */}
            {(isThinking || isStreaming) && (
              <div className="border-b border-border/20 pb-4">
                <div className="flex items-center gap-2 py-3">
                  <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border bg-background/40 border-current flex-shrink-0 ${TOOL_COLORS[tool]}`}>
                    {TOOL_LABELS[tool]}
                  </span>
                  <div className="status-dot" />
                </div>
                {isThinking && <ThinkingDots />}
                {isStreaming && (
                  <p className="text-sm text-foreground/85 leading-relaxed whitespace-pre-wrap font-sans">
                    {streamText}
                    <span className="inline-block w-[2px] h-4 bg-primary ml-0.5 align-middle animate-cursor" />
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Input bar */}
          <div className="border-t border-border/20 p-4">
            {!canGenerate && !isPremium && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mb-3 px-3 py-2 rounded-xl bg-destructive/8 border border-destructive/20 flex items-center justify-between gap-2"
              >
                <span className="text-[10px] font-mono text-destructive/80 uppercase tracking-wider">
                  Daily limit reached — {limit} free generations used
                </span>
                <button
                  onClick={() => setShowUpgrade(true)}
                  className="text-[9px] font-bold uppercase tracking-widest text-destructive hover:text-destructive/80 whitespace-nowrap"
                >
                  Upgrade →
                </button>
              </motion.div>
            )}
            <div className="flex gap-3 items-center">
              <div className="flex-1 relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/30 font-mono text-sm select-none pointer-events-none">
                  {'>'}
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isActive}
                  placeholder={isActive ? 'Processing...' : currentTool.hint}
                  className="w-full bg-background/50 border border-border/30 focus:border-primary/40 rounded-xl pl-8 pr-4 py-3 text-sm font-mono text-foreground placeholder:text-muted-foreground/30 focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all disabled:opacity-50"
                />
              </div>
              <motion.button
                onClick={handleGenerate}
                disabled={isActive}
                whileHover={!isActive ? { scale: 1.04 } : {}}
                whileTap={!isActive ? { scale: 0.96 } : {}}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all btn-glow flex-shrink-0 border ${
                  canGenerate || isPremium
                    ? 'bg-primary/15 hover:bg-primary/25 text-primary border-primary/40'
                    : 'bg-destructive/10 text-destructive border-destructive/30 hover:bg-destructive/20'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {isThinking ? (
                  <div className="flex gap-1">
                    <div className="thinking-dot" style={{ width: 5, height: 5 }} />
                    <div className="thinking-dot" style={{ width: 5, height: 5, animationDelay: '0.18s' }} />
                    <div className="thinking-dot" style={{ width: 5, height: 5, animationDelay: '0.36s' }} />
                  </div>
                ) : isStreaming ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}>
                    <Sparkles className="w-4 h-4" />
                  </motion.div>
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">
                  {isThinking ? 'Thinking' : isStreaming ? 'Generating' : canGenerate || isPremium ? 'Generate' : 'Upgrade'}
                </span>
              </motion.button>
            </div>
            <div className="flex justify-between items-center mt-2 px-0.5">
              <span className="text-[9px] text-muted-foreground/30 font-mono">
                ↵ Enter to generate · Ctrl+/ terminal
              </span>
              {sessions.length > 0 && (
                <span className="text-[9px] text-muted-foreground/30 font-mono">
                  {sessions.length} response{sessions.length !== 1 ? 's' : ''} this session
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <UpgradeModal
        isOpen={showUpgrade}
        onClose={() => setShowUpgrade(false)}
        triggeredBy={!canGenerate ? 'quota' : 'feature'}
      />
    </>
  );
};
