import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useShadowMode } from '../hooks/useShadowMode';

const STANDARD_MESSAGES = [
  'Synapse optimized response path activated',
  'Context memory depth: extended',
  'Neural efficiency: optimal',
  'Response latency: minimal',
  'Intelligence layer synchronized',
  'Gemini 2.5 Flash — processing complete',
  'Context window expanded for this session',
  'Pattern recognition engaged',
];

const SHADOW_MESSAGES = [
  'Shadow protocol engaged',
  'Classified intelligence mode active',
  'Threat vectors: neutralized',
  'Deep shadow processing complete',
  'Encrypted response channel established',
  'Override accepted — shadow layer active',
];

let messageCounter = 0;
const TRIGGER_EVERY = 3; // show after every N generations

export function useSystemMessage() {
  const [trigger, setTrigger] = useState(0);

  const notifyGeneration = useCallback(() => {
    messageCounter++;
    if (messageCounter % TRIGGER_EVERY === 0) {
      setTrigger(t => t + 1);
    }
  }, []);

  return { trigger, notifyGeneration };
}

interface SystemMessageProps {
  trigger: number;
}

export const SystemMessage = ({ trigger }: SystemMessageProps) => {
  const { isShadowMode } = useShadowMode();
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (trigger === 0) return;
    const pool = isShadowMode ? SHADOW_MESSAGES : STANDARD_MESSAGES;
    const msg = pool[Math.floor(Math.random() * pool.length)];
    setMessage(msg);
    const t = setTimeout(() => setMessage(null), 4200);
    return () => clearTimeout(t);
  }, [trigger, isShadowMode]);

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          key={message}
          initial={{ opacity: 0, x: 20, y: 0 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-6 right-4 z-[150] max-w-[280px] pointer-events-none"
        >
          <div className={`px-4 py-2.5 rounded-xl border backdrop-blur-xl ${
            isShadowMode
              ? 'bg-destructive/8 border-destructive/20'
              : 'bg-primary/8 border-primary/20'
          }`}>
            <div className="flex items-center gap-2">
              <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isShadowMode ? 'bg-destructive' : 'bg-primary'} animate-pulse`} />
              <p className={`text-[10px] font-mono tracking-wide leading-tight ${isShadowMode ? 'text-destructive/80' : 'text-primary/80'}`}>
                {message}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
