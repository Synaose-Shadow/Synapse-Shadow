import { useState, useEffect } from 'react';

export interface QuotaState {
  date: string;
  count: number;
  isPremium: boolean;
}

const FREE_LIMIT = 10;
const STORAGE_KEY = 'synapse-quota';

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function loadQuota(): QuotaState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: QuotaState = JSON.parse(raw);
      if (parsed.date !== todayStr()) {
        return { date: todayStr(), count: 0, isPremium: parsed.isPremium ?? false };
      }
      return parsed;
    }
  } catch {}
  return { date: todayStr(), count: 0, isPremium: false };
}

export function useUsageQuota() {
  const [quota, setQuota] = useState<QuotaState>(loadQuota);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(quota)); } catch {}
  }, [quota]);

  const canGenerate = quota.isPremium || quota.count < FREE_LIMIT;
  const remaining = quota.isPremium ? Infinity : Math.max(0, FREE_LIMIT - quota.count);
  const usedToday = quota.count;

  const consume = () => {
    if (!quota.isPremium) {
      setQuota(q => ({ ...q, count: q.count + 1 }));
    }
  };

  // Dev / easter egg: type "pro unlock" in CommandConsole
  const activatePremium = () => {
    setQuota(q => ({ ...q, isPremium: true }));
  };

  const deactivatePremium = () => {
    setQuota(q => ({ ...q, isPremium: false }));
  };

  return {
    canGenerate,
    remaining,
    isPremium: quota.isPremium,
    usedToday,
    limit: FREE_LIMIT,
    consume,
    activatePremium,
    deactivatePremium,
  };
}
