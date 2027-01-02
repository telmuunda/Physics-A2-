import { useEffect, useReducer, useState } from 'react';
import { currentTheme, onThemeChange } from './theme';

const LIGHT = {
  paper: '#ffffff',
  ink: '#1a1d21',
  pencil: '#50575d',
  rule: '#c8cfcc',
  shade: '#e9edeb',
  graph: '#cfe5d8',
  graphMajor: '#9cc9b0',
  /** A surface with no light falling on it, such as the screen behind a double slit. Dark in both themes. */
  unlit: '#1a1d21',
  /** Velocity and the path a body traces. */
  velocity: '#1d3c9e',
  /** Weight, gravitational force, any applied pull. */
  weight: '#8a5300',
  /** Resultant, centripetal and magnetic force. */
  resultant: '#1f6b45',
  /** Electric, braking and restoring force. */
  opposing: '#b3261e',
  /** Contact forces: normal reaction, tension. */
  contact: '#6a2c8c',
  positive: '#b3261e',
  negative: '#1d3c9e',
};

const DARK: typeof LIGHT = {
  paper: '#1a1a1d',
  ink: '#eceae4',
  pencil: '#aeaca7',
  rule: '#37373d',
  shade: '#303036',
  graph: '#2a2f46',
  graphMajor: '#4a5479',
  unlit: '#000000',
  velocity: '#8fb2ff',
  weight: '#f2b661',
  resultant: '#6fd3a0',
  opposing: '#ff8f82',
  contact: '#d3a4f5',
  positive: '#ff8f82',
  negative: '#8fb2ff',
};

/**
 * Canvas colours, matching the tokens in index.css. The same quantity keeps the same colour in every simulation.
 * The values change with the theme, so read them while drawing and redraw when useTheme() changes.
 */
export const INK = { ...(currentTheme() === 'dark' ? DARK : LIGHT) };
onThemeChange(() => Object.assign(INK, currentTheme() === 'dark' ? DARK : LIGHT));

export interface CanvasView {
  ctx: CanvasRenderingContext2D;
  /** Font string for a label. It never renders below 11 CSS px, however far the canvas is scaled down. */
  font: (px: number, weight?: number) => string;
  /** Logical units per CSS pixel: 1 at full size, above 1 on small screens. */
  k: number;
}

/**
 * Sizes the backing store for the screen's pixel density and returns a context
 * that draws in logical units, so callers keep using `width` x `height`.
 */
export function prepareCanvas(
  canvas: HTMLCanvasElement | null,
  width: number,
  height: number
): CanvasView | null {
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return null;

  const cssWidth = canvas.clientWidth || width;
  const scale = Math.min(3, Math.max(1, (cssWidth / width) * (window.devicePixelRatio || 1)));
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  const k = Math.max(1, width / cssWidth);
  return {
    ctx,
    k,
    font: (px, weight = 400) =>
      `${weight} ${Math.max(px, 11 * k)}px "Atkinson Hyperlegible Next Variable", system-ui, sans-serif`,
  };
}

/** Fills the canvas with graph paper: a fine square every 10 units, a heavier line every 50. */
export function drawGraphPaper(ctx: CanvasRenderingContext2D, width: number, height: number, step = 10) {
  ctx.fillStyle = INK.paper;
  ctx.fillRect(0, 0, width, height);
  ctx.lineWidth = 0.5;
  for (const major of [false, true]) {
    ctx.strokeStyle = major ? INK.graphMajor : INK.graph;
    ctx.beginPath();
    for (let i = 0; i * step <= width; i++) {
      if ((i % 5 === 0) !== major) continue;
      ctx.moveTo(i * step, 0);
      ctx.lineTo(i * step, height);
    }
    for (let i = 0; i * step <= height; i++) {
      if ((i % 5 === 0) !== major) continue;
      ctx.moveTo(0, i * step);
      ctx.lineTo(width, i * step);
    }
    ctx.stroke();
  }
}

/** Text on a paper-coloured backing, so it stays readable over the grid. */
export function drawLabel(
  view: CanvasView,
  text: string,
  x: number,
  y: number,
  options: { color?: string; size?: number; weight?: number; align?: CanvasTextAlign } = {}
) {
  const { ctx } = view;
  const { color = INK.ink, size = 13, weight = 500, align = 'left' } = options;
  ctx.save();
  ctx.font = view.font(size, weight);
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  const px = Math.max(size, 11 * view.k);
  const width = ctx.measureText(text).width;
  const left = align === 'center' ? x - width / 2 : align === 'right' ? x - width : x;
  const alpha = ctx.globalAlpha;
  ctx.globalAlpha = alpha * 0.88;
  ctx.fillStyle = INK.paper;
  ctx.fillRect(left - 3, y - px * 0.65, width + 6, px * 1.3);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** A plain force or velocity arrow, as drawn on an exam diagram. */
export function drawVector(
  view: CanvasView,
  from: { x: number; y: number },
  to: { x: number; y: number },
  options: {
    color: string;
    label?: string;
    labelOffset?: { x: number; y: number };
    labelAlign?: CanvasTextAlign;
    width?: number;
    dashed?: boolean;
  }
) {
  const { ctx, k } = view;
  const { color, label, labelOffset = { x: 10, y: 0 }, labelAlign, dashed = false } = options;
  const width = (options.width ?? 2.5) * Math.min(k, 1.6);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  if (length < 2) return;

  const angle = Math.atan2(dy, dx);
  const head = Math.min(width * 4.5, length * 0.5);
  const neck = { x: to.x - head * 0.8 * Math.cos(angle), y: to.y - head * 0.8 * Math.sin(angle) };

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dashed ? [6, 5] : []);
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(neck.x, neck.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(to.x - head * Math.cos(angle - 0.38), to.y - head * Math.sin(angle - 0.38));
  ctx.lineTo(to.x - head * Math.cos(angle + 0.38), to.y - head * Math.sin(angle + 0.38));
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  if (label) {
    drawLabel(view, label, to.x + labelOffset.x, to.y + labelOffset.y, {
      color,
      weight: 600,
      align: labelAlign ?? (labelOffset.x < 0 ? 'right' : 'left'),
    });
  }
}

/** Axis titles follow the exam convention: quantity in italics, unit upright. */
export function drawAxisTitle(view: CanvasView, parts: [text: string, italic?: boolean][], x: number, y: number) {
  const { ctx } = view;
  const size = Math.max(17, 13 * view.k);
  const font = (italic?: boolean) => `${italic ? 'italic ' : ''}${size}px "STIX Two Text Variable", Georgia, serif`;
  const widths = parts.map(([text, italic]) => {
    ctx.font = font(italic);
    return ctx.measureText(text).width;
  });
  let at = x - widths.reduce((sum, w) => sum + w, 0) / 2;
  ctx.fillStyle = INK.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  parts.forEach(([text, italic], i) => {
    ctx.font = font(italic);
    ctx.fillText(text, at, y);
    at += widths[i];
  });
}

/** Becomes true once web fonts have loaded. Use it as an effect dependency for canvases drawn only once. */
export function useFontsReady(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    const face = '"Atkinson Hyperlegible Next Variable"';
    Promise.all([document.fonts.load(`400 14px ${face}`), document.fonts.load(`600 14px ${face}`)])
      .catch(() => undefined)
      .then(() => live && setReady(true));
    return () => {
      live = false;
    };
  }, []);
  return ready;
}

/** The same for the serif face that drawAxisTitle uses. */
export function useSerifReady(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    const face = '17px "STIX Two Text Variable"';
    Promise.all([document.fonts.load(face), document.fonts.load(`italic ${face}`)])
      .catch(() => undefined)
      .then(() => live && setReady(true));
    return () => {
      live = false;
    };
  }, []);
  return ready;
}

/** Changes when the window is resized. Use it as an effect dependency so a paused canvas redraws at the new size. */
export function useResizeCount(): number {
  const [count, bump] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    window.addEventListener('resize', bump);
    return () => window.removeEventListener('resize', bump);
  }, []);
  return count;
}

/** Simulations start running, except for people who asked their system for less motion. */
export const startsPlaying = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
