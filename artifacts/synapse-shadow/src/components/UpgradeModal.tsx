import type React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Zap, Shield, Star, Check } from 'lucide-react';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  triggeredBy?: 'quota' | 'feature';
}

interface Plan {
  id: string; name: string; price: string; period: string;
  icon: React.ElementType; color: string; borderColor: string; bgColor: string;
  features: string[]; locked?: string[];
  cta: string; ctaClass: string; disabled: boolean;
  badge?: string; highlight?: boolean;
}

const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Operative',
    price: 'Free',
    period: '',
    icon: Shield,
    color: 'text-muted-foreground',
    borderColor: 'border-border/30',
    bgColor: 'bg-card/40',
    features: [
      '10 AI generations / day',
      'All 4 AI tools',
      'Session context memory',
      'Export as image',
      'Basic themes',
    ],
    locked: [
      'Shadow Mode',
      'Unlimited generations',
      'Priority processing',
      'Advanced system prompts',
    ],
    cta: 'Current Plan',
    ctaClass: 'bg-muted/20 text-muted-foreground cursor-default border border-border/30',
    disabled: true,
  },
  {
    id: 'pro',
    name: 'Shadow Pro',
    price: '$9',
    period: '/mo',
    icon: Zap,
    color: 'text-primary',
    borderColor: 'border-primary/40',
    bgColor: 'bg-primary/5',
    badge: 'MOST POPULAR',
    features: [
      'Unlimited AI generations',
      'All 4 AI tools',
      'Deep context memory',
      'Shadow Mode unlocked',
      'Export + share tools',
      'Priority AI processing',
      'Advanced response styles',
      'Full history archive',
    ],
    locked: [],
    cta: 'Upgrade to Pro',
    ctaClass: 'bg-primary/15 hover:bg-primary/25 text-primary border border-primary/40 hover:border-primary/60 btn-glow',
    disabled: false,
    highlight: true,
  },
  {
    id: 'ultra',
    name: 'Shadow Ultra',
    price: '$19',
    period: '/mo',
    icon: Star,
    color: 'text-yellow-400',
    borderColor: 'border-yellow-400/30',
    bgColor: 'bg-yellow-400/5',
    features: [
      'Everything in Pro',
      'Exclusive cinematic themes',
      'Custom system prompts',
      'Enhanced AI model access',
      'Early feature access',
      'Extended context window',
      'Priority support',
    ],
    locked: [],
    cta: 'Go Ultra',
    ctaClass: 'bg-yellow-400/10 hover:bg-yellow-400/20 text-yellow-400 border border-yellow-400/30 hover:border-yellow-400/50',
    disabled: false,
  },
] as const;

export const UpgradeModal = ({ isOpen, onClose, triggeredBy }: UpgradeModalProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[300] bg-black/70 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed inset-x-4 top-[50%] -translate-y-1/2 z-[301] max-w-4xl mx-auto"
          >
            <div className="glass-card-deep rounded-2xl overflow-hidden">
              {/* Header */}
              <div className="p-6 border-b border-primary/15 flex items-start justify-between">
                <div>
                  {triggeredBy === 'quota' && (
                    <div className="text-[10px] font-mono text-destructive uppercase tracking-widest mb-1 flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-destructive" />
                      Daily limit reached
                    </div>
                  )}
                  <h2 className="text-xl font-black text-primary uppercase tracking-widest neon-text-subtle">
                    Unlock Full Access
                  </h2>
                  <p className="text-xs text-muted-foreground mt-1 font-mono">
                    Upgrade your intelligence layer. No limits. Full system access.
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg text-muted-foreground/50 hover:text-primary hover:bg-primary/10 transition-colors ml-4 flex-shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Plans */}
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {PLANS.map((plan) => {
                    const Icon = plan.icon;
                    return (
                      <div
                        key={plan.id}
                        className={`relative rounded-xl border p-5 flex flex-col gap-4 ${plan.borderColor} ${plan.bgColor} ${plan.highlight ? 'ring-1 ring-primary/20' : ''}`}
                      >
                        {plan.badge && (
                          <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-primary text-background text-[9px] font-bold uppercase tracking-widest whitespace-nowrap">
                            {plan.badge}
                          </div>
                        )}

                        {/* Plan header */}
                        <div className="flex items-start justify-between">
                          <div>
                            <div className={`flex items-center gap-2 mb-1 ${plan.color}`}>
                              <Icon className="w-4 h-4" />
                              <span className="text-xs font-bold uppercase tracking-widest">{plan.name}</span>
                            </div>
                            <div className="flex items-baseline gap-0.5">
                              <span className="text-2xl font-black text-foreground">{plan.price}</span>
                              {plan.period && <span className="text-xs text-muted-foreground font-mono">{plan.period}</span>}
                            </div>
                          </div>
                        </div>

                        {/* Features */}
                        <ul className="space-y-1.5 flex-1">
                          {plan.features.map((f) => (
                            <li key={f} className="flex items-start gap-2 text-[11px] text-foreground/80">
                              <Check className={`w-3 h-3 mt-0.5 flex-shrink-0 ${plan.color}`} />
                              {f}
                            </li>
                          ))}
                          {plan.locked && plan.locked.map((f) => (
                            <li key={f} className="flex items-start gap-2 text-[11px] text-muted-foreground/40 line-through">
                              <X className="w-3 h-3 mt-0.5 flex-shrink-0 text-muted-foreground/30" />
                              {f}
                            </li>
                          ))}
                        </ul>

                        {/* CTA */}
                        <button
                          disabled={plan.disabled}
                          onClick={() => {
                            if (!plan.disabled) {
                              window.open('https://stripe.com', '_blank');
                            }
                          }}
                          className={`w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${plan.ctaClass}`}
                        >
                          {plan.cta}
                        </button>
                      </div>
                    );
                  })}
                </div>

                <p className="text-center text-[10px] text-muted-foreground/40 font-mono mt-4 uppercase tracking-wider">
                  Secure payment via Stripe · Cancel anytime · No contracts
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
