import { createSeededRandom, prepareCanvas } from '@/lib/canvas';

const random = createSeededRandom(0x9e3779b9);
const stars = Array.from({ length: 210 }, () => {
  const depth = 0.28 + random() * 0.9;
  const brightness = random();
  return {
    x: random(),
    y: random(),
    radius: 0.45 + random() * random() * 1.45,
    alpha: 0.18 + brightness * brightness * 0.62,
    depth,
  };
});

function wrap(position: number, size: number) {
  return ((position % size) + size) % size;
}

export function paintStarfield(canvas: HTMLCanvasElement, parallaxX: number, parallaxY: number, color?: string) {
  const { width, height } = canvas.getBoundingClientRect();
  const context = prepareCanvas(canvas, width, height);
  if (!context) {
    return;
  }

  context.fillStyle = color ?? getComputedStyle(canvas).color;
  for (const star of stars) {
    context.globalAlpha = star.alpha;
    context.beginPath();
    context.arc(
      wrap(star.x * width + parallaxX * star.depth, width),
      wrap(star.y * height + parallaxY * star.depth, height),
      star.radius,
      0,
      Math.PI * 2,
    );
    context.fill();
  }
  context.restore();
}
