"use client";

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import TiltedCard from '../components/ui/TiltedCard';
import PixelBlast from '../components/ui/PixelBlast';
import { PageHeroCta } from '../components/ui/PageHeroCta';
import Evolution from '../components/ui/Evolution';
import ToolWall from '../components/ui/ToolWall';
import { getAboutData, getSkills } from '../../data';
import '../components/styles/Pages.css';

const hobbies = [
  { art: 'basketball', label: 'Basketball' },
  { art: 'gym', label: 'The gym' },
  { art: 'gaming', label: 'BGMI with friends' },
  { art: 'design', label: 'Logos and posters' },
  { art: 'photography', label: 'Photography' },
  { art: 'music', label: 'Music' },
];

export default function AboutClient() {
  const aboutData = getAboutData();
  const skills = getSkills();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <main className="relative w-full min-h-screen overflow-x-hidden" style={{ color: 'var(--color-text)' }}>
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* FaultyTerminal Background - Hero Section Only */}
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
    // liquid
    // liquidStrength={0.12}
    // liquidRadius={1.2}
    // liquidWobbleSpeed={5}
    speed={0.6}
    edgeFade={0.25}
    transparent
  />
          {/* <LazyFaultyTerminal
            scale={2}
            gridMul={[3, 2]}
            digitSize={1.2}
            timeScale={0.5}
            scanlineIntensity={0.4}
            glitchAmount={1.2}
            flickerAmount={0.8}
            noiseAmp={1.1}
            chromaticAberration={2}
            curvature={0.15}
            tint="#c96f2e"
            mouseReact={true}
            mouseStrength={0.3}
            brightness={actualTheme === 'light' ? 0.3 : 0.7}
          /> */}
        </div>
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-20">
          {/* Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-center lg:text-left"
          >
            {/* Neubrutalism Badge */}

            <h1 className="text-2xl sm:text-4xl md:text-6xl lg:text-7xl font-bold mb-4 sm:mb-6 drop-shadow-2xl" style={{ color: 'var(--color-text)' }}>
              <motion.span
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                style={{ color: 'var(--color-text)' }}
              >
                {aboutData.hero.title}
              </motion.span>{" "}
              <span className="text-gradient-fire relative inline-block sm:inline">
                <motion.span
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.8 }}
                  className="relative z-10"
                >
                  Me
                </motion.span>
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1, delay: 1.2 }}
                  className="absolute left-0 w-full h-1 origin-left top-full mt-1 sm:top-auto sm:mt-0 sm:bottom-2"
                  style={{ background: 'var(--color-accent-gradient)' }}
                />
              </span>
            </h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.0 }}
              className="text-base sm:text-lg md:text-xl mb-6 sm:mb-8 leading-relaxed drop-shadow-lg"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {aboutData.hero.subtitle}
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.4 }}
              className="flex justify-center lg:justify-start"
            >
              <PageHeroCta
                primary={{
                  label: 'Scroll to story',
                  href: '#who-i-am',
                  onClick: (e) => {
                    e.preventDefault();
                    document.getElementById('who-i-am')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  },
                }}
                signature={true}
              />
            </motion.div>
          </motion.div>

          {/* 3D Card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex justify-center relative"
          >
            {/* Glow Effect */}
            <div 
              className="absolute inset-0 rounded-full blur-3xl scale-150 opacity-50"
              style={{ backgroundColor: 'var(--color-accent-glow)' }}
            ></div>
            
            <div className="w-56 h-56 sm:w-64 sm:h-64 lg:w-80 lg:h-80 xl:w-96 xl:h-96 relative z-10">
              {isMobile ? (
                <img
                  src={aboutData.hero.profileImage}
                  alt={aboutData.hero.profileAlt}
                  className="w-full h-full object-cover rounded-sm"
                />
              ) : (
                <TiltedCard
                  imageSrc={aboutData.hero.profileImage}
                  altText={aboutData.hero.profileAlt}
                  captionText={aboutData.hero.profileCaption}
                  containerHeight="100%"
                  containerWidth="100%"
                  imageHeight="100%"
                  imageWidth="100%"
                  rotateAmplitude={10}
                  scaleOnHover={1.05}
                  showMobileWarning={false}
                  showTooltip={true}
                  displayOverlayContent={true}
                />
              )}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="page-section page-container" id="who-i-am">
        <h2>How I got here</h2>
        <Evolution />
      </section>

      <section className="page-section page-container" id="skills">
        <h2>Tools I&apos;ve worked with</h2>
        <ToolWall groups={skills} />
      </section>

      <section className="page-section page-container">
        <h2>Off the keyboard</h2>
        <ul className="hobbies">
          {hobbies.map((hobby) => (
            <li key={hobby.art}>
              <span
                aria-hidden="true"
                style={{
                  maskImage: `url(/images/hobbies/${hobby.art}.webp)`,
                  WebkitMaskImage: `url(/images/hobbies/${hobby.art}.webp)`,
                }}
              />
              {hobby.label}
            </li>
          ))}
        </ul>
      </section>

      <Footer />
    </main>
  );
}
