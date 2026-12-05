import { paintStarfield } from '@/lib/starfield';
import type { createWordmarkParallax } from './wordmark-parallax';

type Tilt = { beta: number; gamma: number };
type OrientationWithPermission = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied' | 'prompt'>;
};

const clampOffset = (value: number) => {
  return Math.min(Math.max(value, -0.5), 0.5);
};

function getOrientationOffset(tilt: Tilt, baseline: Tilt, screenAngle: number) {
  const beta = tilt.beta - baseline.beta;
  const gamma = tilt.gamma - baseline.gamma;

  switch (((screenAngle % 360) + 360) % 360) {
    case 90:
      return { x: beta, y: -gamma };
    case 180:
      return { x: -gamma, y: -beta };
    case 270:
      return { x: -beta, y: gamma };
    default:
      return { x: gamma, y: beta };
  }
}

export function mountStarfield(
  canvas: HTMLCanvasElement,
  plane: HTMLElement | null | undefined,
  reducedMotion: MediaQueryList,
) {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const coarsePointer = window.matchMedia('(pointer: coarse)');
  const orientation = window.DeviceOrientationEvent as OrientationWithPermission | undefined;
  const events = new AbortController();
  const options = { passive: true, signal: events.signal };
  let wordmark: ReturnType<typeof createWordmarkParallax> | undefined;
  let orientationBaseline: Tilt | undefined;
  let orientationGranted = Boolean(orientation && !orientation.requestPermission);
  let orientationRequested = false;
  let parallaxX = 0;
  let parallaxY = 0;

  if (plane) {
    void import('./wordmark-parallax').then(
      ({ createWordmarkParallax }) => {
        if (events.signal.aborted) {
          return;
        }
        wordmark = createWordmarkParallax(plane);
        if (!reducedMotion.matches) {
          wordmark.move(parallaxX / -28, parallaxY / -18);
        }
      },
      () => {
        // The starfield still works if the separate wordmark motion chunk fails to load.
      },
    );
  }

  function draw() {
    paintStarfield(canvas, parallaxX, parallaxY, '#fff');
  }

  function updateParallax(x: number, y: number) {
    const normalizedX = clampOffset(x);
    const normalizedY = clampOffset(y);
    if (!reducedMotion.matches) {
      wordmark?.move(normalizedX, normalizedY);
    }
    parallaxX = normalizedX * -28;
    parallaxY = normalizedY * -18;
    draw();
  }

  function onPointerMove(event: PointerEvent) {
    if (
      !reducedMotion.matches &&
      finePointer.matches &&
      (event.pointerType === 'mouse' || event.pointerType === 'pen')
    ) {
      updateParallax(event.clientX / window.innerWidth - 0.5, event.clientY / window.innerHeight - 0.5);
    }
  }

  function onOrientation(event: DeviceOrientationEvent) {
    if (
      reducedMotion.matches ||
      !coarsePointer.matches ||
      !orientationGranted ||
      event.beta === null ||
      event.gamma === null
    ) {
      return;
    }

    const tilt = { beta: event.beta, gamma: event.gamma };
    orientationBaseline ??= tilt;
    const legacyAngle = (window as Window & { orientation?: number }).orientation;
    const angle = screen.orientation?.angle ?? legacyAngle ?? 0;
    const offset = getOrientationOffset(tilt, orientationBaseline, angle);
    updateParallax(offset.x / 32, offset.y / 32);
  }

  async function requestOrientation() {
    if (!orientation?.requestPermission || orientationRequested || reducedMotion.matches || !coarsePointer.matches) {
      return;
    }
    orientationRequested = true;
    try {
      orientationGranted = (await orientation.requestPermission()) === 'granted' && !events.signal.aborted;
    } catch {
      orientationGranted = false;
    }
  }

  function resetOrientationBaseline() {
    orientationBaseline = undefined;
  }

  function resetMotion() {
    resetOrientationBaseline();
    if (reducedMotion.matches) {
      wordmark?.reset();
    }
    updateParallax(0, 0);
  }

  window.addEventListener('pointermove', onPointerMove, options);
  window.addEventListener(
    'pointerleave',
    () => {
      return updateParallax(0, 0);
    },
    options,
  );
  if (orientation) {
    window.addEventListener('deviceorientation', onOrientation, options);
    window.addEventListener('orientationchange', resetOrientationBaseline, options);
    screen.orientation?.addEventListener('change', resetOrientationBaseline, options);
    if (orientation.requestPermission) {
      window.addEventListener('pointerdown', requestOrientation, options);
      window.addEventListener('touchend', requestOrientation, options);
    }
  }

  const observer = new ResizeObserver(draw);
  observer.observe(canvas);
  window.addEventListener('resize', draw, options);
  window.addEventListener('load', draw, options);
  reducedMotion.addEventListener('change', resetMotion, options);
  draw();

  return () => {
    events.abort();
    observer.disconnect();
    wordmark?.dispose();
  };
}
