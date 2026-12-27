import type { CSSProperties } from 'react';
import { FaJava } from 'react-icons/fa';
import type { IconType } from 'react-icons';
import {
  SiAmazon,
  SiAmazonapigateway,
  SiAmazoncloudwatch,
  SiAmazondynamodb,
  SiAmazonec2,
  SiAmazons3,
  SiAmazonsqs,
  SiAmazonwebservices,
  SiAwslambda,
  SiC,
  SiCplusplus,
  SiDocker,
  SiExpress,
  SiFastapi,
  SiFirebase,
  SiGit,
  SiGithub,
  SiGithubactions,
  SiGnubash,
  SiGo,
  SiGooglecloud,
  SiHono,
  SiIntel,
  SiJavascript,
  SiJest,
  SiJsonwebtokens,
  SiKotlin,
  SiLinux,
  SiMongodb,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiNumpy,
  SiOnnx,
  SiOpenapiinitiative,
  SiPandas,
  SiPostgresql,
  SiPostman,
  SiPytest,
  SiPython,
  SiPytorch,
  SiReact,
  SiScikitlearn,
  SiSupabase,
  SiTailwindcss,
  SiTypescript,
  SiVitest,
} from 'react-icons/si';
import type { Skill } from '../../../data';

const techIconMap: Record<string, IconType> = {
  "Python": SiPython,
  "Go": SiGo,
  "TypeScript": SiTypescript,
  "JavaScript": SiJavascript,
  "C++": SiCplusplus,
  "C": SiC,
  "Kotlin": SiKotlin,
  "Java": FaJava,
  "Bash": SiGnubash,
  "React": SiReact,
  "Next.js": SiNextdotjs,
  "Node.js": SiNodedotjs,
  "Express.js": SiExpress,
  "Hono": SiHono,
  "FastAPI": SiFastapi,
  "Tailwind CSS": SiTailwindcss,
  "PyTorch": SiPytorch,
  "scikit-learn": SiScikitlearn,
  "Pandas": SiPandas,
  "NumPy": SiNumpy,
  "ONNX": SiOnnx,
  "OpenVINO": SiIntel,
  "MongoDB": SiMongodb,
  "PostgreSQL": SiPostgresql,
  "MySQL": SiMysql,
  "DynamoDB": SiAmazondynamodb,
  "Firebase": SiFirebase,
  "Supabase": SiSupabase,
  "AWS": SiAmazonwebservices,
  "Amazon Bedrock": SiAmazon,
  "EC2": SiAmazonec2,
  "S3": SiAmazons3,
  "Lambda": SiAwslambda,
  "API Gateway": SiAmazonapigateway,
  "SQS": SiAmazonsqs,
  "CloudWatch": SiAmazoncloudwatch,
  "GCP": SiGooglecloud,
  "Docker": SiDocker,
  "Linux": SiLinux,
  "GitHub Actions": SiGithubactions,
  "Git": SiGit,
  "GitHub": SiGithub,
  "Postman": SiPostman,
  "pytest": SiPytest,
  "Jest": SiJest,
  "Vitest": SiVitest,
  "OpenAPI": SiOpenapiinitiative,
  "JWT": SiJsonwebtokens,
};

const techBrandColors: Record<string, string> = {
  "Python": "#3776AB",
  "Go": "#00ADD8",
  "TypeScript": "#3178C6",
  "JavaScript": "#F7DF1E",
  "C++": "#00599C",
  "C": "#A8B9CC",
  "SQL": "#4479A1",
  "Kotlin": "#7F52FF",
  "Java": "#007396",
  "Bash": "#4EAA25",
  "React": "#61DAFB",
  "Next.js": "#000000",
  "Node.js": "#5FA04E",
  "Express.js": "#000000",
  "Hono": "#E36002",
  "FastAPI": "#009688",
  "Tailwind CSS": "#06B6D4",
  "PyTorch": "#EE4C2C",
  "scikit-learn": "#F7931E",
  "Pandas": "#150458",
  "NumPy": "#013243",
  "ONNX": "#005CED",
  "OpenVINO": "#0054FF",
  "MongoDB": "#47A248",
  "PostgreSQL": "#4169E1",
  "MySQL": "#4479A1",
  "DynamoDB": "#4053D6",
  "Firebase": "#FFCA28",
  "Supabase": "#3ECF8E",
  "AWS": "#FF9900",
  "Docker": "#2496ED",
  "Linux": "#FCC624",
  "GitHub Actions": "#2088FF",
  "Git": "#F05032",
  "GitHub": "#181717",
  "Postman": "#FF6C37",
  "pytest": "#0A9EDC",
  "Jest": "#C21325",
  "Vitest": "#6E9F18"
};

// Near-black brand colours would vanish on the dark theme, so those tools use the text colour
const tooDark = new Set(['#000000', '#181717', '#150458', '#013243']);

/** Tools as their logos, grouped by what they are for. A logo takes its brand colour when pointed at. */
export default function ToolWall({ groups }: { groups: Skill[] }) {
  return (
    <div className="tool-wall">
      {groups.map((group) => (
        <div key={group.category}>
          <h3>{group.category}</h3>
          <ul>
            {group.technologies.map((tool) => {
              const Icon = techIconMap[tool];
              if (!Icon) return null;
              const brand = techBrandColors[tool];
              const color = brand && !tooDark.has(brand) ? brand : 'var(--color-text)';
              return (
                <li key={tool} style={{ '--brand': color } as CSSProperties}>
                  <Icon aria-hidden="true" />
                  <span>{tool}</span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
