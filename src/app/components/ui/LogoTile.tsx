"use client";

import { useState } from 'react';
import Image from 'next/image';
import type { IconType } from 'react-icons';
import { FcGoogle } from 'react-icons/fc';
import { SiAdobe, SiAmazon, SiFlipkart, SiGithub, SiIeee, SiOdoo } from 'react-icons/si';

export const brandLogos: Record<string, IconType> = {
  adobe: SiAdobe,
  amazon: SiAmazon,
  flipkart: SiFlipkart,
  github: SiGithub,
  ieee: SiIeee,
  odoo: SiOdoo,
};

// Artwork that carries its own background fills the tile instead of floating inside it
const coverCropLogos = new Set([
  '/achievements/aurora.png',
  '/achievements/iaeng.png',
  '/achievements/mood-indigo.png',
  '/assets/logos/hacknovate.png',
  '/assets/logos/economic-times.jpg',
  '/assets/logos/joinmarket-ng.png',
  // Original emblems, drawn for things that have no logo of their own
  '/assets/logos/sac-sports.svg',
  '/assets/logos/sac-welfare.svg',
  '/assets/logos/alumni-meet.svg',
  '/assets/logos/hindi-pakhwada.svg',
]);

export default function LogoTile({ logo, label }: { logo?: string | null; label: string }) {
  const [failed, setFailed] = useState(false);

  if (label === 'Google') {
    return (
      <span className="logo-tile">
        <FcGoogle data-cert-brand="google" aria-hidden="true" />
      </span>
    );
  }
  if (!logo || failed) {
    return (
      <span className="logo-tile" aria-hidden="true">
        {label.charAt(0)}
      </span>
    );
  }

  const BrandLogo = brandLogos[logo];

  return (
    <span
      className="logo-tile"
      data-identity-logo
      data-logo-fit={coverCropLogos.has(logo) ? 'cover' : 'contain'}
      data-logo-source={logo}
    >
      {BrandLogo ? (
        <BrandLogo aria-hidden="true" />
      ) : (
        <Image src={logo} alt="" fill sizes="48px" onError={() => setFailed(true)} />
      )}
    </span>
  );
}
