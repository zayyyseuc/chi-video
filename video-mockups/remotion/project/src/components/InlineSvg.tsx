import { CSSProperties, useLayoutEffect, useRef } from 'react';
import { useCurrentFrame } from 'remotion';
import { useSvgText } from '../lib';

// Renders an SVG file inline and lets the caller pose its data-layer groups every frame.
export const InlineSvg: React.FC<{ path: string; style?: CSSProperties; apply?: (svg: SVGSVGElement, frame: number) => void }> = ({ path, style, apply }) => {
  const text = useSvgText(path);
  const ref = useRef<HTMLDivElement>(null);
  const frame = useCurrentFrame();
  useLayoutEffect(() => {
    const svg = ref.current?.querySelector('svg');
    if (!svg) return;
    svg.setAttribute('width', '100%'); svg.setAttribute('height', '100%');
    svg.style.overflow = 'visible';
    apply?.(svg, frame);
  });
  return <div ref={ref} style={style} dangerouslySetInnerHTML={text ? { __html: text } : undefined} />;
};
