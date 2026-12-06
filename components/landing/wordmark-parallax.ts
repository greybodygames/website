import { springValue } from 'motion';

export function createWordmarkParallax(plane: HTMLElement) {
  const rotationX = springValue(0 as number, { stiffness: 90, damping: 18, mass: 0.9 });
  const rotationY = springValue(0 as number, { stiffness: 90, damping: 18, mass: 0.9 });
  const translateX = springValue(0 as number, { stiffness: 100, damping: 20, mass: 0.8 });
  const translateY = springValue(0 as number, { stiffness: 100, damping: 20, mass: 0.8 });
  const translateZ = springValue(0 as number, { stiffness: 85, damping: 19, mass: 0.9 });
  const values = [rotationX, rotationY, translateX, translateY, translateZ];
  const compactWidth = getComputedStyle(document.documentElement).getPropertyValue('--site-desktop-width').trim();
  const compactViewport = window.matchMedia(`(width < ${compactWidth})`);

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
