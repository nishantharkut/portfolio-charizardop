import { getAwards } from '../../../data';
import type { Badge } from './BadgeCase';

type Metal = Badge['metal'];
export const metalFor = (position: string): Metal =>
  position === 'Winner' ? 'gold' : position === 'Semifinalist' ? 'bronze' : 'silver';

// How each remaining result is made into a pin, in case order. Enamel matches the logo's own background.
const pinDesigns: (Pick<Badge, 'shape' | 'enamel' | 'size'> & { award: number; result?: string })[] = [
  { award: 6, shape: 'star', enamel: '#1d4377', size: 60, result: 'Winner in UI/UX' },
  { award: 7, shape: 'clover', enamel: '#6b2148', size: 58, result: 'Winner in graphic design' },
  { award: 11, shape: 'octagon', enamel: '#ffffff', size: 54 },
  { award: 8, shape: 'diamond', enamel: '#00629b', size: 54 },
  { award: 10, shape: 'scallop', enamel: '#f7f5f3', size: 60 },
  { award: 12, shape: 'hexagon', enamel: '#2b2b34', size: 54 },
  { award: 13, shape: 'shield', enamel: '#f7f5f3', size: 58 },
  { award: 14, shape: 'arch', enamel: '#ffffff', size: 50 },
  { award: 4, shape: 'circle', enamel: '#714b67', size: 62 },
  { award: 15, shape: 'sun', enamel: '#0e6a60', size: 62, result: 'Finalist with W3nity' },
  { award: 3, shape: 'squircle', enamel: '#2874f0', size: 50 },
  { award: 16, shape: 'pentagon', enamel: '#e1251b', size: 42 },
];

/** Every result that is worn as a pin, in case order */
export function getBadges(): Badge[] {
  const awards = new Map(getAwards().map((award) => [award.id, award]));

  return pinDesigns.flatMap(({ award: id, result, ...design }): Badge[] => {
    const award = awards.get(id);
    if (!award?.logo) return [];
    // "Frontend Odyssey, IIT Patna" is an event and its host
    const [title, host] = award.event.split(', ');
    // Years already in the name are not repeated
    const year = /\d\d$/.test(title) ? null : award.year;
    return [
      {
        ...design,
        id,
        title,
        logo: award.logo,
        metal: metalFor(award.position),
        result: [result ?? award.position, host, year].filter(Boolean).join(', '),
      },
    ];
  });
}
