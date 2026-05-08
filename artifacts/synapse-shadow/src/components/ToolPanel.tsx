import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Bookmark, Loader2, Sparkles, Share2 } from 'lucide-react';
import { ToolType } from './ToolDashboard';
import { useToast } from '../hooks/use-toast';
import { useAudio } from '../hooks/useAudio';

interface ToolPanelProps {
  activeTool: ToolType | null;
  onSaveOutput: (toolName: string, content: string) => void;
  onGenerationComplete: () => void;
}

export const ToolPanel = ({ activeTool, onSaveOutput, onGenerationComplete }: ToolPanelProps) => {
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [output, setOutput] = useState('');
  const [streamedOutput, setStreamedOutput] = useState('');
  const { toast } = useToast();
  const { playClick, playSuccess, playTyping } = useAudio();

  const playTypingCb = useCallback(playTyping, [playTyping]);

  useEffect(() => {
    if (!isGenerating) return;
    const len = streamedOutput.length;
    if (len > 0 && len % 3 === 0) {
      playTypingCb();
    }
  }, [streamedOutput, isGenerating, playTypingCb]);

  useEffect(() => {
    setInput('');
    setOutput('');
    setStreamedOutput('');
    setIsGenerating(false);
  }, [activeTool]);

  if (!activeTool || activeTool === 'focus') return null;

  const handleGenerate = async () => {
    if (activeTool !== 'quote' && !input.trim()) {
      toast({ title: "Input required", variant: "destructive" });
      return;
    }

    playClick();
    setIsGenerating(true);
    setOutput('');
    setStreamedOutput('');

    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tool: activeTool, input: input.trim() || undefined }),
      });

      if (!response.ok || !response.body) {
        throw new Error('Generation failed');
      }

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
            }
            if (data.error) {
              throw new Error(data.error);
            }
          } catch {
          }
        }
      }

      if (!fullText) throw new Error('No response from AI');
      setOutput(fullText);
      setIsGenerating(false);
      onGenerationComplete();
      playSuccess();

    } catch (err) {
      console.error(err);
      toast({ title: "Generation failed", description: "Check your connection and try again.", variant: "destructive" });
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    const text = output || streamedOutput;
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: "Copied to clipboard" });
    playClick();
  };

  const handleSave = () => {
    const text = output || streamedOutput;
    if (!text) return;
    const toolNames: Record<string, string> = {
      quote: 'Quote',
      caption: 'Caption',
      study: 'Study Advice',
      business: 'Business Idea'
    };
    onSaveOutput(toolNames[activeTool] ?? activeTool, text);
    playClick();
  };

  const handleExportCard = () => {
    const text = output || streamedOutput;
    if (!text) return;
    playClick();
    const toolNames: Record<string, string> = {
      quote: 'QUOTE',
      caption: 'CAPTION',
      study: 'STUDY ADVICE',
      business: 'BUSINESS IDEA'
    };
    const toolLabel = toolNames[activeTool] ?? activeTool.toUpperCase();

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#050508';
    ctx.fillRect(0, 0, 1080, 1080);

    const gradient = ctx.createRadialGradient(540, 540, 0, 540, 540, 500);
    gradient.addColorStop(0, 'rgba(66, 153, 225, 0.15)');
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1080, 1080);

    ctx.fillStyle = 'rgba(66, 153, 225, 0.2)';
    ctx.fillRect(390, 80, 300, 50);
    ctx.strokeStyle = 'rgba(66, 153, 225, 0.6)';
    ctx.lineWidth = 1;
    ctx.strokeRect(390, 80, 300, 50);
    ctx.fillStyle = '#63b3ed';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(toolLabel, 540, 113);

    ctx.strokeStyle = 'rgba(66, 153, 225, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(100, 170); ctx.lineTo(980, 170); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(100, 860); ctx.lineTo(980, 860); ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '26px monospace';
    ctx.textAlign = 'center';

    const words = text.replace(/\n/g, ' ').split(' ');
    const lines: string[] = [];
    let currentLine = '';
    const maxWidth = 800;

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

    const maxLines = 14;
    const displayLines = lines.slice(0, maxLines);
    const lineHeight = 50;
    const totalHeight = displayLines.length * lineHeight;
    const startY = Math.max(220, (1080 - totalHeight) / 2);

    displayLines.forEach((line, i) => {
      ctx.fillText(line, 540, startY + i * lineHeight, maxWidth);
    });

    ctx.fillStyle = '#63b3ed';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('SYNAPSE SHADOW', 540, 920);
    ctx.fillStyle = 'rgba(99, 179, 237, 0.5)';
    ctx.font = '15px monospace';
    ctx.fillText('Discipline. Strategy. Execution.', 540, 950);

    const link = document.createElement('a');
    link.download = 'synapse-shadow-card.png';
    link.href = canvas.toDataURL('image/png');
    link.click();

    toast({ title: "Card exported" });
  };

  const getPlaceholder = () => {
    switch (activeTool) {
      case 'caption': return 'Enter topic (e.g., discipline, late-night coding, gym)';
      case 'study': return 'Enter subject (e.g., Quantum Physics, React Hooks)';
      case 'business': return 'Enter interest or skill (e.g., AI, Fitness, Web3)';
      default: return '';
    }
  };

  const displayText = isGenerating ? streamedOutput : (output || streamedOutput);
  const hasOutput = displayText.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      className="w-full max-w-4xl mx-auto px-4 py-8"
    >
      <div className="glass-card rounded-2xl p-6 md:p-8 neon-border">
        {activeTool !== 'quote' && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-primary mb-2 uppercase tracking-wider">Input Vector</label>
            <input
              type="text"
              data-testid="input-tool"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !isGenerating && handleGenerate()}
              placeholder={getPlaceholder()}
              className="w-full bg-background/50 border border-primary/30 rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
          </div>
        )}

        <button
          data-testid="button-generate"
          onClick={handleGenerate}
          disabled={isGenerating}
          className="w-full bg-primary/20 hover:bg-primary/30 text-primary border border-primary/50 rounded-lg px-6 py-4 font-bold tracking-widest uppercase flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden btn-glow"
        >
          <div className="absolute inset-0 bg-primary/10 translate-y-[100%] group-hover:translate-y-[0%] transition-transform duration-300" />
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Neural Link Active...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Initialize Generation
            </>
          )}
        </button>

        <AnimatePresence>
          {hasOutput && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-8"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-secondary uppercase tracking-widest">
                  {isGenerating ? 'Receiving Neural Feed...' : 'Output Generated'}
                </span>
                <div className="flex gap-2">
                  <button
                    data-testid="button-copy"
                    onClick={handleCopy}
                    className="p-2 text-muted-foreground hover:text-primary transition-colors"
                    title="Copy"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    data-testid="button-export"
                    onClick={handleExportCard}
                    className="p-2 text-muted-foreground hover:text-primary transition-colors hover:drop-shadow-[0_0_5px_rgba(var(--primary)_/_0.8)]"
                    title="Export as Image Card"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                  <button
                    data-testid="button-save"
                    onClick={handleSave}
                    disabled={isGenerating}
                    className="p-2 text-muted-foreground hover:text-secondary transition-colors disabled:opacity-30"
                    title="Save to Data Core"
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="bg-background/80 border border-border rounded-lg p-6 font-mono text-sm leading-relaxed whitespace-pre-wrap overflow-x-auto min-h-[100px]">
                {displayText}
                {isGenerating && (
                  <span className="inline-block w-2 h-4 bg-primary ml-1 animate-pulse" />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
