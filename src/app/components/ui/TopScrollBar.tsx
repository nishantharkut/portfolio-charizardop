'use client';

import { useEffect, useRef } from 'react';

/** Reading progress, drawn as an ember burning along the top edge of the page. */
export default function TopScrollBar() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;

    // Written straight to the element: React state here would re-render on every scroll event
    const update = () => {
      frame = 0;
      const bar = barRef.current;
      if (!bar) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / max));
      bar.style.setProperty('--progress', progress.toFixed(4));
      bar.dataset.lit = progress > 0.002 ? 'true' : 'false';
      bar.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return (
    <div
      ref={barRef}
      className="top-scroll-bar"
      role="progressbar"
      aria-valuenow={0}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Page scroll progress"
    >
      <div className="top-scroll-bar-fill" />
      <div className="top-scroll-bar-track">
        <span className="top-scroll-bar-ember" />
      </div>
    </div>
  );
}
