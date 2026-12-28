import {useEffect, useRef, type ReactNode} from 'react';

interface TiltBentoCardProps {
  children: ReactNode;
  id?: string;
  highlighted?: boolean;
  className?: string;
  maxTilt?: number;
}

export function TiltBentoCard({
  children,
  id,
  highlighted = false,
  className = '',
  maxTilt = 5,
}: TiltBentoCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const stateRef = useRef({
    targetRX: 0,
    targetRY: 0,
    currentRX: 0,
    currentRY: 0,
    hovering: false,
    rafId: 0,
  });

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHoverFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reducedMotion || !canHoverFine) return;

    const tick = () => {
      const s = stateRef.current;
      s.currentRX += (s.targetRX - s.currentRX) * 0.14;
      s.currentRY += (s.targetRY - s.currentRY) * 0.14;

      const settled =
        !s.hovering && Math.abs(s.currentRX) < 0.02 && Math.abs(s.currentRY) < 0.02;

      if (settled) {
        el.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg)';
        s.rafId = 0;
        return;
      }

      el.style.transform = `perspective(1100px) rotateX(${s.currentRX.toFixed(2)}deg) rotateY(${s.currentRY.toFixed(2)}deg)`;
      s.rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!stateRef.current.rafId) {
        stateRef.current.rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;

      stateRef.current.hovering = true;
      stateRef.current.targetRY = (px - 0.5) * maxTilt * 2;
      stateRef.current.targetRX = -(py - 0.5) * maxTilt * 2;

      el.style.setProperty('--spot-x', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--spot-y', `${(py * 100).toFixed(1)}%`);
      el.style.setProperty('--spot-opacity', '1');
      startLoop();
    };

    const onPointerLeave = () => {
      stateRef.current.hovering = false;
      stateRef.current.targetRX = 0;
      stateRef.current.targetRY = 0;
      el.style.setProperty('--spot-opacity', '0');
      startLoop();
    };

    el.addEventListener('pointermove', onPointerMove, {passive: true});
    el.addEventListener('pointerleave', onPointerLeave, {passive: true});

    return () => {
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onPointerLeave);
      if (stateRef.current.rafId) {
        window.cancelAnimationFrame(stateRef.current.rafId);
      }
    };
  }, [maxTilt]);

  return (
    <article
      ref={cardRef}
      id={id}
      className={`tilt-card flex flex-col justify-between rounded-[24px] p-7 lg:p-8 ${
        highlighted ? 'border-[color:var(--accent-border)]' : ''
      } ${className}`}
      style={
        highlighted
          ? {
              borderColor: 'var(--accent-border)',
              boxShadow: '0 22px 60px -28px rgba(var(--accent-rgb), 0.25)',
            }
          : undefined
      }
    >
      {children}
    </article>
  );
}
