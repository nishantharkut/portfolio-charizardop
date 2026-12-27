"use client";

import Image from 'next/image';
import Link from 'next/link';
import { Pin, PinMetals } from './BadgeCase';
import { getBadges } from './badges';
import { followPointer } from './followPointer';
import '../styles/Collectibles.css';
import '../styles/Home.css';

const facts = [
  { label: 'Based in', value: 'Surat, India' },
  { label: 'Studying', value: 'IT at IIIT Gwalior, an integrated dual degree' },
  { label: 'Works on', value: 'Backend systems, DevOps, testing and applied ML' },
  { label: 'Looking for', value: 'Summer 2027 internship, or full time from January 2028' },
];

// Award ids of the pins worn on the card
const worn = [6, 7, 11, 8, 4, 3, 16];

export default function TrainerCard() {
  const badges = getBadges();
  const pins = worn.flatMap((id) => badges.filter((badge) => badge.id === id));

  return (
    <article className="trainer" data-tilt onPointerMove={followPointer}>
      <PinMetals />
      <div className="foil-card" data-metal="ember">
        <div className="card-face trainer-face">
          <span className="trainer-charizard" aria-hidden="true" />
          <span className="card-foil" />
          <div className="trainer-photo">
            <Image src="/nishant-image.webp" alt="Nishant Harkut" fill sizes="(max-width: 640px) 90vw, 260px" />
          </div>
          <div className="trainer-info">
            <h3>Nishant Harkut</h3>
            <dl>
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Link href="/achievements" className="trainer-pins">
            {pins.map((badge) => (
              <Pin key={badge.id} badge={badge} />
            ))}
            <span>All achievements</span>
          </Link>
          <span className="card-glare" />
        </div>
      </div>
    </article>
  );
}
