import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Bookmark, Sparkles, Share2, RefreshCw, MessageSquare, ChevronDown, ChevronUp } from 'lucide-react';
import { ToolType } from './ToolDashboard';
import { useToast } from '../hooks/use-toast';
import { useAudio } from '../hooks/useAudio';

interface ToolPanelProps {
  activeTool: ToolType | null;
  onSaveOutput: (toolName: string, content: string) => void;
  onGenerationComplete: () => void;
}

interface ContextEntry {
  role: 'user' | 'ai';
  content: string;
  timestamp: number;
}

const ThinkingAnimation = () => (
  <div className="flex items-center gap-3 py-6 px-4">
    <div className="flex items-center gap-2">
      <div className="thinking-dot" />
      <div className="thinking-dot" />
      <div className="thinking-dot" />
    </div>
    <span className="text-xs font-mono text-primary/60 uppercase tracking-widest animate-pulse">
      Neural processing...
    </span>
  </div>
);

const TOOL_META: Record<string, { name: string; label: string; color: string; description: string; inputHint?: string }> = {
  quote: {
    name: 'Quote Generator',
    label: 'QUOTE',
    color: 'from-blue-500/20 to-purple-500/10',
    description: 'Generate sigma mindset quotes. Add a theme or leave blank.',
    inputHint: 'Optional: add a theme (e.g., discipline, failure, time)',
  },
  caption: {
    name: 'Caption Generator',
    label: 'CAPTION',
    color: 'from-purple-500/20 to-pink-500/10',
    description: 'Social media captions with hooks and hashtags.',
    inputHint: 'Topic (e.g., discipline, late-night coding, gym)',
  },
  study: {
    name: 'Study Assistant',
    label: 'STUDY',
    color: 'from-cyan-500/20 to-blue-500/10',
    description: 'Structured learning frameworks and study guides.',
    inputHint: 'Subject (e.g., Quantum Physics, React Hooks, stoicism)',
  },
  business: {
    name: 'Idea Generator',
    label: 'BUSINESS',
    color: 'from-emerald-500/20 to-cyan-500/10',
    description: 'Full business concepts with revenue models.',
    inputHint: 'Your interest or skill (e.g., AI, Fitness, Web3)',
  },
};

export const ToolPanel = ({ activeTool, onSaveOutput, onGenerationComplete }: ToolPanelProps) => {
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [output, setOutput] = useState('');
  const [streamedOutput, setStreamedOutput] = useState('');
  const [contextHistory, setContextHistory] = useState<ContextEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [copyFlash, setCopyFlash] = useState(false);
  const { toast } = useToast();
  const { playClick, playSuccess, playTyping } = useAudio();
  const outputRef = useRef<HTMLDivElement>(null);

  const playTypingCb = useCallback(playTyping, [playTyping]);

  useEffect(() => {
    if (!isGenerating) return;
    const len = streamedOutput.length;
    if (len > 0 && len % 4 === 0) playTypingCb();
  }, [streamedOutput, isGenerating, playTypingCb]);

  useEffect(() => {
    setInput('');
    setOutput('');
    setStreamedOutput('');
    setIsGenerating(false);
    setIsThinking(false);
    setContextHistory([]);
    setShowHistory(false);
  }, [activeTool]);

  useEffect(() => {
    if (outputRef.current && isGenerating) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [streamedOutput, isGenerating]);

  if (!activeTool || activeTool === 'focus') return null;

  const meta = TOOL_META[activeTool] ?? TOOL_META.quote;

  const handleGenerate = async () => {
    if (activeTool !== 'quote' && !input.trim()) {
      toast({ title: "Input required", variant: "destructive" });
      return;
    }

    playClick();
    setIsThinking(true);
    setOutput('');
    setStreamedOutput('');

    const context = contextHistory.length > 0
      ? contextHistory.slice(-3).map(e => `${e.role === 'user' ? 'User' : 'AI'}: ${e.content}`).join('\n')
      : undefined;

    try {
      await new Promise(r => setTimeout(r, 600 + Math.random() * 400));
      setIsThinking(false);
      setIsGenerating(true);

      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: activeTool,
          input: input.trim() || undefined,
          context,
        }),
      });

      if (!response.ok || !response.body) throw new Error('Generation failed');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';
      let buffer = '';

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
            if (data.content) {
              fullText += data.content;
              setStreamedOutput(fullText);
            }
            if (data.done) {
              setOutput(fullText);
              setIsGenerating(false);
              onGenerationComplete();
              playSuccess();
              if (input.trim()) {
                setContextHistory(prev => [
                  ...prev,
                  { role: 'user', content: input.trim(), timestamp: Date.now() },
                  { role: 'ai', content: fullText, timestamp: Date.now() },
                ]);
              } else {
                setContextHistory(prev => [
                  ...prev,
                  { role: 'ai', content: fullText, timestamp: Date.now() },
                ]);
              }
            }
            if (data.error) throw new Error(data.error);
          } catch (_e) {}
        }
      }

      if (!fullText) throw new Error('No response from AI');
      setOutput(fullText);
      setIsGenerating(false);
      onGenerationComplete();
      playSuccess();

    } catch (err) {
      setIsThinking(false);
      setIsGenerating(false);
      toast({ title: "Generation failed", description: "Check connection and try again.", variant: "destructive" });
    }
  };

  const handleRegenerate = () => {
    setOutput('');
    setStreamedOutput('');
    handleGenerate();
  };

  const handleCopy = () => {
    const text = output || streamedOutput;
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopyFlash(true);
    setTimeout(() => setCopyFlash(false), 500);
    toast({ title: "Copied to clipboard" });
    playClick();
  };

  const handleSave = () => {
    const text = output || streamedOutput;
    if (!text) return;
    onSaveOutput(meta.name, text);
    playClick();
    toast({ title: "Saved to Data Core" });
  };

  const handleExportCard = () => {
    const text = output || streamedOutput;
    if (!text) return;
    playClick();

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#03040d';
    ctx.fillRect(0, 0, 1080, 1080);

    const grid = ctx.createRadialGradient(540, 540, 0, 540, 540, 600);
    grid.addColorStop(0, 'rgba(59,130,246,0.12)');
    grid.addColorStop(0.5, 'rgba(139,92,246,0.05)');
    grid.addColorStop(1, 'transparent');
    ctx.fillStyle = grid;
    ctx.fillRect(0, 0, 1080, 1080);

    // Corner accents
    const corners = [[100,100], [980,100], [100,980], [980,980]];
    corners.forEach(([cx, cy], i) => {
      ctx.strokeStyle = 'rgba(99,179,237,0.5)';
      ctx.lineWidth = 2;
      const len = 30;
      const dx = i % 2 === 0 ? 1 : -1;
      const dy = i < 2 ? 1 : -1;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + dx * len, cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + dy * len); ctx.stroke();
    });

    // Label badge
    ctx.fillStyle = 'rgba(59,130,246,0.15)';
    ctx.strokeStyle = 'rgba(99,179,237,0.6)';
    ctx.lineWidth = 1;
    const badgeW = 200;
    const badgeH = 36;
    const badgeX = (1080 - badgeW) / 2;
    ctx.fillRect(badgeX, 90, badgeW, badgeH);
    ctx.strokeRect(badgeX, 90, badgeW, badgeH);
    ctx.fillStyle = '#93c5fd';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(meta.label, 540, 114);

    // Separator lines
    ctx.strokeStyle = 'rgba(99,179,237,0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(120, 158); ctx.lineTo(960, 158); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(120, 870); ctx.lineTo(960, 870); ctx.stroke();

    // Main content
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '24px monospace';
    ctx.textAlign = 'center';

    const words = text.replace(/\n/g, ' ').split(' ');
    const lines: string[] = [];
    let currentLine = '';
    const maxWidth = 820;

    for (const word of words) {
      const testLine = currentLine ? currentLine + ' ' + word : word;
      if (ctx.measureText(testLine).width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);

    const maxLines = 16;
    const displayLines = lines.slice(0, maxLines);
    const lineHeight = 46;
    const totalH = displayLines.length * lineHeight;
    const startY = Math.max(200, 540 - totalH / 2);

    displayLines.forEach((line, i) => {
      ctx.fillStyle = `rgba(226,232,240,${1 - i * 0.01})`;
      ctx.fillText(line, 540, startY + i * lineHeight, maxWidth);
    });

    // Branding
    ctx.fillStyle = '#63b3ed';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('SYNAPSE SHADOW', 540, 920);
    ctx.shadowColor = 'rgba(99,179,237,0.8)';
    ctx.shadowBlur = 15;
    ctx.fillText('SYNAPSE SHADOW', 540, 920);
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(99,179,237,0.45)';
    ctx.font = '13px monospace';
    ctx.fillText('Discipline  ·  Strategy  ·  Execution', 540, 946);

    const link = document.createElement('a');
    link.download = `synapse-shadow-${activeTool}-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    toast({ title: "Card exported" });
  };

  const displayText = isGenerating ? streamedOutput : (output || streamedOutput);
  const hasOutput = displayText.length > 0;
  const isActive = isThinking || isGenerating;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      className="w-full max-w-4xl mx-auto px-4 py-8"
    >
      <div className={`glass-card-deep rounded-2xl overflow-hidden`}>
        {/* Tool header */}
        <div className={`bg-gradient-to-r ${meta.color} border-b border-primary/20 px-6 py-4 flex items-center justify-between`}>
          <div>
            <h3 className="text-sm font-bold text-primary uppercase tracking-widest">{meta.name}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">{meta.description}</p>
          </div>
          {contextHistory.length > 0 && (
            <button
              onClick={() => setShowHistory(h => !h)}
              className="flex items-center gap-1.5 text-xs text-primary/60 hover:text-primary transition-colors font-mono uppercase tracking-wider"
            >
              <MessageSquare className="w-3 h-3" />
              {contextHistory.length / 2 | 0} exchange{contextHistory.length > 2 ? 's' : ''}
              {showHistory ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          )}
        </div>

        <div className="p-6 md:p-8">
          {/* Context history */}
          <AnimatePresence>
            {showHistory && contextHistory.length > 0 && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mb-6 overflow-hidden"
              >
                <div className="glass-card rounded-xl p-4 max-h-48 overflow-y-auto space-y-3">
                  <div className="text-xs font-mono text-primary/50 uppercase tracking-widest mb-3">Session Context</div>
                  {contextHistory.slice(-6).map((entry, i) => (
                    <div key={i} className={`text-xs font-mono leading-relaxed ${entry.role === 'user' ? 'text-primary/80' : 'text-muted-foreground'}`}>
                      <span className={`font-bold mr-2 uppercase tracking-wider ${entry.role === 'user' ? 'text-primary' : 'text-secondary'}`}>
                        {entry.role === 'user' ? 'YOU' : 'AI'}
                      </span>
                      {entry.content.length > 180 ? entry.content.slice(0, 180) + '...' : entry.content}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Input */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-primary mb-2 uppercase tracking-widest">
              {activeTool === 'quote' ? 'Theme (optional)' : 'Input Vector'}
            </label>
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !isActive && handleGenerate()}
              placeholder={meta.inputHint}
              disabled={isActive}
              className="w-full bg-background/40 border border-primary/25 rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/60 focus:ring-1 focus:ring-primary/30 transition-all disabled:opacity-50 font-mono text-sm"
            />
          </div>

          {/* Generate button */}
          <motion.button
            onClick={handleGenerate}
            disabled={isActive}
            whileHover={!isActive ? { scale: 1.01 } : {}}
            whileTap={!isActive ? { scale: 0.99 } : {}}
            className="w-full bg-primary/15 hover:bg-primary/25 text-primary border border-primary/40 rounded-xl px-6 py-4 font-bold tracking-widest uppercase flex items-center justify-center gap-3 transition-all disabled:opacity-50 disabled:cursor-not-allowed btn-glow text-sm relative overflow-hidden"
          >
            {isThinking ? (
              <>
                <div className="flex gap-1.5">
                  <div className="thinking-dot" style={{ width: 6, height: 6 }} />
                  <div className="thinking-dot" style={{ width: 6, height: 6, animationDelay: '0.2s' }} />
                  <div className="thinking-dot" style={{ width: 6, height: 6, animationDelay: '0.4s' }} />
                </div>
                <span>Accessing Neural Core...</span>
              </>
            ) : isGenerating ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                >
                  <Sparkles className="w-5 h-5" />
                </motion.div>
                <span>Generating Response...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>{contextHistory.length > 0 ? 'Continue Generation' : 'Initialize Generation'}</span>
              </>
            )}
          </motion.button>

          {/* Output */}
          <AnimatePresence>
            {(isThinking || hasOutput) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-8"
              >
                {/* Output header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-primary animate-pulse' : 'bg-emerald-400'}`} />
                    <span className="text-xs font-bold text-primary/70 uppercase tracking-widest font-mono">
                      {isThinking ? 'Processing...' : isGenerating ? 'Receiving Neural Feed' : 'Output Ready'}
                    </span>
                  </div>
                  {hasOutput && !isActive && (
                    <div className="flex gap-1">
                      <button
                        onClick={handleRegenerate}
                        className="p-2 text-muted-foreground hover:text-primary transition-colors rounded-lg hover:bg-primary/10"
                        title="Regenerate"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={handleCopy}
                        className={`p-2 text-muted-foreground hover:text-primary transition-all rounded-lg hover:bg-primary/10 ${copyFlash ? 'animate-copy-flash text-primary' : ''}`}
                        title="Copy"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={handleExportCard}
                        className="p-2 text-muted-foreground hover:text-primary transition-colors rounded-lg hover:bg-primary/10"
                        title="Export as Image Card"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={handleSave}
                        className="p-2 text-muted-foreground hover:text-secondary transition-colors rounded-lg hover:bg-secondary/10"
                        title="Save to Data Core"
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Output content */}
                <div
                  ref={outputRef}
                  className="bg-background/60 border border-border/40 rounded-xl p-6 font-mono text-sm leading-relaxed whitespace-pre-wrap overflow-x-auto min-h-[80px] max-h-[420px] overflow-y-auto relative"
                  style={{ scrollbarWidth: 'thin' }}
                >
                  {isThinking && <ThinkingAnimation />}
                  {!isThinking && (
                    <>
                      <span className="text-foreground/90">{displayText}</span>
                      {isGenerating && (
                        <span
                          className="inline-block w-[2px] h-4 bg-primary ml-0.5 align-middle animate-cursor"
                        />
                      )}
                    </>
                  )}

                  {/* Glow effect when generating */}
                  {isGenerating && (
                    <div className="absolute inset-0 rounded-xl pointer-events-none"
                      style={{ boxShadow: 'inset 0 0 30px hsl(var(--primary) / 0.06)' }}
                    />
                  )}
                </div>

                {/* Word count */}
                {hasOutput && !isActive && (
                  <div className="mt-2 text-right">
                    <span className="text-[10px] font-mono text-muted-foreground/50 tracking-widest">
                      {displayText.split(' ').filter(Boolean).length} words · {displayText.length} chars
                    </span>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};
