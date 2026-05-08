import { motion } from 'framer-motion';
import { Quote, MessageSquare, BookOpen, Lightbulb, Timer } from 'lucide-react';
import { useAudio } from '../hooks/useAudio';

export type ToolType = 'quote' | 'caption' | 'study' | 'business' | 'focus';

interface ToolDashboardProps {
  onSelectTool: (tool: ToolType) => void;
  activeTool: ToolType | null;
}

export const ToolDashboard = ({ onSelectTool, activeTool }: ToolDashboardProps) => {
  const { playClick } = useAudio();

  const tools = [
    { id: 'quote', title: 'Quote Generator', icon: Quote, description: 'Sigma mindset & motivational quotes' },
    { id: 'caption', title: 'Caption Generator', icon: MessageSquare, description: 'Social media captions & hooks' },
    { id: 'study', title: 'Study Assistant', icon: BookOpen, description: 'Structured learning frameworks' },
    { id: 'business', title: 'Idea Generator', icon: Lightbulb, description: 'Strategic business concepts' },
    { id: 'focus', title: 'Focus Mode', icon: Timer, description: 'Deep work & flow state timer' },
  ] as const;

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  const handleSelectTool = (id: string) => {
    playClick();
    onSelectTool(id as ToolType);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-12" id="dashboard">
      <h2 className="text-2xl md:text-3xl font-bold mb-8 text-primary neon-text uppercase tracking-widest text-center">
        System Core Access
      </h2>
      
      <motion.div 
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {tools.map((tool) => {
          const Icon = tool.icon;
          const isActive = activeTool === tool.id;
          
          return (
            <motion.button
              key={tool.id}
              variants={item}
              onClick={() => handleSelectTool(tool.id)}
              className={`glass-card text-left p-6 rounded-xl flex flex-col items-start gap-4 transition-all duration-300 relative overflow-hidden group
                ${isActive ? 'ring-2 ring-primary bg-primary/10 neon-border' : 'hover:bg-card/80'}
              `}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className={`p-3 rounded-lg ${isActive ? 'bg-primary text-primary-foreground' : 'bg-primary/20 text-primary group-hover:bg-primary/30'} transition-colors`}>
                <Icon className="w-6 h-6" />
              </div>
              
              <div>
                <h3 className="text-lg font-bold text-foreground mb-1 tracking-wide">{tool.title}</h3>
                <p className="text-sm text-muted-foreground">{tool.description}</p>
              </div>
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
};
