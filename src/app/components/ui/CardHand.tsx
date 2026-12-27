"use client";

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useInView } from 'framer-motion';
import LogoTile from './LogoTile';
import SelectionField from './SelectionField';

export interface CollectorCard {
  title: string;
  result: string;
  detail: string;
  logo?: string | null;
  metal: 'gold' | 'silver' | 'bronze' | 'ember';
  ground: string;
  /** Dotted artwork. A card without it shows the selection rate instead. */
  art?: string;
  projectId?: number;
}

/** A hand of foil cards. Fanned out on wide screens, swiped through on small ones. */
export default function CardHand({ cards }: { cards: CollectorCard[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const dealt = useInView(ref, { once: true, amount: 0.35 });

  // On small screens, start on the middle card so both neighbours peek in
  useEffect(() => {
    const hand = ref.current;
    if (hand) hand.scrollLeft = (hand.scrollWidth - hand.clientWidth) / 2;
  }, []);

  return (
    <ul ref={ref} className="hand" data-dealt={dealt}>
      {cards.map((card) => {
        const face = (
          <>
            <span className="card-face" style={{ backgroundColor: card.ground }}>
              {card.art ? (
                <Image src={card.art} alt="" fill sizes="300px" className="card-art" />
              ) : (
                <SelectionField />
              )}
              <span className="card-foil" />
              <span className="card-copy">
                <h3>{card.title}</h3>
                <strong>{card.result}</strong>
                <span>{card.detail}</span>
              </span>
              <LogoTile logo={card.logo} label={card.title} />
              <span className="card-glare" />
            </span>
          </>
        );
        const shared = { className: 'foil-card', 'data-metal': card.metal };

        return (
          <li key={card.title} data-tilt data-competition={card.projectId ? true : undefined}>
            {card.projectId ? (
              <Link href={`/projects?project=${card.projectId}`} {...shared}>
                {face}
              </Link>
            ) : (
              <article data-section="selection" {...shared}>
                {face}
              </article>
            )}
          </li>
        );
      })}
    </ul>
  );
}
