"use client";

import { useRef } from 'react';
import { useInView } from 'framer-motion';

const COLUMNS = 36;
const ROWS = 30;
// 3,000 of 134,421 is 2.2%, so 24 of the 1,080 dots are lit. Positions are fixed so server and client agree.
const LIT = [42, 54, 65, 154, 203, 247, 256, 337, 384, 460, 511, 524, 536, 614, 637, 705, 715, 735, 816, 836, 893, 913, 978, 991];

/** A selection rate drawn to scale. */
export default function SelectionField() {
  const ref = useRef<SVGSVGElement>(null);
  const lit = useInView(ref, { once: true, amount: 0.4 });

  return (
    <svg
      ref={ref}
      className="selection-field"
      data-lit={lit}
      viewBox={`0 0 ${COLUMNS * 10} ${ROWS * 10}`}
      role="img"
      aria-label="1,080 dots, 24 of them lit, showing that 2.2% of applicants were selected"
    >
      <defs>
        <pattern id="selection-dot" width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="5" cy="5" r="2" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#selection-dot)" />
      {LIT.map((dot, i) => (
        <circle
          key={dot}
          className="selection-lit"
          cx={(dot % COLUMNS) * 10 + 5}
          cy={Math.floor(dot / COLUMNS) * 10 + 5}
          r="3.4"
          style={{ transitionDelay: `${i * 45}ms` }}
        />
      ))}
    </svg>
  );
}
