// ===========================================
// GSAP TEXT REVEAL ANIMATION COMPONENT
// ===========================================

'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface TextRevealProps {
  text: string;
  className?: string;
  delay?: number;
  duration?: number;
  tag?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span';
}

export function TextReveal({
  text,
  className = '',
  delay = 0,
  duration = 0.8,
  tag: Tag = 'h2',
}: TextRevealProps) {
  const containerRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const textElement = textRef.current;
    if (!container || !textElement) return;

    gsap.set(textElement, { y: '100%' });

    const animation = gsap.to(textElement, {
      y: '0%',
      duration,
      delay,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: container,
        start: 'top 85%',
        toggleActions: 'play none none reverse',
      },
    });

    return () => {
      animation.kill();
    };
  }, [delay, duration]);

  return (
    <Tag
      ref={containerRef as React.RefObject<HTMLHeadingElement & HTMLParagraphElement>}
      className={`overflow-hidden ${className}`}
    >
      <span ref={textRef} className="block">
        {text}
      </span>
    </Tag>
  );
}
