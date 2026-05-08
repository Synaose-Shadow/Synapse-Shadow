import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Bookmark, Loader2, Sparkles } from 'lucide-react';
import { ToolType } from './ToolDashboard';
import { generateQuote, generateCaption, generateStudyAdvice, generateBusinessIdea } from '../utils/generators';
import { useToast } from '../hooks/use-toast';

interface ToolPanelProps {
  activeTool: ToolType | null;
  onSaveOutput: (toolName: string, content: string) => void;
  onGenerationComplete: () => void;
}

export const ToolPanel = ({ activeTool, onSaveOutput, onGenerationComplete }: ToolPanelProps) => {
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [output, setOutput] = useState('');
  const [displayedOutput, setDisplayedOutput] = useState('');
  const { toast } = useToast();

  // Typewriter effect
  useEffect(() => {
    if (!output || isGenerating) return;
    
    let i = 0;
    setDisplayedOutput('');
    
    const intervalId = setInterval(() => {
      setDisplayedOutput(output.substring(0, i + 1));
      i++;
      if (i >= output.length) {
        clearInterval(intervalId);
      }
    }, 15);
    
    return () => clearInterval(intervalId);
  }, [output, isGenerating]);

  // Reset when tool changes
  useEffect(() => {
    setInput('');
    setOutput('');
    setDisplayedOutput('');
    setIsGenerating(false);
  }, [activeTool]);

  if (!activeTool || activeTool === 'focus') return null;

  const handleGenerate = () => {
    if (activeTool !== 'quote' && !input.trim()) {
      toast({ title: "Input required", variant: "destructive" });
      return;
    }

    setIsGenerating(true);
    setDisplayedOutput('');
    
    // Simulate thinking time
    setTimeout(() => {
      let result = '';
      switch (activeTool) {
        case 'quote': result = generateQuote(); break;
        case 'caption': result = generateCaption(input); break;
        case 'study': result = generateStudyAdvice(input); break;
        case 'business': result = generateBusinessIdea(input); break;
      }
      
      setOutput(result);
      setIsGenerating(false);
      onGenerationComplete();
    }, 1200);
  };

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    toast({ title: "Copied to clipboard" });
  };

  const handleSave = () => {
    if (!output) return;
    const toolNames = {
      quote: 'Quote',
      caption: 'Caption',
      study: 'Study Advice',
      business: 'Business Idea'
    };
    onSaveOutput(toolNames[activeTool], output);
  };

  const getPlaceholders = () => {
    switch (activeTool) {
      case 'caption': return 'Enter topic (e.g., discipline, coding late, gym)';
      case 'study': return 'Enter subject (e.g., Quantum Physics, React Hooks)';
      case 'business': return 'Enter interest (e.g., AI, Fitness, Web3)';
      default: return '';
    }
  };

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
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
              placeholder={getPlaceholders()}
              className="w-full bg-background/50 border border-primary/30 rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="w-full bg-primary/20 hover:bg-primary/30 text-primary border border-primary/50 rounded-lg px-6 py-4 font-bold tracking-widest uppercase flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-primary/10 translate-y-[100%] group-hover:translate-y-[0%] transition-transform duration-300" />
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Initialize Generation
            </>
          )}
        </button>

        <AnimatePresence>
          {output && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-8"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-secondary uppercase tracking-widest">Output Generated</span>
                <div className="flex gap-2">
                  <button onClick={handleCopy} className="p-2 text-muted-foreground hover:text-primary transition-colors" title="Copy">
                    <Copy className="w-4 h-4" />
                  </button>
                  <button onClick={handleSave} className="p-2 text-muted-foreground hover:text-secondary transition-colors" title="Save to Data Core">
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="bg-background/80 border border-border rounded-lg p-6 font-mono text-sm leading-relaxed whitespace-pre-wrap overflow-x-auto min-h-[100px]">
                {displayedOutput}
                {isGenerating || displayedOutput.length < output.length ? (
                  <span className="inline-block w-2 h-4 bg-primary ml-1 animate-pulse" />
                ) : null}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
