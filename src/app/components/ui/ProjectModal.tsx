"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { ArrowTopRightOnSquareIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { SiGithub } from "react-icons/si";
import type { Project } from "../../../data";
import { setScrollLocked } from "./SmoothScroll";
import "../styles/ProjectModal.css";

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

/** Project details, shared by the homepage and the projects page. */
export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!project) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    setScrollLocked(true);
    closeRef.current?.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !panelRef.current) return;
      const items = panelRef.current.querySelectorAll<HTMLElement>("a[href], button");
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      setScrollLocked(false);
      previouslyFocused?.focus({ preventScroll: true });
    };
  }, [project, onClose]);

  if (!mounted) return null;

  // Rendered on <body>: the homepage section is pinned with a transform, which would trap a fixed dialog
  return createPortal(
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal"
          className="project-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          data-lenis-prevent
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="project-modal-panel"
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <button ref={closeRef} type="button" className="project-modal-close" onClick={onClose} aria-label="Close project details">
              <XMarkIcon className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="project-modal-scroll">
              <div className="project-modal-image">
                <Image src={project.image} alt="" fill sizes="(max-width: 1024px) 100vw, 960px" className="object-cover object-top" />
              </div>

              <div className="project-modal-body">
                <header>
                  <p className="project-modal-category">{project.category}</p>
                  <h2 id="project-modal-title">{project.title}</h2>
                  <p className="project-modal-lead">{project.fullDescription}</p>
                </header>

                <div className="project-modal-columns">
                  <section>
                    <h3>How it was built</h3>
                    <ul className="project-modal-points">
                      {project.implementation.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </section>

                  <aside>
                    <h3>Stack</h3>
                    <ul className="project-tags">
                      {project.techStack.map((tech) => (
                        <li key={tech}>{tech}</li>
                      ))}
                    </ul>
                  </aside>
                </div>
              </div>
            </div>

            {(project.liveLink || project.githubLink) && (
              <footer className="project-modal-actions">
                {project.liveLink && (
                  <a href={project.liveLink} target="_blank" rel="noopener noreferrer" className="neubrutalism-button project-button-primary">
                    Live demo
                    <ArrowTopRightOnSquareIcon className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                {project.githubLink && (
                  <a href={project.githubLink} target="_blank" rel="noopener noreferrer" className="neubrutalism-button project-button-secondary">
                    <SiGithub className="h-4 w-4" aria-hidden="true" />
                    Source code
                  </a>
                )}
              </footer>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
