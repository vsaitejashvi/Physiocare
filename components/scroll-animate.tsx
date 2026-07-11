'use client';

import React, { useEffect, useRef, useState } from 'react';

interface ScrollAnimateProps {
  children: React.ReactNode;
  animateClass?: string;
  className?: string;
  delayClass?: string;
}

export default function ScrollAnimate({
  children,
  animateClass = "animate-in fade-in slide-in-from-right-12 duration-700",
  className = "",
  delayClass = "",
}: ScrollAnimateProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      {
        threshold: 0.05,
        rootMargin: '0px 0px -20px 0px'
      }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`${className} ${
        isVisible 
          ? `${animateClass} ${delayClass} fill-mode-both` 
          : 'opacity-0'
      }`}
    >
      {children}
    </div>
  );
}
