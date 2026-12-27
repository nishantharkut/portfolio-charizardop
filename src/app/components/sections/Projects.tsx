"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap, ScrollTrigger } from "@/utils/gsap";
import { performanceManager } from "@/utils/performance";
import { getProjects, type Project } from "../../../data";
import ProjectModal from "../ui/ProjectModal";
import "../styles/Projects.css";

const Projects = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const closeProject = useCallback(() => setSelectedProject(null), []);

  const performanceSettings = useMemo(() => performanceManager.getOptimalSettings(), []);
  const projects = useMemo(() => getProjects().filter((project) => project.featured).slice(0, 3), []);

  // Vertical scroll drives the track sideways while the section is pinned
  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const context = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>(".work-panel", track);
      const getDistance = () => Math.max(0, track.scrollWidth - section.clientWidth);

      const slide = gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          id: "work",
          trigger: section,
          start: "top top",
          end: () => `+=${getDistance()}`,
          scrub: true,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: ({ progress }) => {
            const current = Math.min(projects.length, Math.floor(progress * projects.length) + 1);
            if (counterRef.current) counterRef.current.textContent = String(current).padStart(2, "0");
          },
        },
      });

      // Screenshots drift slightly slower than their frames
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        panels.forEach((panel) => {
          const image = panel.querySelector("img");
          if (!image) return;
          gsap.fromTo(
            image,
            { "--drift": -1 },
            {
              "--drift": 1,
              ease: "none",
              scrollTrigger: {
                trigger: panel,
                containerAnimation: slide,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            }
          );
        });
      }
    }, section);

    let frame = 0;
    const refresh = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    const observer = new ResizeObserver(refresh);
    observer.observe(track);
    document.fonts.ready.then(refresh);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      context.revert();
    };
  }, [projects.length]);

  return (
    <div className="projects-section" id="projects" ref={sectionRef}>
      <div className="work-head section-container">
        <h2 className="section-heading-gradient">My Work</h2>
        <p className="work-counter" aria-hidden="true">
          <span ref={counterRef}>01</span> / {String(projects.length).padStart(2, "0")}
        </p>
      </div>

      <div className="work-rule" aria-hidden="true" />

      <div className="work-track" ref={trackRef}>
        {projects.map((project, index) => (
          <article className="work-panel" key={project.id}>
            <button
              type="button"
              className="work-image"
              onClick={() => setSelectedProject(project)}
              aria-label={`View details of ${project.title}`}
            >
              <Image
                src={project.image}
                alt=""
                width={1440}
                height={810}
                quality={performanceSettings.deviceTier === "low" ? 60 : 80}
                sizes="(max-width: 768px) 86vw, 60vw"
                loading={index === 0 ? "eager" : "lazy"}
              />
            </button>

            <div className="work-copy">
              <p className="work-category">
                <span>{String(index + 1).padStart(2, "0")}</span>
                {project.category}
              </p>
              <h3>{project.title}</h3>
              <p className="work-description">{project.shortDescription}</p>

              {project.proof && (
                <dl className="work-proof">
                  {project.proof.map((item) => (
                    <div key={item.label}>
                      <dt>{item.label}</dt>
                      <dd>{item.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              <p className="work-tools">{project.techStack.slice(0, 5).join(", ")}</p>

              <button type="button" className="work-open" onClick={() => setSelectedProject(project)}>
                View project <span aria-hidden="true">→</span>
              </button>
            </div>
          </article>
        ))}

        <Link href="/projects" className="work-all">
          <span>View all projects</span>
          <span className="work-all-arrow" aria-hidden="true">→</span>
        </Link>
      </div>

      <ProjectModal project={selectedProject} onClose={closeProject} />
    </div>
  );
};

export default Projects;
