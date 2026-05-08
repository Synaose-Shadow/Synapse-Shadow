import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Copy, Archive, Share2, ChevronDown, ChevronUp, Filter } from 'lucide-react';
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

const TOOL_COLORS: Record<string, { bg: string; text: string; border: string; glow: string }> = {
  'Quote Generator':  { bg: 'bg-blue-500/10',    text: 'text-blue-400',    border: 'border-blue-500/25',  glow: 'rgba(59,130,246,0.2)' },
  'Caption Generator':{ bg: 'bg-purple-500/10',  text: 'text-purple-400',  border: 'border-purple-500/25',glow: 'rgba(168,85,247,0.2)' },
  'Study Assistant':  { bg: 'bg-cyan-500/10',     text: 'text-cyan-400',    border: 'border-cyan-500/25',  glow: 'rgba(6,182,212,0.2)'  },
  'Idea Generator':   { bg: 'bg-emerald-500/10',  text: 'text-emerald-400', border: 'border-emerald-500/25',glow: 'rgba(16,185,129,0.2)'},
};

function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(diff / 86400000);
  if (m < 1)  return 'just now';
  if (m < 60) return `${m}m ago`;
  if (h < 24) return `${h}h ago`;
  if (d < 7)  return `${d}d ago`;
  return new Date(ts).toLocaleDateString();
}

const TOOLS = ['All', 'Quote Generator', 'Caption Generator', 'Study Assistant', 'Idea Generator'];

const OutputCard = ({ item, onDelete }: { item: SavedOutput; onDelete: () => void }) => {
  const { toast } = useToast();
  const [expanded, setExpanded] = useState(false);
  const colors = TOOL_COLORS[item.toolName] ?? TOOL_COLORS['Quote Generator'];
  const preview = item.content.slice(0, 160);
  const needsTruncate = item.content.length > 160;

  const handleCopy = () => {
    navigator.clipboard.writeText(item.content);
    toast({ title: "Copied to clipboard" });
  };

  const handleExport = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d')!;

    // Background
    ctx.fillStyle = '#03040d';
    ctx.fillRect(0, 0, 1080, 1080);

    // Gradient overlay
    const grd = ctx.createRadialGradient(540, 540, 0, 540, 540, 620);
    grd.addColorStop(0, 'rgba(59,130,246,0.1)');
    grd.addColorStop(0.5, 'rgba(139,92,246,0.05)');
    grd.addColorStop(1, 'transparent');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 1080, 1080);

    // Corner accents
    [[80,80,1,1],[1000,80,-1,1],[80,1000,1,-1],[1000,1000,-1,-1]].forEach(([cx,cy,dx,dy]) => {
      ctx.strokeStyle = 'rgba(99,179,237,0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + dx*36, cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + dy*36); ctx.stroke();
    });

    // Tool badge
    ctx.fillStyle = 'rgba(59,130,246,0.12)';
    ctx.strokeStyle = 'rgba(99,179,237,0.5)';
    ctx.lineWidth = 1;
    const bw = 280, bh = 34;
    ctx.fillRect((1080-bw)/2, 88, bw, bh);
    ctx.strokeRect((1080-bw)/2, 88, bw, bh);
    ctx.fillStyle = '#93c5fd';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(item.toolName.toUpperCase(), 540, 111);

    // Dividers
    ctx.strokeStyle = 'rgba(99,179,237,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(100, 152); ctx.lineTo(980, 152); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(100, 870); ctx.lineTo(980, 870); ctx.stroke();

    // Content
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '23px monospace';
    ctx.textAlign = 'center';
    const words = item.content.replace(/\n/g,' ').split(' ');
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (ctx.measureText(test).width > 840 && cur) { lines.push(cur); cur = w; }
      else cur = test;
    }
    if (cur) lines.push(cur);
    const display = lines.slice(0, 16);
    const lh = 50;
    const startY = Math.max(210, 540 - (display.length * lh) / 2);
    display.forEach((l, i) => {
      ctx.fillStyle = `rgba(226,232,240,${1 - i * 0.012})`;
      ctx.fillText(l, 540, startY + i * lh, 840);
    });

    // Branding
    ctx.fillStyle = '#63b3ed';
    ctx.shadowColor = 'rgba(99,179,237,0.7)';
    ctx.shadowBlur = 14;
    ctx.font = 'bold 19px monospace';
    ctx.fillText('SYNAPSE SHADOW', 540, 920);
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(99,179,237,0.4)';
    ctx.font = '12px monospace';
    ctx.fillText('Discipline  ·  Strategy  ·  Execution', 540, 944);

    const a = document.createElement('a');
    a.download = `synapse-${item.toolName.toLowerCase().replace(/\s/g,'-')}-${item.id}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
    toast({ title: "Card exported" });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="glass-card rounded-xl flex flex-col group relative overflow-hidden"
      style={{ boxShadow: `0 0 0 1px rgba(255,255,255,0.02) inset` }}
    >
      {/* Top accent */}
      <div className={`h-px w-full bg-gradient-to-r from-transparent via-[${colors.glow}] to-transparent`} />

      <div className="p-4 flex flex-col gap-3 flex-1">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <span className={`text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border ${colors.bg} ${colors.text} ${colors.border} flex-shrink-0`}>
            {item.toolName}
          </span>
          <span className="text-[9px] text-muted-foreground/50 font-mono flex-shrink-0">
            {relativeTime(item.timestamp)}
          </span>
        </div>

        {/* Content */}
        <div className="flex-1 font-mono text-xs leading-relaxed text-foreground/80 whitespace-pre-wrap overflow-hidden">
          {expanded ? item.content : preview}
          {needsTruncate && !expanded && <span className="text-muted-foreground/40">...</span>}
        </div>

        {needsTruncate && (
          <button
            onClick={() => setExpanded(e => !e)}
            className={`text-[9px] font-mono uppercase tracking-widest ${colors.text} hover:opacity-80 flex items-center gap-1 transition-opacity self-start`}
          >
            {expanded ? <><ChevronUp className="w-3 h-3" />Less</> : <><ChevronDown className="w-3 h-3" />More</>}
          </button>
        )}

        {/* Actions */}
        <div className="flex gap-1.5 pt-2 border-t border-border/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            onClick={handleCopy}
            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-primary/8 hover:bg-primary/18 text-primary/70 hover:text-primary transition-all text-[9px] font-mono uppercase tracking-wider"
          >
            <Copy className="w-3 h-3" />Copy
          </button>
          <button
            onClick={handleExport}
            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-secondary/8 hover:bg-secondary/18 text-secondary/70 hover:text-secondary transition-all text-[9px] font-mono uppercase tracking-wider"
          >
            <Share2 className="w-3 h-3" />Export
          </button>
          <button
            onClick={onDelete}
            className="px-3 py-1.5 rounded-lg bg-destructive/8 hover:bg-destructive/18 text-destructive/60 hover:text-destructive transition-all"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export const SavedOutputs = ({ outputs, onDelete, onClearAll }: SavedOutputsProps) => {
  const [filter, setFilter] = useState('All');
  const [showFilter, setShowFilter] = useState(false);

  const filtered = filter === 'All' ? outputs : outputs.filter(o => o.toolName === filter);

  if (outputs.length === 0) {
    return (
      <div className="w-full max-w-6xl mx-auto px-4 py-16" id="data-core">
        <div className="flex items-center gap-3 mb-8 border-b border-border/30 pb-4">
          <Archive className="w-5 h-5 text-primary/50" />
          <h2 className="text-sm font-bold text-primary/70 uppercase tracking-widest">Data Core</h2>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl border-dashed p-16 text-center"
        >
          <div className="w-12 h-12 rounded-full bg-primary/8 border border-primary/20 flex items-center justify-center mx-auto mb-4">
            <Archive className="w-5 h-5 text-primary/40" />
          </div>
          <p className="text-muted-foreground/60 text-sm font-mono tracking-widest uppercase">Data Core is empty</p>
          <p className="text-muted-foreground/30 text-xs font-mono mt-1">Generate and save outputs to build your archive</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-12" id="data-core">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-border/30">
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-primary/10 border border-primary/20">
            <Archive className="w-4 h-4 text-primary/70" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-primary uppercase tracking-widest">Data Core</h2>
            <p className="text-[9px] text-muted-foreground/50 font-mono uppercase tracking-widest mt-0.5">
              {outputs.length} item{outputs.length !== 1 ? 's' : ''} saved
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilter(s => !s)}
            className={`flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest transition-colors px-3 py-1.5 rounded-lg border ${
              showFilter || filter !== 'All'
                ? 'text-primary bg-primary/10 border-primary/30'
                : 'text-muted-foreground/50 hover:text-primary border-border/20 hover:border-primary/20'
            }`}
          >
            <Filter className="w-3 h-3" />
            {filter !== 'All' ? filter.split(' ')[0] : 'Filter'}
          </button>
          <button
            onClick={onClearAll}
            className="text-[10px] font-mono text-destructive/50 hover:text-destructive transition-colors uppercase tracking-wider"
          >
            Purge All
          </button>
        </div>
      </div>

      {/* Filter pills */}
      <AnimatePresence>
        {showFilter && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mb-5"
          >
            <div className="flex flex-wrap gap-2 pb-2">
              {TOOLS.map(t => (
                <button
                  key={t}
                  onClick={() => setFilter(t)}
                  className={`px-3 py-1 rounded-full text-[9px] font-mono uppercase tracking-widest border transition-all ${
                    filter === t
                      ? 'bg-primary/15 border-primary/40 text-primary'
                      : 'bg-transparent border-border/20 text-muted-foreground/50 hover:border-primary/20 hover:text-primary/60'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid */}
      <motion.div
        layout
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        <AnimatePresence mode="popLayout">
          {filtered.map(item => (
            <OutputCard key={item.id} item={item} onDelete={() => onDelete(item.id)} />
          ))}
        </AnimatePresence>
      </motion.div>

      {filtered.length === 0 && filter !== 'All' && (
        <div className="text-center py-12 text-muted-foreground/40 text-sm font-mono">
          No {filter} outputs saved yet.
        </div>
      )}
    </div>
  );
};
