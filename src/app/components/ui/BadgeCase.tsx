"use client";

import Image from 'next/image';
import { brandLogos } from './LogoTile';

// Pin outlines, drawn in a 120 x 120 box
const shapes = {
  star: 'M49.0 9.6Q60.0 1.0 71.0 9.6L72.5 10.7Q83.5 19.3 96.5 24.6L98.1 25.2Q111.1 30.5 109.2 44.4L108.9 46.1Q107.0 60.0 108.9 73.9L109.2 75.6Q111.1 89.5 98.1 94.8L96.5 95.4Q83.5 100.7 72.5 109.3L71.0 110.4Q60.0 119.0 49.0 110.4L47.5 109.3Q36.5 100.7 23.5 95.4L21.9 94.8Q8.9 89.5 10.8 75.6L11.1 73.9Q13.0 60.0 11.1 46.1L10.8 44.4Q8.9 30.5 21.9 25.2L23.5 24.6Q36.5 19.3 47.5 10.7Z',
  clover: 'M31.0 31.0A29.6 29.6 0 0 1 89.0 31.0A29.6 29.6 0 0 1 89.0 89.0A29.6 29.6 0 0 1 31.0 89.0A29.6 29.6 0 0 1 31.0 31.0Z',
  octagon: 'M73.6 5.5Q82.6 5.5 88.9 11.9L108.1 31.1Q114.5 37.4 114.5 46.4L114.5 73.6Q114.5 82.6 108.1 88.9L88.9 108.1Q82.6 114.5 73.6 114.5L46.4 114.5Q37.4 114.5 31.1 108.1L11.9 88.9Q5.5 82.6 5.5 73.6L5.5 46.4Q5.5 37.4 11.9 31.1L31.1 11.9Q37.4 5.5 46.4 5.5Z',
  diamond: 'M48.5 15.1Q60.0 4.0 71.5 15.1L106.5 48.9Q118.0 60.0 106.5 71.1L71.5 104.9Q60.0 116.0 48.5 104.9L13.5 71.1Q2.0 60.0 13.5 48.9Z',
  scallop: 'M47.1 11.7A13.2 13.2 0 0 1 72.9 11.7A13.2 13.2 0 0 1 95.4 24.6A13.2 13.2 0 0 1 108.3 47.1A13.2 13.2 0 0 1 108.3 72.9A13.2 13.2 0 0 1 95.4 95.4A13.2 13.2 0 0 1 72.9 108.3A13.2 13.2 0 0 1 47.1 108.3A13.2 13.2 0 0 1 24.6 95.4A13.2 13.2 0 0 1 11.7 72.9A13.2 13.2 0 0 1 11.7 47.1A13.2 13.2 0 0 1 24.6 24.6A13.2 13.2 0 0 1 47.1 11.7Z',
  hexagon: 'M50.5 6.5Q60.0 1.0 69.5 6.5L101.6 25.0Q111.1 30.5 111.1 41.5L111.1 78.5Q111.1 89.5 101.6 95.0L69.5 113.5Q60.0 119.0 50.5 113.5L18.4 95.0Q8.9 89.5 8.9 78.5L8.9 41.5Q8.9 30.5 18.4 25.0Z',
  shield: 'M12.5 24.0Q12.0 10.0 25.9 8.3L46.1 5.7Q60.0 4.0 73.9 5.7L94.1 8.3Q108.0 10.0 107.5 24.0L106.5 54.0Q106.0 68.0 96.4 78.2L69.6 106.8Q60.0 117.0 50.4 106.8L23.6 78.2Q14.0 68.0 13.5 54.0Z',
  arch: 'M16 106V54C16 34 40 28 60 4C80 28 104 34 104 54V106Q104 114 96 114H24Q16 114 16 106Z',
  circle: 'M60 3A57 57 0 1 1 59.9 3Z',
  sun: 'M42.8 18.4A17.6 17.6 0 0 1 77.2 18.4A17.6 17.6 0 0 1 101.6 42.8A17.6 17.6 0 0 1 101.6 77.2A17.6 17.6 0 0 1 77.2 101.6A17.6 17.6 0 0 1 42.8 101.6A17.6 17.6 0 0 1 18.4 77.2A17.6 17.6 0 0 1 18.4 42.8A17.6 17.6 0 0 1 42.8 18.4Z',
  squircle: 'M7.0 43.0Q7.0 7.0 43.0 7.0L77.0 7.0Q113.0 7.0 113.0 43.0L113.0 77.0Q113.0 113.0 77.0 113.0L43.0 113.0Q7.0 113.0 7.0 77.0Z',
  pentagon: 'M48.7 11.2Q60.0 3.0 71.3 11.2L107.6 37.6Q119.0 45.8 114.6 59.2L100.8 101.8Q96.4 115.2 82.4 115.2L37.6 115.2Q23.6 115.2 19.2 101.8L5.4 59.2Q1.0 45.8 12.4 37.6Z',
};

export interface Badge {
  id: number;
  title: string;
  result: string;
  logo: string;
  metal: 'gold' | 'silver' | 'bronze';
  shape: keyof typeof shapes;
  /** Enamel colour. It matches the background of the logo that sits on it. */
  enamel: string;
  /** Logo width as a share of the pin */
  size?: number;
}

const metals = {
  gold: ['#7a4e12', '#f6d98a', '#b9832b', '#fff1bd', '#a66f1d', '#f0c766', '#6f450f'],
  silver: ['#5c6066', '#f2f4f6', '#9aa0a8', '#ffffff', '#80868e', '#d9dde1', '#555a60'],
  bronze: ['#4a2614', '#e0a07a', '#9a5a38', '#f6cdb0', '#7f4526', '#cf8a62', '#43210f'],
};
// These outlines cut in at the corners, so the logo is trimmed to a circle to stay on the enamel
const roundLogos = new Set<Badge['shape']>(['star', 'clover', 'scallop', 'shield', 'sun']);
const stops = [0, 22, 40, 52, 68, 84, 100];
const inset = (scale: number) => `translate(${60 - 60 * scale} ${60 - 60 * scale}) scale(${scale})`;

/** The metals every pin on the page is painted with. Render it once per page. */
export function PinMetals() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        {Object.entries(metals).flatMap(([name, colours]) =>
          [false, true].map((flip) => (
            <linearGradient
              key={`${name}-${flip}`}
              id={`metal-${name}${flip ? '-bevel' : ''}`}
              {...(flip ? { x1: 1, y1: 1, x2: 0, y2: 0 } : { x1: 0, y1: 0, x2: 1, y2: 1 })}
            >
              {colours.map((colour, i) => (
                <stop key={stops[i]} offset={`${stops[i]}%`} stopColor={colour} />
              ))}
            </linearGradient>
          ))
        )}
        <linearGradient id="enamel-gloss" x1="0.2" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.42" />
          <stop offset="0.42" stopColor="#fff" stopOpacity="0.06" />
          <stop offset="0.43" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.2" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function Pin({ badge }: { badge: Badge }) {
  const BrandLogo = brandLogos[badge.logo];

  return (
    <span className="pin">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <path d={shapes[badge.shape]} fill={`url(#metal-${badge.metal})`} />
        <path d={shapes[badge.shape]} fill={`url(#metal-${badge.metal}-bevel)`} transform={inset(0.94)} />
        <path d={shapes[badge.shape]} fill={badge.enamel} transform={inset(0.86)} />
      </svg>
      <span
        className="pin-logo"
        data-round={roundLogos.has(badge.shape)}
        style={{ width: `${badge.size ?? 50}%` }}
        data-identity-logo
        data-logo-fit="contain"
        data-logo-source={badge.logo}
      >
        {BrandLogo ? (
          <BrandLogo aria-hidden="true" />
        ) : (
          <Image src={badge.logo} alt="" fill sizes="96px" />
        )}
      </span>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <path d={shapes[badge.shape]} fill="url(#enamel-gloss)" transform={inset(0.86)} />
      </svg>
    </span>
  );
}

/** Enamel pins in a dark case. The rim metal is the result. */
export default function BadgeCase({ badges }: { badges: Badge[] }) {
  return (
    <div className="badge-case case-shell">
      <PinMetals />
      <ul>
        {badges.map((badge) => (
            <li key={badge.id} data-tilt data-competition>
              <Pin badge={badge} />
              <h3>
                {badge.title.split(/(?<=HackWith)/).map((part) => (
                  <span key={part}>{part}<wbr /></span>
                ))}
              </h3>
              <p>{badge.result}</p>
            </li>
        ))}
      </ul>
    </div>
  );
}
