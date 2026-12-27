"use client";

import { useRef } from 'react';
import { useInView } from 'framer-motion';

const stages = [
  {
    form: 'charmander',
    title: 'Designer',
    period: '2023 to 2024',
    text: "Design lead for the campus E-Cell, then 10+ product screens at Cook N Klean. I wanted to ship what I was drawing.",
  },
  {
    form: 'charmeleon',
    title: 'Engineering intern',
    period: '2025 to 2026',
    text: 'A year at QuickIntell. My 19 parsers took field extraction from roughly 55% to 95% on the workflows we evaluated.',
  },
  {
    form: 'charizard',
    title: 'Ready for my next team',
    period: 'Now, in my pre-final year',
    text: "Studying IT at IIIT Gwalior, with TinyML research and open-source work alongside classes. I'd like to spend Summer 2027 interning with a team that ships.",
  },
];

/** Design, engineering internship, what comes next: told as the evolution line behind the site's mascot. */
export default function Evolution() {
  const ref = useRef<HTMLOListElement>(null);
  const lit = useInView(ref, { once: true, amount: 0.35 });

  return (
    <ol ref={ref} className="evolution" data-lit={lit}>
      {stages.map((stage) => (
        <li key={stage.form} data-form={stage.form}>
          <div className="evolution-art" aria-hidden="true">
            <span style={{ maskImage: `url(/images/evolution/${stage.form}.webp)`, WebkitMaskImage: `url(/images/evolution/${stage.form}.webp)` }} />
          </div>
          <div className="evolution-copy">
            <h3>{stage.title}</h3>
            <p className="page-muted">{stage.period}</p>
            <p>{stage.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
