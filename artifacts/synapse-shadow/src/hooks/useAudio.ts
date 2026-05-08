import { useRef, useCallback } from 'react';

export function useAudio() {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const ambientRef = useRef<{ gain: GainNode; osc: OscillatorNode; lfo: OscillatorNode } | null>(null);

  const getCtx = () => {
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioCtxRef.current;
  };

  const playClick = useCallback(() => {
    try {
      const ctx = getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(900, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(450, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.1);
    } catch (e) {}
  }, []);

  const playTyping = useCallback(() => {
    try {
      const ctx = getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(1200 + Math.random() * 400, ctx.currentTime);
      gain.gain.setValueAtTime(0.025, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.04);
    } catch (e) {}
  }, []);

  const playSuccess = useCallback(() => {
    try {
      const ctx = getCtx();
      [330, 440, 550, 660].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08);
        gain.gain.setValueAtTime(0.07, ctx.currentTime + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.25);
        osc.start(ctx.currentTime + i * 0.08);
        osc.stop(ctx.currentTime + i * 0.08 + 0.25);
      });
    } catch (e) {}
  }, []);

  const playBoot = useCallback(() => {
    try {
      const ctx = getCtx();
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0, ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.2);
      masterGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
      masterGain.connect(ctx.destination);

      [80, 160, 320, 640].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.connect(masterGain);
        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.2);
        osc.frequency.exponentialRampToValueAtTime(freq * 3, ctx.currentTime + i * 0.2 + 0.3);
        osc.start(ctx.currentTime + i * 0.2);
        osc.stop(ctx.currentTime + i * 0.2 + 0.5);
      });
    } catch (e) {}
  }, []);

  const playAmbientStart = useCallback(() => {
    try {
      const ctx = getCtx();
      if (ambientRef.current) return;

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0, ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 2);
      masterGain.connect(ctx.destination);

      const drone = ctx.createOscillator();
      drone.type = 'sine';
      drone.frequency.setValueAtTime(55, ctx.currentTime);
      drone.connect(masterGain);
      drone.start();

      const drone2 = ctx.createOscillator();
      drone2.type = 'sine';
      drone2.frequency.setValueAtTime(82.5, ctx.currentTime);
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.5, ctx.currentTime);
      drone2.connect(g2);
      g2.connect(masterGain);
      drone2.start();

      const lfo = ctx.createOscillator();
      lfo.frequency.setValueAtTime(0.08, ctx.currentTime);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(8, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(drone.frequency);
      lfo.start();

      ambientRef.current = { gain: masterGain, osc: drone, lfo };
    } catch (e) {}
  }, []);

  const playAmbientStop = useCallback(() => {
    try {
      if (!ambientRef.current) return;
      const { gain } = ambientRef.current;
      const ctx = gain.context;
      gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.5);
      setTimeout(() => {
        try {
          ambientRef.current?.osc.stop();
          ambientRef.current?.lfo.stop();
        } catch (e) {}
        ambientRef.current = null;
      }, 1600);
    } catch (e) {}
  }, []);

  return { playClick, playTyping, playSuccess, playBoot, playAmbientStart, playAmbientStop };
}
