import type { PointerEvent } from 'react';

/** Tells the card or pin under the cursor where the light is. The styles do the rest. */
export function followPointer(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return;
  const item = (event.target as Element).closest<HTMLElement>('[data-tilt]');
  if (!item) return;
  const box = item.getBoundingClientRect();
  item.style.setProperty('--x', String(Math.min(1, Math.max(0, (event.clientX - box.left) / box.width))));
  item.style.setProperty('--y', String(Math.min(1, Math.max(0, (event.clientY - box.top) / box.height))));
}
