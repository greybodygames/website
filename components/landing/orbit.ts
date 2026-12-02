import { prepareCanvas, toRadians } from '@/components/landing/canvas';

const rings = [
  { inset: 0, alpha: 0.16, width: 1 },
  { inset: 8, alpha: 0.2, width: 1, dash: [7, 8] },
  { inset: 15, alpha: 0.28, width: 0.75 },
  { inset: 22, alpha: 0.34, width: 0.85 },
  { inset: 29, alpha: 0.42, width: 1.2 },
];

const arcs = [
  { inset: 4, alpha: 0.56, width: 1.15, start: 252, length: 168, degreesPerSecond: -5.5 },
  { inset: 12, alpha: 0.62, width: 1.15, start: 292, length: 156, degreesPerSecond: -7.25 },
  { inset: 19, alpha: 0.44, width: 1, start: 34, length: 136, degreesPerSecond: -4.25 },
  { inset: 26, alpha: 0.5, width: 1, start: 118, length: 146, degreesPerSecond: -8.5, dash: [5, 6] },
];

const points = [
  { inset: 0, angle: 312, size: 7, alpha: 0.74, degreesPerSecond: 9.5 },
  { inset: 8, angle: 132, size: 7, alpha: 0.86, degreesPerSecond: 12.5 },
  { inset: 15, angle: 246, size: 8, alpha: 0.78, degreesPerSecond: 7.75 },
  { inset: 22, angle: 34, size: 6, alpha: 0.7, degreesPerSecond: 14 },
  { inset: 29, angle: 78, size: 7, alpha: 0.76, degreesPerSecond: 10.75 },
];

const radiusFromInset = (size: number, inset: number) => {
  return (size * (1 - inset / 50)) / 2;
};
const white = (alpha: number) => {
  return 'rgba(255, 255, 255, ' + alpha + ')';
};

function drawOrbit(canvas: HTMLCanvasElement, elapsedSeconds: number) {
  const rect = canvas.getBoundingClientRect();
  const size = Math.min(rect.width, rect.height);
  const context = prepareCanvas(canvas, size, size);
  if (!context) {
    return;
  }

  context.translate(size / 2, size / 2);
  context.lineCap = 'round';
  context.lineJoin = 'round';

  for (const ring of rings) {
    context.beginPath();
    context.setLineDash(ring.dash ?? []);
    context.strokeStyle = white(ring.alpha);
    context.lineWidth = ring.width;
    context.arc(0, 0, radiusFromInset(size, ring.inset), 0, Math.PI * 2);
    context.stroke();
  }

  for (const arc of arcs) {
    const start = arc.start + elapsedSeconds * arc.degreesPerSecond;
    context.beginPath();
    context.setLineDash(arc.dash ?? []);
    context.strokeStyle = white(arc.alpha);
    context.lineWidth = arc.width;
    context.arc(0, 0, radiusFromInset(size, arc.inset), toRadians(start), toRadians(start + arc.length));
    context.stroke();
  }

  context.setLineDash([]);
  for (const point of points) {
    const radius = radiusFromInset(size, point.inset);
    const angle = toRadians(point.angle + elapsedSeconds * point.degreesPerSecond - 90);
    context.beginPath();
    context.fillStyle = white(point.alpha);
    context.arc(Math.cos(angle) * radius, Math.sin(angle) * radius, point.size / 2, 0, Math.PI * 2);
    context.fill();
  }

  context.restore();
}

export function mountOrbit(canvas: HTMLCanvasElement, reducedMotion: MediaQueryList) {
  const events = new AbortController();
  let frame = 0;
  let startedAt = 0;

  const draw = (timestamp = performance.now()) => {
    return drawOrbit(canvas, reducedMotion.matches ? 0 : (timestamp - startedAt) / 1000);
  };

  function tick(timestamp: number) {
    draw(timestamp);
    frame = window.requestAnimationFrame(tick);
  }

  function start() {
    window.cancelAnimationFrame(frame);
    startedAt = performance.now();
    draw(startedAt);
    if (!reducedMotion.matches) {
      frame = window.requestAnimationFrame(tick);
    }
  }

  const resize = () => {
    return draw();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  window.addEventListener('resize', resize, { signal: events.signal });
  window.addEventListener('load', start, { signal: events.signal });
  reducedMotion.addEventListener('change', start, { signal: events.signal });
  start();

  return () => {
    events.abort();
    observer.disconnect();
    window.cancelAnimationFrame(frame);
  };
}
