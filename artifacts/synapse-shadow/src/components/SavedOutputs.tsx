import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Copy, Archive, Share2, ChevronDown, ChevronUp, Filter, Star } from 'lucide-react';
import { useToast } from '../hooks/use-toast';

export interface SavedOutput {
  id: string;
  toolName: string;
  content: string;
  timestamp: number;
  isFavorite?: boolean;
}

interface SavedOutputsProps {
  outputs: SavedOutput[];
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onClearAll: () => void;
}

const TOOL_STYLES: Record<string, { badge: string; glow: string }> = {
  'Quote Generator':   { badge: 'text-blue-400 border-blue-500/30 bg-blue-500/8',   glow: '0 0 0 1px rgba(59,130,246,0.06) inset' },
  'Caption Generator': { badge: 'text-purple-400 border-purple-500/30 bg-purple-500/8', glow: '0 0 0 1px rgba(168,85,247,0.06) inset' },
  'Study Assistant':   { badge: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/8',   glow: '0 0 0 1px rgba(6,182,212,0.06) inset' },
  'Idea Generator':    { badge: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/8', glow: '0 0 0 1px rgba(16,185,129,0.06) inset' },
};

function relativeTime(ts: number): string {
  const d = Date.now() - ts;
  const m = Math.floor(d / 60000);
  if (m < 1)  return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(d / 3600000);
  if (h < 24) return `${h}h ago`;
  const dy = Math.floor(d / 86400000);
  return dy < 7 ? `${dy}d ago` : new Date(ts).toLocaleDateString();
}

function exportCard(toolLabel: string, content: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080; canvas.height = 1080;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#03040d'; ctx.fillRect(0, 0, 1080, 1080);
  const grd = ctx.createRadialGradient(540, 540, 0, 540, 540, 580);
  grd.addColorStop(0, 'rgba(59,130,246,0.1)'); grd.addColorStop(0.5, 'rgba(139,92,246,0.04)'); grd.addColorStop(1, 'transparent');
  ctx.fillStyle = grd; ctx.fillRect(0, 0, 1080, 1080);
  [[90,90,1,1],[990,90,-1,1],[90,990,1,-1],[990,990,-1,-1]].forEach(([cx,cy,dx,dy]) => {
    ctx.strokeStyle = 'rgba(99,179,237,0.38)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + dx*32, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + dy*32); ctx.stroke();
  });
  const bw = 300, bh = 32;
  ctx.fillStyle = 'rgba(59,130,246,0.1)'; ctx.strokeStyle = 'rgba(99,179,237,0.42)'; ctx.lineWidth = 1;
  ctx.fillRect((1080-bw)/2, 88, bw, bh); ctx.strokeRect((1080-bw)/2, 88, bw, bh);
  ctx.fillStyle = '#93c5fd'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
  ctx.fillText(toolLabel.toUpperCase(), 540, 110);
  ctx.strokeStyle = 'rgba(99,179,237,0.14)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(110, 150); ctx.lineTo(970, 150); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(110, 870); ctx.lineTo(970, 870); ctx.stroke();
  ctx.font = '22px monospace'; ctx.textAlign = 'center';
  const words = content.replace(/\n/g,' ').split(' ');
  const lines: string[] = []; let cur = '';
  for (const w of words) {
    const t = cur ? cur+' '+w : w;
    if (ctx.measureText(t).width > 830 && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  const disp = lines.slice(0, 15); const lh = 48;
  const sy = Math.max(200, 540 - (disp.length*lh)/2);
  disp.forEach((l, i) => { ctx.fillStyle = `rgba(226,232,240,${1-i*0.012})`; ctx.fillText(l, 540, sy+i*lh, 830); });
  ctx.fillStyle = '#63b3ed'; ctx.shadowColor = 'rgba(99,179,237,0.65)'; ctx.shadowBlur = 12;
  ctx.font = 'bold 18px monospace'; ctx.fillText('SYNAPSE SHADOW', 540, 918); ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(99,179,237,0.38)'; ctx.font = '12px monospace';
  ctx.fillText('Discipline  ·  Strategy  ·  Execution', 540, 942);
  const a = document.createElement('a');
  a.download = `synapse-${toolLabel.toLowerCase().replace(/\s+/g,'-')}-${Date.now()}.png`;
  a.href = canvas.toDataURL('image/png'); a.click();
}

const FILTER_OPTIONS = ['All', 'Favorites', 'Quote Generator', 'Caption Generator', 'Study Assistant', 'Idea Generator'];

const OutputCard = ({
  item, onDelete, onToggleFavorite,
}: { item: SavedOutput; onDelete: () => void; onToggleFavorite: () => void }) => {
  const { toast } = useToast();
  const [expanded, setExpanded] = useState(false);
  const styles = TOOL_STYLES[item.toolName] ?? TOOL_STYLES['Quote Generator'];
  const preview = item.content.slice(0, 180);
  const needsTrunc = item.content.length > 180;

  const copy = () => { navigator.clipboard.writeText(item.content); toast({ title: 'Copied' }); };
  const share = () => { exportCard(item.toolName, item.content); toast({ title: 'Card exported' }); };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3, ease: [0.16,1,0.3,1] }}
      className={`glass-card rounded-xl flex flex-col group relative overflow-hidden transition-all ${item.isFavorite ? 'border-yellow-400/25' : ''}`}
      style={item.isFavorite ? { boxShadow: '0 0 0 1px rgba(234,179,8,0.12) inset, 0 0 20px rgba(234,179,8,0.04)' } : {}}
    >
      {/* Top micro-accent */}
      {item.isFavorite && (
        <div className="h-px bg-gradient-to-r from-transparent via-yellow-400/40 to-transparent" />
      )}

      <div className="p-4 flex flex-col gap-3 flex-1">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <span className={`text-[9px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full border flex-shrink-0 ${styles.badge}`}>
            {item.toolName}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] text-muted-foreground/40 font-mono">{relativeTime(item.timestamp)}</span>
            <button
              onClick={onToggleFavorite}
              className={`transition-all ${item.isFavorite ? 'text-yellow-400' : 'text-muted-foreground/25 hover:text-yellow-400/50'}`}
            >
              <Star className="w-3 h-3" fill={item.isFavorite ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 text-xs font-sans leading-relaxed text-foreground/80 whitespace-pre-wrap">
          {expanded ? item.content : preview}
          {needsTrunc && !expanded && <span className="text-muted-foreground/30">...</span>}
        </div>

        {needsTrunc && (
          <button
            onClick={() => setExpanded(e => !e)}
            className="text-[9px] font-mono uppercase tracking-widest text-primary/50 hover:text-primary/80 flex items-center gap-1 transition-colors self-start"
          >
            {expanded ? <><ChevronUp className="w-3 h-3" />Less</> : <><ChevronDown className="w-3 h-3" />More</>}
          </button>
        )}

        {/* Actions */}
        <div className="flex gap-1.5 pt-2 border-t border-border/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button onClick={copy}
            className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-primary/6 hover:bg-primary/14 text-primary/60 hover:text-primary transition-all text-[9px] font-mono uppercase tracking-wider">
            <Copy className="w-3 h-3" />Copy
          </button>
          <button onClick={share}
            className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-secondary/6 hover:bg-secondary/14 text-secondary/60 hover:text-secondary transition-all text-[9px] font-mono uppercase tracking-wider">
            <Share2 className="w-3 h-3" />Export
          </button>
          <button onClick={onDelete}
            className="px-3 py-1.5 rounded-lg bg-destructive/6 hover:bg-destructive/14 text-destructive/50 hover:text-destructive transition-all">
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export const SavedOutputs = ({ outputs, onDelete, onToggleFavorite, onClearAll }: SavedOutputsProps) => {
  const [filter, setFilter]       = useState('All');
  const [showFilter, setShowFilter] = useState(false);

  const filtered = filter === 'All' ? outputs
    : filter === 'Favorites' ? outputs.filter(o => o.isFavorite)
    : outputs.filter(o => o.toolName === filter);

  const favCount = outputs.filter(o => o.isFavorite).length;

  if (outputs.length === 0) {
    return (
      <div className="w-full max-w-6xl mx-auto px-4 py-16" id="data-core">
        <div className="flex items-center gap-3 mb-8 pb-4 border-b border-border/25">
          <Archive className="w-4 h-4 text-primary/50" />
          <h2 className="text-xs font-bold text-primary/70 uppercase tracking-widest">Data Core</h2>
        </div>
        <div className="glass-card rounded-2xl border-dashed p-14 text-center">
          <div className="w-10 h-10 rounded-full bg-primary/8 border border-primary/18 flex items-center justify-center mx-auto mb-3">
            <Archive className="w-4 h-4 text-primary/35" />
          </div>
          <p className="text-xs text-muted-foreground/50 font-mono uppercase tracking-widest">Data Core is empty</p>
          <p className="text-[10px] text-muted-foreground/25 font-mono mt-1">Generate and save outputs to build your archive</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-12" id="data-core">
      {/* Header */}
      <div className="flex items-center justify-between mb-5 pb-4 border-b border-border/25">
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-primary/8 border border-primary/18">
            <Archive className="w-3.5 h-3.5 text-primary/60" />
          </div>
          <div>
            <h2 className="text-xs font-bold text-primary/80 uppercase tracking-widest">Data Core</h2>
            <p className="text-[9px] text-muted-foreground/40 font-mono uppercase tracking-widest mt-0.5">
              {outputs.length} saved · {favCount} starred
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilter(s => !s)}
            className={`flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest transition-all px-3 py-1.5 rounded-lg border ${
              showFilter || filter !== 'All'
                ? 'text-primary bg-primary/8 border-primary/28'
                : 'text-muted-foreground/40 hover:text-primary/60 border-border/18 hover:border-primary/18'
            }`}
          >
            <Filter className="w-3 h-3" />
            {filter !== 'All' ? (filter === 'Favorites' ? 'Fav' : filter.split(' ')[0]) : 'Filter'}
          </button>
          <button
            onClick={onClearAll}
            className="text-[10px] font-mono text-destructive/40 hover:text-destructive/70 transition-colors uppercase tracking-wider"
          >
            Purge
          </button>
        </div>
      </div>

      {/* Filter pills */}
      <AnimatePresence>
        {showFilter && (
          <motion.div initial={{ height:0,opacity:0 }} animate={{ height:'auto',opacity:1 }} exit={{ height:0,opacity:0 }} className="overflow-hidden mb-4">
            <div className="flex flex-wrap gap-2 pb-1">
              {FILTER_OPTIONS.map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`px-3 py-1 rounded-full text-[9px] font-mono uppercase tracking-widest border transition-all flex items-center gap-1 ${
                    filter === f
                      ? 'bg-primary/12 border-primary/35 text-primary'
                      : 'bg-transparent border-border/18 text-muted-foreground/40 hover:border-primary/18 hover:text-primary/50'
                  }`}>
                  {f === 'Favorites' && <Star className="w-2.5 h-2.5" fill={filter === 'Favorites' ? 'currentColor' : 'none'} />}
                  {f} {f === 'Favorites' && favCount > 0 && `(${favCount})`}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid */}
      <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {filtered.map(item => (
            <OutputCard
              key={item.id}
              item={item}
              onDelete={() => onDelete(item.id)}
              onToggleFavorite={() => onToggleFavorite(item.id)}
            />
          ))}
        </AnimatePresence>
      </motion.div>

      {filtered.length === 0 && (
        <div className="text-center py-10 text-muted-foreground/35 text-xs font-mono uppercase tracking-widest">
          No {filter.toLowerCase()} saved yet
        </div>
      )}
    </div>
  );
};
