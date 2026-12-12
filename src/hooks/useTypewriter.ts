import { useEffect, useState } from 'react';

interface UseTypewriterOptions {
  text: string;
  speedMs?: number;
  active?: boolean;
  paused?: boolean;
  reducedMotion?: boolean;
  onComplete?: () => void;
}

export function useTypewriter({
  text,
  speedMs = 24,
  active = true,
  paused = false,
  reducedMotion = false,
  onComplete,
}: UseTypewriterOptions) {
  const [index, setIndex] = useState(() => (reducedMotion ? text.length : 0));

  useEffect(() => {
    if (reducedMotion) {
      setIndex(text.length);
      return;
    }
    setIndex(0);
  }, [text, reducedMotion]);

  useEffect(() => {
    if (!active || paused) return;
    if (reducedMotion) {
      setIndex(text.length);
      onComplete?.();
      return;
    }
    if (index >= text.length) {
      onComplete?.();
      return;
    }

    const timer = window.setTimeout(() => {
      setIndex((prev) => Math.min(text.length, prev + 1));
    }, speedMs);

    return () => window.clearTimeout(timer);
  }, [active, paused, reducedMotion, index, text.length, speedMs, onComplete]);

  return {
    displayed: reducedMotion ? text : text.slice(0, index),
    isDone: index >= text.length,
  };
}
