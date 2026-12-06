import { createSeededRandom, prepareCanvas, toRadians } from '@/lib/canvas';

type Point = { x: number; y: number };
type Circle = Point & { radius: number };

function elementCircle(element: Element, container: DOMRect): Circle {
  const rect = element.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2 - container.left,
    y: rect.top + rect.height / 2 - container.top,
    radius: Math.min(rect.width, rect.height) / 2,
  };
}

function pointOnCircleEdge(from: Circle, to: Point): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.hypot(dx, dy);
  return distance ? { x: from.x + (dx / distance) * from.radius, y: from.y + (dy / distance) * from.radius } : from;
}

function createConnectorMotion() {
  const random = createSeededRandom(0x6a09e667);

  function randomPosition(): Point {
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random()) * 0.96;
    return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
  }

  return function createConnector(initialAngle: number) {
    const angle = toRadians(initialAngle);
    let current = { x: Math.cos(angle) * 0.92, y: Math.sin(angle) * 0.92 };
    let from = current;
    let target = randomPosition();
    let moveStartedAt = 0;
    let moveDuration = 700;
    let nextMoveAt = 1000 + random() * 1000;

    return function position(timestamp: number, animate: boolean) {
      if (animate) {
        if (timestamp >= nextMoveAt) {
          from = current;
          target = randomPosition();
          moveStartedAt = timestamp;
          moveDuration = 420 + random() * 360;
          nextMoveAt = timestamp + moveDuration + 1000 + random() * 1000;
        }

        const progress = Math.min((timestamp - moveStartedAt) / moveDuration, 1);
        const easedProgress = 1 - (1 - progress) ** 3;
        current = { x: from.x + (target.x - from.x) * easedProgress, y: from.y + (target.y - from.y) * easedProgress };
      }
      return current;
    };
  };
}

export function mountTechnicalConnectors(
  poster: HTMLElement,
  canvas: HTMLCanvasElement,
  variant: 'greybodygames' | 'andromeda',
  reducedMotion: MediaQueryList,
) {
  const origin = poster.querySelector<HTMLElement>(
    variant === 'greybodygames' ? '[data-logo-anchor]' : '[data-identity-anchor]',
  );
  if (!origin) {
    return;
  }

  const radiusScale = variant === 'greybodygames' ? 58.208328 / (135.46666 / 2) : 0.44;
  const identity = origin.closest<HTMLElement>('[data-landing-identity]');
  const plane = identity?.querySelector<HTMLElement>('[data-wordmark-plane]');
  const wordmarkO = plane?.querySelector<HTMLElement>('[data-wordmark-o]');
  const events = new AbortController();
  const createConnector = createConnectorMotion();
  const position = {
    about: createConnector(30),
    copyright: createConnector(180),
    work: createConnector(-30),
  };
  const connectors = [
    { name: 'work', anchor: poster.querySelector('[data-connector-anchor="work"]') },
    { name: 'about', anchor: poster.querySelector('[data-connector-anchor="about"]') },
    { name: 'copyright', anchor: poster.querySelector('[data-copyright-anchor]') },
  ] as const;
  const endpointRadius = 4.5;
  let strokeColor = getComputedStyle(canvas).color;
  let frame = 0;

  const draw = (timestamp = performance.now()) => {
    const bounds = canvas.getBoundingClientRect();
    const context = prepareCanvas(canvas, bounds.width, bounds.height);
    if (!context) {
      return;
    }

    const circle = elementCircle(origin, bounds);
    circle.radius *= radiusScale;
    context.lineWidth = 1;
    context.strokeStyle = strokeColor;

    const animate = !reducedMotion.matches;
    const offsets = {
      about: position.about(timestamp, animate),
      copyright: position.copyright(timestamp, animate),
      work: position.work(timestamp, animate),
    };
    for (const { anchor, name } of connectors) {
      if (!anchor) {
        continue;
      }

      const offset = offsets[name];
      const center = { x: circle.x + offset.x * circle.radius, y: circle.y + offset.y * circle.radius };
      const anchorEdge = pointOnCircleEdge(elementCircle(anchor, bounds), center);
      const connectorEnd = pointOnCircleEdge({ ...center, radius: endpointRadius }, anchorEdge);
      context.beginPath();
      context.moveTo(anchorEdge.x, anchorEdge.y);
      context.lineTo(connectorEnd.x, connectorEnd.y);
      context.stroke();
      context.beginPath();
      context.arc(center.x, center.y, endpointRadius, 0, Math.PI * 2);
      context.stroke();
    }
    context.restore();
  };

  function drawAligned() {
    strokeColor = getComputedStyle(canvas).color;
    if (identity && plane && wordmarkO) {
      const transform = plane.style.transform;
      plane.style.transform = 'translate3d(0, 0, 0)';
      const identityRect = identity.getBoundingClientRect();
      const planeRect = plane.getBoundingClientRect();
      const letterRect = wordmarkO.getBoundingClientRect();
      const pivotX = letterRect.left + letterRect.width / 2;
      const pivotY = letterRect.top + letterRect.height / 2;

      identity.style.setProperty('--greybodygames-logo-left', pivotX - identityRect.left + 'px');
      identity.style.setProperty('--greybodygames-logo-top', pivotY - identityRect.top + 'px');
      plane.style.setProperty('--greybodygames-wordmark-pivot-x', pivotX - planeRect.left + 'px');
      plane.style.setProperty('--greybodygames-wordmark-pivot-y', pivotY - planeRect.top + 'px');
      plane.style.transform = transform;
    }

    draw();
  }

  function tick(timestamp: number) {
    draw(timestamp);
    frame = window.requestAnimationFrame(tick);
  }

  function start() {
    window.cancelAnimationFrame(frame);
    draw();
    if (!reducedMotion.matches) {
      frame = window.requestAnimationFrame(tick);
    }
  }

  const observer = new ResizeObserver(() => {
    return draw();
  });
  observer.observe(canvas);
  window.addEventListener('resize', drawAligned, { signal: events.signal });
  window.addEventListener('load', drawAligned, { signal: events.signal });
  reducedMotion.addEventListener('change', start, { signal: events.signal });
  void document.fonts.ready.then(() => {
    if (!events.signal.aborted) {
      drawAligned();
    }
  });
  drawAligned();
  start();

  return () => {
    events.abort();
    observer.disconnect();
    window.cancelAnimationFrame(frame);
    identity?.style.removeProperty('--greybodygames-logo-left');
    identity?.style.removeProperty('--greybodygames-logo-top');
    plane?.style.removeProperty('--greybodygames-wordmark-pivot-x');
    plane?.style.removeProperty('--greybodygames-wordmark-pivot-y');
  };
}
