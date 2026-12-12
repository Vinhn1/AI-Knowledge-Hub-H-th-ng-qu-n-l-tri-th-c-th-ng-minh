import type { ReactNode } from 'react';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
}

export function ScrollReveal({ children, className = '' }: ScrollRevealProps) {
  const reducedMotion = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>({
    once: true,
    threshold: 0.12,
    rootMargin: '0px 0px -24px 0px',
  });

  const visible = inView;

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: reducedMotion || visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 14px, 0)',
        transitionProperty: reducedMotion ? 'opacity' : 'opacity, transform',
        transitionDuration: reducedMotion ? '150ms' : '480ms',
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {children}
    </div>
  );
}
