// ===========================================
// GSAP STAGGER ANIMATION COMPONENT
// ===========================================

'use client';

import { useEffect, useRef, ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface StaggerProps {
  children: ReactNode;
  staggerDelay?: number;
  duration?: number;
  className?: string;
}

export function Stagger({
  children,
  staggerDelay = 0.1,
  duration = 0.6,
  className = '',
}: StaggerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const items = container.children;

    gsap.set(items, { opacity: 0, y: 30 });

    const animation = gsap.to(items, {
      opacity: 1,
      y: 0,
      duration,
      stagger: staggerDelay,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: container,
        start: 'top 85%',
        toggleActions: 'play none none reverse',
      },
    });

    return () => {
      animation.kill();
    };
  }, [staggerDelay, duration]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
