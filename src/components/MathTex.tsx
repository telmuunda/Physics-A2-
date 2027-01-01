import React, { useEffect, useMemo, useRef, useState } from 'react';
import katex from 'katex';

interface MathTexProps {
  math: string;
  block?: boolean;
  className?: string;
}

export const MathTex: React.FC<MathTexProps> = ({ math, block = false, className = '' }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math, {
        displayMode: block,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return math;
    }
  }, [math, block]);

  // A long equation scrolls sideways on a phone, so the keyboard must be able to reach it
  const ref = useRef<HTMLSpanElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!block || !el) return;
    const observer = new ResizeObserver(() => setScrolls(el.scrollWidth > el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, [block, html]);

  return (
    <span
      ref={ref}
      tabIndex={scrolls ? 0 : undefined}
      className={`${block ? 'block overflow-x-auto overflow-y-hidden' : ''} select-text ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
