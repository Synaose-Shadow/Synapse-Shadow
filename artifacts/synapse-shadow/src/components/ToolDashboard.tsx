import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Quote, MessageSquare, BookOpen, Lightbulb, Timer } from 'lucide-react';
import { useAudio } from '../hooks/useAudio';

export type ToolType = 'quote' | 'caption' | 'study' | 'business' | 'focus';

interface ToolDashboardProps {
  onSelectTool: (tool: ToolType) => void;
  activeTool: ToolType | null;
}

const TOOLS = [
  {
    id: 'quote' as ToolType,
    title: 'Quote Generator',
    icon: Quote,
    description: 'Sigma mindset & motivational quotes',
    accent: 'from-blue-500/30 to-blue-600/5',
    iconBg: 'bg-blue-500/20',
    iconColor: 'text-blue-400',
    activeBg: 'bg-blue-500/15',
    activeBorder: 'border-blue-400/60',
    activeGlow: '0 0 20px rgba(59,130,246,0.25)',
    tag: 'ZERO INPUT',
  },
  {
    id: 'caption' as ToolType,
    title: 'Caption Generator',
    icon: MessageSquare,
    description: 'Social media captions & hooks',
    accent: 'from-purple-500/30 to-purple-600/5',
    iconBg: 'bg-purple-500/20',
    iconColor: 'text-purple-400',
    activeBg: 'bg-purple-500/15',
    activeBorder: 'border-purple-400/60',
    activeGlow: '0 0 20px rgba(168,85,247,0.25)',
    tag: 'VIRAL CONTENT',
  },
  {
    id: 'study' as ToolType,
    title: 'Study Assistant',
    icon: BookOpen,
    description: 'Structured learning frameworks',
    accent: 'from-cyan-500/30 to-cyan-600/5',
    iconBg: 'bg-cyan-500/20',
    iconColor: 'text-cyan-400',
    activeBg: 'bg-cyan-500/15',
    activeBorder: 'border-cyan-400/60',
    activeGlow: '0 0 20px rgba(6,182,212,0.25)',
    tag: 'LEARNING',
  },
  {
    id: 'business' as ToolType,
    title: 'Idea Generator',
    icon: Lightbulb,
    description: 'Strategic business concepts',
    accent: 'from-emerald-500/30 to-emerald-600/5',
    iconBg: 'bg-emerald-500/20',
    iconColor: 'text-emerald-400',
    activeBg: 'bg-emerald-500/15',
    activeBorder: 'border-emerald-400/60',
    activeGlow: '0 0 20px rgba(16,185,129,0.25)',
    tag: 'MONETIZE',
  },
  {
    id: 'focus' as ToolType,
    title: 'Focus Mode',
    icon: Timer,
    description: 'Deep work & flow state timer',
    accent: 'from-orange-500/30 to-orange-600/5',
    iconBg: 'bg-orange-500/20',
    iconColor: 'text-orange-400',
    activeBg: 'bg-orange-500/15',
    activeBorder: 'border-orange-400/60',
    activeGlow: '0 0 20px rgba(249,115,22,0.25)',
    tag: 'FLOW STATE',
  },
] as const;

const ToolCard = ({
  tool,
  isActive,
  onClick,
}: {
  tool: (typeof TOOLS)[number];
  isActive: boolean;
  onClick: () => void;
}) => {
  const cardRef = useRef<HTMLButtonElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rotateX = ((y - cy) / cy) * -6;
    const rotateY = ((x - cx) / cx) * 6;
    el.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (el) el.style.transform = '';
  };

  const Icon = tool.icon;

  return (
    <motion.button
      ref={cardRef}
      variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } }}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`text-left p-5 rounded-xl flex flex-col items-start gap-4 transition-all duration-200 relative overflow-hidden border group
        ${isActive
          ? `${tool.activeBg} ${tool.activeBorder}`
          : 'glass-card hover:border-primary/40'
        }
      `}
      style={isActive ? { boxShadow: tool.activeGlow } : {}}
    >
      {/* Gradient overlay on hover/active */}
      <div className={`absolute inset-0 bg-gradient-to-br ${tool.accent} opacity-0 group-hover:opacity-100 ${isActive ? 'opacity-100' : ''} transition-opacity duration-400 pointer-events-none`} />

      {/* Active indicator line */}
      {isActive && (
        <motion.div
          layoutId="active-bar"
          className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent"
          style={{ background: `linear-gradient(to right, transparent, ${tool.iconColor.replace('text-', '')} , transparent)` }}
        />
      )}

      <div className="relative z-10 flex items-start justify-between w-full">
        <div className={`p-2.5 rounded-lg ${isActive ? tool.iconBg : 'bg-white/5 group-hover:' + tool.iconBg} transition-colors`}>
          <Icon className={`w-5 h-5 ${tool.iconColor}`} />
        </div>
        <span className={`text-[9px] font-mono tracking-widest uppercase px-2 py-1 rounded border ${
          isActive
            ? `${tool.iconBg} border-current ${tool.iconColor} opacity-100`
            : 'bg-white/5 border-white/10 text-muted-foreground opacity-60 group-hover:opacity-80'
        } transition-all`}>
          {tool.tag}
        </span>
      </div>

      <div className="relative z-10">
        <h3 className="text-sm font-bold text-foreground tracking-wide mb-1">{tool.title}</h3>
        <p className="text-xs text-muted-foreground leading-relaxed">{tool.description}</p>
      </div>

      {/* Bottom glow on active */}
      {isActive && (
        <div className="absolute bottom-0 left-0 right-0 h-px"
          style={{ background: `linear-gradient(to right, transparent, ${tool.iconColor.includes('blue') ? 'rgba(59,130,246,0.5)' : tool.iconColor.includes('purple') ? 'rgba(168,85,247,0.5)' : tool.iconColor.includes('cyan') ? 'rgba(6,182,212,0.5)' : tool.iconColor.includes('emerald') ? 'rgba(16,185,129,0.5)' : 'rgba(249,115,22,0.5)'}, transparent)` }}
        />
      )}
    </motion.button>
  );
};

export const ToolDashboard = ({ onSelectTool, activeTool }: ToolDashboardProps) => {
  const { playClick } = useAudio();

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } },
  };

  const handleSelect = (id: ToolType) => {
    playClick();
    onSelectTool(id);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-12" id="dashboard">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-10"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-xs font-mono text-primary/70 tracking-widest uppercase mb-4">
          <div className="status-dot" />
          System Core Access
        </div>
        <h2 className="text-2xl md:text-3xl font-black text-primary neon-text uppercase tracking-widest">
          Select Your Module
        </h2>
      </motion.div>

      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {TOOLS.map(tool => (
          <ToolCard
            key={tool.id}
            tool={tool}
            isActive={activeTool === tool.id}
            onClick={() => handleSelect(tool.id)}
          />
        ))}
      </motion.div>
    </div>
  );
};
