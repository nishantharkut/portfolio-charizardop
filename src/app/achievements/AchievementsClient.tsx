"use client";

import type { ReactNode } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowTopRightOnSquareIcon, ChevronDownIcon } from '@heroicons/react/24/outline';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import PixelBlast from '../components/ui/PixelBlast';
import { PageHeroCta } from '../components/ui/PageHeroCta';
import BadgeCase from '../components/ui/BadgeCase';
import { getBadges, metalFor } from '../components/ui/badges';
import { followPointer } from '../components/ui/followPointer';
import CardHand, { type CollectorCard } from '../components/ui/CardHand';
import LogoTile from '../components/ui/LogoTile';
import RoleTimeline from '../components/ui/RoleTimeline';
import { getAchievements, getAwards, getCertifications, getOpenSourceContributions, type Award } from '../../data';
import '../components/styles/Collectibles.css';
import '../components/styles/Achievements.css';

// Results shown as cards, with the project that earned them. `award: null` is the summer school.
const cardDesigns: (Pick<CollectorCard, 'detail' | 'ground' | 'art' | 'projectId'> & {
  award: number | null;
  result?: string;
})[] = [
  {
    award: 9,
    detail: 'With GitLore, which explains old code',
    ground: '#1c1a0c',
    art: '/images/cards/gitlore.webp',
    projectId: 2,
  },
  { award: null, detail: 'The lit dots are the 2.2% selected', ground: '#1f0f22' },
  {
    award: 1,
    detail: 'From 70,261 registrations, with PocketBuddy',
    ground: '#28120a',
    art: '/images/cards/pocketbuddy.webp',
    projectId: 1,
  },
  {
    award: 5,
    result: 'Winner, Agent.AI track',
    detail: 'With Hogwarts OS, a themed Linux Mint setup',
    ground: '#210a10',
    art: '/images/cards/hogwarts.webp',
    projectId: 9,
  },
  {
    award: 2,
    detail: 'With ArthSaathi, which analyses mutual funds',
    ground: '#0b1628',
    art: '/images/cards/arthsaathi.webp',
    projectId: 5,
  },
];

/** One line of a list: logo, name, and what there is to know about it. */
function Entry({
  logo,
  label,
  title,
  detail,
  href,
  children,
}: {
  logo?: string | null;
  label: string;
  title: string;
  detail: string;
  href?: string;
  children?: ReactNode;
}) {
  // Kept together with the link icon, so the icon never lands on a line of its own
  const lastWord = title.lastIndexOf(' ') + 1;

  return (
    <li className="entry">
      <LogoTile logo={logo} label={label} />
      <div>
        <h3>
          {href ? (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {title.slice(0, lastWord)}
              <span>
                {title.slice(lastWord)}
                <ArrowTopRightOnSquareIcon aria-hidden="true" />
              </span>
            </a>
          ) : (
            title
          )}
        </h3>
        <p>{detail}</p>
        {children}
      </div>
    </li>
  );
}

const readableDate = (date: string) => date.replace(' - ', ' to ');

export default function AchievementsPage() {
  const reduceMotion = useReducedMotion();
  const awards = new Map<number, Award>(getAwards().map((award) => [award.id, award]));
  const certifications = getCertifications();
  const contributions = getOpenSourceContributions();

  const cards = cardDesigns.flatMap(({ award: id, result, ...design }): CollectorCard[] => {
    if (id === null) {
      return [
        { ...design, title: 'Amazon ML Summer School', result: '3,000 of 134,421', logo: 'amazon', metal: 'ember' },
      ];
    }
    const award = awards.get(id);
    if (!award) return [];
    return [
      {
        ...design,
        title: award.event.split(', ')[0],
        result: result ?? award.position,
        logo: award.logo,
        metal: metalFor(award.position),
      },
    ];
  });

  const roles = getAchievements()
    .filter((item) => item.id !== 1 && item.id !== 2)
    .sort((a, b) => (b.sortDate ?? b.date).localeCompare(a.sortDate ?? a.date));

  return (
    <main
      className="relative min-h-screen w-full overflow-x-hidden"
      style={{ backgroundColor: 'var(--color-bg-start)', color: 'var(--color-text)' }}
    >
      <Navbar />

      <section
        data-achievements-hero
        className="relative flex h-screen items-center justify-center overflow-hidden"
      >
        <div className="absolute inset-0 z-0">
          <PixelBlast
            variant="circle"
            pixelSize={2}
            color="#c96f2e"
            patternScale={7}
            patternDensity={1.2}
            pixelSizeJitter={1.6}
            enableRipples
            rippleSpeed={0.4}
            rippleThickness={0.12}
            rippleIntensityScale={1.5}
            speed={0.6}
            edgeFade={0.25}
            transparent
          />
        </div>

        <div className="relative z-10 px-4 text-center">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.8, delay: reduceMotion ? 0 : 0.2 }}
          >
            <h1
              className="mb-4 text-2xl font-bold drop-shadow-2xl sm:mb-6 sm:text-4xl md:text-6xl lg:text-8xl"
              style={{ color: 'var(--color-text)' }}
            >
              My{' '}
              <span className="relative inline-block sm:inline">
                <span className="relative z-10" style={{ color: 'var(--color-accent)' }}>
                  Achievements
                </span>
                <motion.span
                  initial={reduceMotion ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: reduceMotion ? 0 : 1, delay: reduceMotion ? 0 : 1.2 }}
                  className="absolute left-0 top-full mt-1 h-1 w-full origin-left sm:bottom-1 sm:top-auto sm:mt-0"
                  style={{ background: 'var(--color-accent-gradient)' }}
                  aria-hidden="true"
                />
              </span>
            </h1>
            <p
              className="mx-auto mb-6 max-w-2xl text-base drop-shadow-lg sm:mb-8 sm:text-lg md:text-xl"
              style={{ color: 'var(--color-text)' }}
            >
              Machine learning, open source, national hackathons, and campus leadership
            </p>
            <PageHeroCta
              primary={{
                label: 'View all',
                href: '#achievements',
                onClick: (event) => {
                  event.preventDefault();
                  document.getElementById('achievements')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                },
              }}
            />
          </motion.div>
        </div>
      </section>

      <div className="achievements" id="achievements" onPointerMove={followPointer}>
        <section data-section="highlights">
          <header>
            <h2>Highlights</h2>
            <p>Pick a hackathon card to see the project behind it.</p>
          </header>
          <CardHand cards={cards} />
        </section>

        <section data-section="competitions">
          <header>
            <h2>Badge case</h2>
            <p>
              Counting the cards above, 13+ national hackathon finals and semifinals. Gold rims are wins, silver are
              finals and Top 25 places, and bronze are semifinals.
            </p>
          </header>
          <BadgeCase badges={getBadges()} />
        </section>

        <section data-section="open-source">
          <header>
            <h2>Open source</h2>
            <p>
              Each dot is a merged pull request, 23 in all. The{' '}
              <Link href="/experience#open-source">experience page</Link> says what they fixed.
            </p>
          </header>
          <ul className="entry-grid">
            {contributions.map((item) => (
              <Entry
                key={item.organization}
                logo={item.logo}
                label={item.organization}
                title={item.organization}
                detail={`${item.mergedPullRequests} merged pull request${item.mergedPullRequests === 1 ? '' : 's'}`}
                href={item.url}
              >
                <span className="merged" aria-hidden="true">
                  {Array.from({ length: item.mergedPullRequests }, (_, i) => (
                    <span key={i} />
                  ))}
                </span>
              </Entry>
            ))}
          </ul>
        </section>

        <section data-section="leadership">
          <header>
            <h2>On campus and beyond</h2>
            <p>
              I was the only first-year picked as a Sports Executive, and helped run student council events with more
              than 100 participants.
            </p>
          </header>
          <RoleTimeline roles={roles} />
        </section>

        <section data-section="credentials">
          <header>
            <h2>Certificates</h2>
          </header>
          <ul className="entry-grid">
            {certifications.map((certification) => (
              <Entry
                key={certification.id}
                logo={certification.image}
                label={certification.issuer}
                title={certification.name}
                detail={`${certification.issuer}, ${readableDate(certification.date)}`}
                href={certification.credentialUrl}
              >
                {certification.courses && certification.courses.length > 0 && (
                  <details>
                    <summary>
                      Show the certificates
                      <ChevronDownIcon aria-hidden="true" />
                    </summary>
                    <ul>
                      {certification.courses.map((course) => (
                        <li key={course.credentialId}>
                          <a href={course.credentialUrl} target="_blank" rel="noopener noreferrer">
                            {course.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </Entry>
            ))}
          </ul>
        </section>
      </div>

      <Footer />
    </main>
  );
}
