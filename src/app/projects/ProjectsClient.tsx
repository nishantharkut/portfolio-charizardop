"use client";

import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline';
import Image from 'next/image';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { getProjects, type Project } from '../../data';
import PixelBlast from '../components/ui/PixelBlast';
import { PageHeroCta } from '../components/ui/PageHeroCta';
import ProjectModal from '../components/ui/ProjectModal';
import '../components/styles/ProjectCard.css';

function ProjectCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  return (
    <article className="project-card neubrutalism-card">
      <div className="project-card-image">
        <Image
          src={project.image}
          alt=""
          fill
          className="object-cover object-top"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      </div>

      <div className="project-card-body">
        <p className="project-card-meta">
          {project.featured && <span className="project-card-featured">Featured</span>}
          {project.category}
        </p>
        <h3>{project.title}</h3>
        <p className="project-card-description">{project.shortDescription}</p>

        <ul className="project-tags">
          {project.techStack.slice(0, 3).map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
          {project.techStack.length > 3 && <li>+{project.techStack.length - 3}</li>}
        </ul>

        <div className="project-card-actions">
          <button type="button" className="neubrutalism-button project-button-primary" onClick={onOpen}>
            View details
            <span className="sr-only"> of {project.title}</span>
          </button>
          {project.liveLink && (
            <a
              href={project.liveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="neubrutalism-button project-button-secondary"
              aria-label={`Open ${project.title} live demo`}
            >
              <ArrowTopRightOnSquareIcon className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function ProjectsPage() {
  const projects = getProjects();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const closeProjectDetail = useCallback(() => setSelectedProject(null), []);

  // Homepage cards link here with ?project=<id>; open that project straight away
  useEffect(() => {
    const id = Number(new URLSearchParams(window.location.search).get('project'));
    const linked = id ? getProjects().find((project) => project.id === id) : undefined;
    if (linked) setSelectedProject(linked);
  }, []);

  // Smooth scroll to projects section
  const scrollToProjects = (e: React.MouseEvent) => {
    e.preventDefault();
    const projectsSection = document.getElementById('projects-grid');
    if (projectsSection) {
      projectsSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  return (
    <main className="relative w-full min-h-screen overflow-x-hidden">
      <Navbar />
      
      {/* Hero Section with FaultyTerminal Background */}
      <section className="relative h-screen flex items-center justify-center">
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
            chromaticAberration={2 }
            curvature={0.15}
            tint="#c96f2e"
            mouseReact={true}
            mouseStrength={0.3}
            brightness={typeof window !== 'undefined' && document.documentElement.classList.contains('light') ? 0.3 : 0.7}
            className="w-full h-full"
          /> */}
        </div>
        
        <div className="relative z-10 text-center px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <h1 className="text-2xl sm:text-4xl md:text-6xl lg:text-8xl font-bold mb-4 sm:mb-6 drop-shadow-2xl" style={{ color: 'var(--color-text)' }}>
              My <span className="relative inline-block sm:inline">
                <span className="relative z-10" style={{ color: 'var(--color-accent)' }}>Projects</span>
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1, delay: 1.2 }}
                  className="absolute left-0 w-full h-1 origin-left top-full mt-1 sm:top-auto sm:mt-0 sm:bottom-1"
                  style={{ background: 'var(--color-accent-gradient)' }}
                />
              </span>
            </h1>
            <p className="text-base sm:text-lg md:text-xl max-w-2xl mx-auto mb-6 sm:mb-8 drop-shadow-lg" style={{ color: 'var(--color-text)' }}>
              Products and research across backend systems, AWS, applied ML, and developer tooling
            </p>
            
            <PageHeroCta
              primary={{
                label: 'View all',
                href: '#projects-grid',
                onClick: scrollToProjects,
              }}
            />
          </motion.div>
        </div>
      </section>

      <section id="projects-grid" className="relative py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold text-center mb-16" style={{ color: 'var(--color-text)' }}>
            All <span style={{ color: 'var(--color-accent)' }}>projects</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
            {projects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: (index % 3) * 0.07, ease: [0.22, 1, 0.36, 1] }}
                className="h-full"
              >
                <ProjectCard project={project} onOpen={() => setSelectedProject(project)} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <ProjectModal project={selectedProject} onClose={closeProjectDetail} />

      <Footer />
    </main>
  );
}
