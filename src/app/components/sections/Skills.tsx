"use client";

import { useRef, type CSSProperties } from "react";
import Link from "next/link";
import { useInView } from "framer-motion";
import type { IconType } from "react-icons";
import {
  SiAmazonwebservices,
  SiDocker,
  SiFastapi,
  SiGit,
  SiGo,
  SiLinux,
  SiMongodb,
  SiNumpy,
  SiOnnx,
  SiPandas,
  SiPostgresql,
  SiPytest,
  SiPython,
  SiPytorch,
  SiReact,
  SiScikitlearn,
  SiTypescript,
} from "react-icons/si";
import { TbBrain, TbSql } from "react-icons/tb";
import "../styles/Collectibles.css";
import "../styles/Home.css";

interface Tool {
  name: string;
  icon: IconType;
}

const primaryStack: (Tool & { usedFor: string })[] = [
  { name: "Python", icon: SiPython, usedFor: "19 payer-specific document parsers at QuickIntell" },
  { name: "TypeScript", icon: SiTypescript, usedFor: "GitLore's API, with 35+ endpoints" },
  { name: "React", icon: SiReact, usedFor: "An 8-KPI operations dashboard at QuickIntell" },
  { name: "FastAPI", icon: SiFastapi, usedFor: "The PocketBuddy and ArthSaathi backends" },
  { name: "AWS", icon: SiAmazonwebservices, usedFor: "PocketBuddy's Lambda, SQS and DynamoDB event path" },
];

const supporting: { label: string; items: Tool[] }[] = [
  {
    label: "Engineering",
    items: [
      { name: "Go", icon: SiGo },
      { name: "SQL", icon: TbSql },
      { name: "Postgres", icon: SiPostgresql },
      { name: "MongoDB", icon: SiMongodb },
      { name: "Git", icon: SiGit },
      { name: "Docker", icon: SiDocker },
      { name: "Linux", icon: SiLinux },
      { name: "pytest", icon: SiPytest },
    ],
  },
  {
    label: "Applied ML and research",
    items: [
      { name: "PyTorch", icon: SiPytorch },
      { name: "scikit-learn", icon: SiScikitlearn },
      { name: "Pandas", icon: SiPandas },
      { name: "NumPy", icon: SiNumpy },
      { name: "SHAP", icon: TbBrain },
      { name: "ONNX", icon: SiOnnx },
    ],
  },
];

export default function Skills() {
  const board = useRef<HTMLDivElement>(null);
  // A single wave of key presses, the first time the keyboard is seen
  const played = useInView(board, { once: true, amount: 0.4 });
  const [engineering, research] = supporting;

  return (
    <section id="skills" className="relative py-16 sm:py-20 lg:py-24">
      <div className="section-container">
        <h2 className="section-heading-gradient text-4xl sm:text-5xl md:text-6xl lg:text-7xl mb-4">Tech Stack</h2>
        <p className="section-lead">
          The big keys are what I use most. Brown keys are engineering tools, and orange ones are for machine learning.
        </p>

        <div ref={board} className="keyboard case-shell" data-played={played}>
          <ul className="keys-main">
            {primaryStack.map((tool, i) => (
              <li key={tool.name} className="keycap" style={{ "--i": i } as CSSProperties}>
                <tool.icon aria-hidden="true" />
                <strong>{tool.name}</strong>
                <span>{tool.usedFor}</span>
              </li>
            ))}
          </ul>
          <ul className="keys-small">
            {engineering.items.map((tool, i) => (
              <li key={tool.name} className="keycap" data-tone="brown" style={{ "--i": i + 3 } as CSSProperties}>
                <tool.icon aria-hidden="true" />
                {tool.name}
              </li>
            ))}
            {research.items.map((tool, i) => (
              <li key={tool.name} className="keycap" data-tone="ember" style={{ "--i": i + 6 } as CSSProperties}>
                <tool.icon aria-hidden="true" />
                {tool.name}
              </li>
            ))}
            <li className="key-wide" style={{ "--i": 12 } as CSSProperties}>
              <Link href="/about" className="keycap">
                All my tools
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
