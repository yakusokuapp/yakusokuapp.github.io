import {useEffect, useRef, useState, type ReactNode} from 'react';

interface ScrollReveal3DProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function ScrollReveal3D({children, delay = 0, className = ''}: ScrollReveal3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      {threshold: 0.12, rootMargin: '0px 0px -40px 0px'},
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{transitionDelay: `${delay}ms`}}
      className={`scroll-reveal-3d ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
