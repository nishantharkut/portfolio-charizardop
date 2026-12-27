import type { CSSProperties } from 'react';
import type { Achievement } from '../../../data';
import LogoTile from './LogoTile';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// The chart runs from September 2023 to the end of April 2025
const START = 2023 * 12 + 8;
const SPAN = 20;

const monthIndex = (text: string) => {
  const [month, year] = text.split(' ');
  return Number(year) * 12 + MONTHS.indexOf(month) - START;
};
const share = (months: number) => `${(months / SPAN) * 100}%`;

/** When each role ran, and how much of it overlapped. */
export default function RoleTimeline({ roles }: { roles: Achievement[] }) {
  return (
    <div className="roles">
      <div className="roles-years" aria-hidden="true">
        {[2023, 2024, 2025].map((year) => (
          <span key={year} style={{ left: share(Math.max(0, year * 12 - START)) }}>
            {year}
          </span>
        ))}
      </div>
      <ul>
        {roles.map((role) => {
          // "Executive, SAC Sports" is a role and where it was held
          const [title, place] = role.title.split(', ');
          const [from, to = from] = role.date.split(' - ');
          const ongoing = to === 'Present';
          const start = monthIndex(from);
          const end = ongoing ? SPAN : monthIndex(to) + 1;

          return (
            <li key={role.id} data-leadership={role.title}>
              <LogoTile logo={role.logo} label={role.organization || role.title} />
              <div>
                <h3>
                  {role.link ? (
                    <a href={role.link} target="_blank" rel="noopener noreferrer">
                      {title}
                    </a>
                  ) : (
                    title
                  )}
                </h3>
                <p>{[place, role.date.replace(' - ', ' to ')].filter(Boolean).join(', ')}</p>
              </div>
              <span className="roles-track" aria-hidden="true">
                <span
                  data-ongoing={ongoing}
                  style={{ left: share(start), width: share(end - start) } as CSSProperties}
                />
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
