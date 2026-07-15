import { profile } from "@/data/profile";
import { SECTION_CONTENT_STAGE, SECTION_TYPE } from "@/components/experience/section-ui";
import { cn } from "@/lib/cn";

type ConstellationNode = {
  id: string;
  label: string;
  x: number;
  y: number;
  hub?: boolean;
};

const NODES: ConstellationNode[] = [
  { id: "ts", label: "TypeScript", x: 280, y: 115, hub: true },
  { id: "react", label: "React", x: 120, y: 65 },
  { id: "next", label: "Next.js", x: 280, y: 45 },
  { id: "three", label: "Three.js", x: 440, y: 65 },
  { id: "node", label: "Node.js", x: 70, y: 185 },
  { id: "express", label: "Express.js", x: 175, y: 250 },
  { id: "python", label: "Python", x: 385, y: 250 },
  { id: "django", label: "Django", x: 490, y: 185 },
  { id: "pg", label: "PostgreSQL", x: 130, y: 340 },
  { id: "mongo", label: "MongoDB", x: 280, y: 355 },
  { id: "prisma", label: "Prisma", x: 430, y: 340 },
  { id: "docker", label: "Docker", x: 520, y: 300 },
  { id: "tailwind", label: "Tailwind", x: 200, y: 130 },
  { id: "gsap", label: "GSAP", x: 360, y: 130 },
];

const EDGES: [string, string][] = [
  ["ts", "react"],
  ["ts", "next"],
  ["ts", "node"],
  ["ts", "python"],
  ["ts", "prisma"],
  ["react", "next"],
  ["react", "tailwind"],
  ["next", "three"],
  ["three", "gsap"],
  ["node", "express"],
  ["python", "django"],
  ["express", "pg"],
  ["django", "mongo"],
  ["prisma", "pg"],
  ["prisma", "mongo"],
  ["docker", "node"],
  ["docker", "python"],
];

const nodeMap = Object.fromEntries(NODES.map((n) => [n.id, n]));

const LEFT_PANELS = [
  { key: "languages", label: "Languages" },
  { key: "frontend", label: "Frontend" },
  { key: "backend", label: "Backend" },
] as const;

const RIGHT_PANELS = [
  { key: "databases", label: "Databases" },
  { key: "deployment", label: "Deployment" },
  { key: "tools", label: "Tools" },
] as const;

const CATEGORY_LABELS: Record<string, string> = {
  languages: "Languages",
  frontend: "Frontend",
  backend: "Backend",
  databases: "Databases",
  deployment: "Deployment",
  tools: "Tools",
  architecture: "Architecture",
};

/** Engineering Bay — full-stage constellation with readout panels. */
export function StackScene() {
  const { stackCategories } = profile;

  return (
    <div
      className={cn(
        "flex w-full flex-col lg:h-full lg:max-h-[calc(100svh-7rem)]",
        SECTION_CONTENT_STAGE,
      )}
    >
      <div className="grid shrink-0 gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-amber-400/90">
            Engineering Bay
          </p>
          <h2
            data-tour="stack-heading"
            className={cn(
              "mt-2 text-[clamp(1.35rem,4.5vw,1.875rem)] font-semibold tracking-tight",
              SECTION_TYPE.heading,
            )}
          >
            Professional toolkit
          </h2>
        </div>
        <div className={cn("hidden font-mono text-[10px] tracking-wider uppercase lg:block", SECTION_TYPE.meta)}>
          {NODES.length} nodes · full mesh
        </div>
      </div>

      <div className="relative mt-5 min-h-0 flex-1 lg:mt-6">
        <div data-tour="stack-constellation" className="hidden h-full w-full lg:grid lg:grid-cols-[auto_1fr_auto] lg:gap-6">
          <div className={cn("flex w-36 flex-col justify-center gap-3 font-mono text-[9px] tracking-wider uppercase", SECTION_TYPE.label)}>
            {LEFT_PANELS.map(({ key, label }) => (
              <div key={key}>
                <p>{label}</p>
                <p className={cn("mt-1 normal-case leading-relaxed", SECTION_TYPE.meta)}>
                  {stackCategories[key].join(" · ")}
                </p>
              </div>
            ))}
          </div>

          <svg
            viewBox="0 0 560 400"
            className="h-full w-full min-h-[280px]"
            preserveAspectRatio="xMidYMid meet"
            aria-label="Technology constellation diagram"
          >
            <defs>
              <linearGradient id="edgeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(139,92,246,0.08)" />
                <stop offset="50%" stopColor="rgba(167,139,250,0.45)" />
                <stop offset="100%" stopColor="rgba(139,92,246,0.08)" />
              </linearGradient>
            </defs>

            {EDGES.map(([a, b]) => {
              const na = nodeMap[a]!;
              const nb = nodeMap[b]!;
              return (
                <line
                  key={`${a}-${b}`}
                  x1={na.x}
                  y1={na.y}
                  x2={nb.x}
                  y2={nb.y}
                  stroke="url(#edgeGrad)"
                  strokeWidth="1.25"
                />
              );
            })}

            {NODES.map((node) => (
              <g key={node.id}>
                {node.hub && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="36"
                    fill="rgba(139,92,246,0.08)"
                    stroke="rgba(167,139,250,0.35)"
                    strokeWidth="1.5"
                  />
                )}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={node.hub ? 7 : 5}
                  fill={node.hub ? "rgba(196,181,253,0.95)" : "rgba(161,161,170,0.9)"}
                />
                <text
                  x={node.x}
                  y={node.y + (node.hub ? 26 : 20)}
                  textAnchor="middle"
                  className="fill-zinc-200 text-[10px] font-medium"
                  style={{ fontFamily: "var(--font-geist-mono), monospace" }}
                >
                  {node.label}
                </text>
              </g>
            ))}
          </svg>

          <div className={cn("flex w-36 flex-col justify-center gap-3 font-mono text-[9px] tracking-wider uppercase", SECTION_TYPE.label)}>
            {RIGHT_PANELS.map(({ key, label }) => (
              <div key={key}>
                <p>{label}</p>
                <p className={cn("mt-1 normal-case leading-relaxed", SECTION_TYPE.meta)}>
                  {stackCategories[key].join(" · ")}
                </p>
              </div>
            ))}
            <div>
              <p>Architecture</p>
              <p className={cn("mt-1 normal-case leading-relaxed", SECTION_TYPE.meta)}>
                {stackCategories.architecture.join(" · ")}
              </p>
            </div>
          </div>
        </div>

        <div
          className="flex flex-col gap-5 lg:hidden"
          data-tour="stack-constellation"
        >
          {(Object.entries(stackCategories) as [string, readonly string[]][]).map(
            ([category, items]) => (
              <div key={category}>
                <p className={cn("font-mono text-[9px] tracking-widest uppercase", SECTION_TYPE.label)}>
                  {CATEGORY_LABELS[category] ?? category}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {items.map((tech) => (
                    <span
                      key={tech}
                      className={cn(
                        "max-w-full break-words rounded border border-zinc-700/60 bg-zinc-900/80 px-2.5 py-2 font-mono text-[10px]",
                        SECTION_TYPE.body,
                      )}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  );
}
