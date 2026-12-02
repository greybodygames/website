import { springValue } from 'motion';
import { createSeededRandom, prepareCanvas } from '@/components/landing/canvas';

type Tilt = { beta: number; gamma: number };
type OrientationWithPermission = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied' | 'prompt'>;
};

function createStarfield() {
  const random = createSeededRandom(0x9e3779b9);
  return Array.from({ length: 210 }, () => {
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
}

const stars = createStarfield();
const wrap = (value: number, size: number) => {
  return ((value % size) + size) % size;
};
const clampOffset = (value: number) => {
  return Math.min(Math.max(value, -0.5), 0.5);
};

function createWordmarkParallax(plane: HTMLElement) {
  const rotationX = springValue(0 as number, { stiffness: 90, damping: 18, mass: 0.9 });
  const rotationY = springValue(0 as number, { stiffness: 90, damping: 18, mass: 0.9 });
  const translateX = springValue(0 as number, { stiffness: 100, damping: 20, mass: 0.8 });
  const translateY = springValue(0 as number, { stiffness: 100, damping: 20, mass: 0.8 });
  const translateZ = springValue(0 as number, { stiffness: 85, damping: 19, mass: 0.9 });
  const values = [rotationX, rotationY, translateX, translateY, translateZ];
  const compactViewport = window.matchMedia('(max-width: 980px)');

  function render() {
    const translation = [translateX, translateY, translateZ]
      .map((value) => {
        return value.get().toFixed(2) + 'px';
      })
      .join(', ');
    const x = rotationX.get().toFixed(2);
    const y = rotationY.get().toFixed(2);
    plane.style.transform = 'translate3d(' + translation + ') rotateX(' + x + 'deg) rotateY(' + y + 'deg)';
  }

  const unsubscribe = values.map((value) => {
    return value.on('change', render);
  });
  render();

  return {
    move(x: number, y: number) {
      const rotationScale = compactViewport.matches ? 18 : 32;
      const shiftScale = compactViewport.matches ? 10 : 24;
      rotationX.set(y * -rotationScale);
      rotationY.set(x * rotationScale * 1.18);
      translateX.set(x * shiftScale);
      translateY.set(y * shiftScale);
      translateZ.set((Math.abs(x) + Math.abs(y)) * 42);
    },
    reset() {
      values.forEach((value) => {
        return value.jump(0);
      });
    },
    dispose() {
      unsubscribe.forEach((stop) => {
        return stop();
      });
      values.forEach((value) => {
        return value.destroy();
      });
      plane.style.removeProperty('transform');
    },
  };
}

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
  const wordmark = plane && createWordmarkParallax(plane);
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const coarsePointer = window.matchMedia('(pointer: coarse)');
  const orientation = window.DeviceOrientationEvent as OrientationWithPermission | undefined;
  const events = new AbortController();
  const options = { passive: true, signal: events.signal };
  let orientationBaseline: Tilt | undefined;
  let orientationGranted = Boolean(orientation && !orientation.requestPermission);
  let orientationRequested = false;
  let parallaxX = 0;
  let parallaxY = 0;

  function draw() {
    const { width, height } = canvas.getBoundingClientRect();
    const context = prepareCanvas(canvas, width, height);
    if (!context) {
      return;
    }

    for (const star of stars) {
      const x = wrap(star.x * width + parallaxX * star.depth, width);
      const y = wrap(star.y * height + parallaxY * star.depth, height);
      context.beginPath();
      context.fillStyle = 'rgba(255, 255, 255, ' + star.alpha + ')';
      context.arc(x, y, star.radius, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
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
