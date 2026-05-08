import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Copy, Archive } from 'lucide-react';
import { useToast } from '../hooks/use-toast';

export interface SavedOutput {
  id: string;
  toolName: string;
  content: string;
  timestamp: number;
}

interface SavedOutputsProps {
  outputs: SavedOutput[];
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export const SavedOutputs = ({ outputs, onDelete, onClearAll }: SavedOutputsProps) => {
  const { toast } = useToast();

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
    toast({ title: "Copied to clipboard" });
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-12" id="data-core">
      <div className="flex items-center justify-between mb-8 border-b border-border/50 pb-4">
        <h2 className="text-2xl font-bold text-primary uppercase tracking-widest flex items-center gap-3">
          <Archive className="w-6 h-6" /> Data Core
        </h2>
        {outputs.length > 0 && (
          <button
            onClick={onClearAll}
            className="text-sm font-bold text-destructive hover:text-destructive/80 transition-colors uppercase tracking-wider"
          >
            Purge All
          </button>
        )}
      </div>

      {outputs.length === 0 ? (
        <div className="text-center py-16 glass-card rounded-xl border-dashed">
          <Archive className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
          <p className="text-muted-foreground tracking-widest uppercase">Data Core is empty</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {outputs.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                layout
                className="glass-card p-5 rounded-xl flex flex-col h-64 relative group"
              >
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-bold text-secondary uppercase tracking-widest bg-secondary/10 px-2 py-1 rounded">
                    {item.toolName}
                  </span>
                  <span className="text-xs text-muted-foreground font-mono">
                    {new Date(item.timestamp).toLocaleDateString()}
                  </span>
                </div>
                
                <div className="flex-1 overflow-y-auto pr-2 mb-4 scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent text-sm font-mono whitespace-pre-wrap text-foreground/80">
                  {item.content}
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-border/50 mt-auto opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleCopy(item.content)}
                    className="p-2 bg-background/50 hover:bg-primary/20 text-primary rounded transition-colors"
                    title="Copy"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDelete(item.id)}
                    className="p-2 bg-background/50 hover:bg-destructive/20 text-destructive rounded transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
