"use client";

import { profile } from "@/data/profile";
import { useWorkScene } from "@/contexts/work-scene-context";
import { SECTION_CONTENT_STAGE, SECTION_TYPE } from "@/components/experience/section-ui";
import { cn } from "@/lib/cn";
import {
  externalLinkProps,
  getProjectOpenLabel,
  getProjectOpenUrl,
} from "@/lib/site-links";

const projects = profile.projects;
const HIGHLIGHT_SLOTS = 4;

function HudCorners() {
  return (
    <>
      <span
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 h-6 w-6 border-t-2 border-l-2 border-cyan-400/50"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute top-0 right-0 h-6 w-6 border-t-2 border-r-2 border-cyan-400/50"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-0 h-6 w-6 border-b-2 border-l-2 border-cyan-400/35"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute right-0 bottom-0 h-6 w-6 border-r-2 border-b-2 border-cyan-400/35"
      />
    </>
  );
}

function ProjectCta({ nodeLabel }: { nodeLabel: string }) {
  const url = getProjectOpenUrl(nodeLabel);

  if (!url) {
    return (
      <button
        type="button"
        disabled
        aria-disabled="true"
        className={cn(
          "mt-4 inline-flex min-h-11 w-full shrink-0 cursor-not-allowed items-center justify-center border border-zinc-700/60 bg-zinc-900/50 px-3 py-2.5 font-mono text-[10px] tracking-widest uppercase",
          SECTION_TYPE.label,
        )}
      >
        Case study · locked
      </button>
    );
  }

  return (
    <a
      href={url}
      {...externalLinkProps}
      className={cn(
        "mt-4 inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 border border-cyan-400/45 bg-cyan-500/10 px-3 py-2.5",
        "font-mono text-[10px] tracking-widest text-cyan-100 uppercase",
        "transition-colors hover:border-cyan-300/60 hover:bg-cyan-500/15",
      )}
    >
      {getProjectOpenLabel(nodeLabel)}
      <span aria-hidden className="text-[11px] leading-none opacity-80">
        ↗
      </span>
    </a>
  );
}

/** Mission Control — project showcase; fluid height on mobile, fixed stage on desktop. */
export function WorkScene() {
  const { activeProjectIndex, setActiveProjectIndex } = useWorkScene();
  const active = projects[activeProjectIndex]!;

  return (
    <div
      className={cn(
        "flex w-full flex-col lg:h-full lg:max-h-[calc(100svh-7rem)]",
        SECTION_CONTENT_STAGE,
      )}
    >
      <p className={cn("font-mono text-[10px] tracking-[0.35em] uppercase", "text-cyan-400")}>
        Mission Control
      </p>
      <p className={cn("mt-2 max-w-2xl text-sm", SECTION_TYPE.meta)}>{profile.workContext}</p>

      <div
        role="tablist"
        aria-label="Select mission"
        data-tour="work-tabs"
        className="-mx-1 mt-4 flex w-[calc(100%+0.5rem)] shrink-0 gap-0 overflow-x-auto overscroll-x-contain border-b border-white/10 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {projects.map((project, index) => {
          const isActive = activeProjectIndex === index;
          return (
            <button
              key={project.title}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveProjectIndex(index)}
              onMouseEnter={() => setActiveProjectIndex(index)}
              className={cn(
                "relative min-h-11 min-w-[4.75rem] shrink-0 px-4 py-3 font-mono text-[11px] tracking-wider uppercase transition-colors sm:min-w-0 sm:flex-1 sm:px-6 sm:text-xs",
                isActive ? "text-cyan-100" : cn(SECTION_TYPE.meta, "hover:text-zinc-300"),
              )}
            >
              {project.nodeLabel}
              {isActive && (
                <span
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-cyan-400 to-violet-500/70"
                />
              )}
            </button>
          );
        })}
      </div>

      <div
        data-tour="work-project"
        className={cn(
          "relative mt-5 border border-white/10 bg-[#08080c]/70 p-5 sm:p-8",
          "lg:h-[26rem] lg:shrink-0 lg:overflow-hidden",
        )}
      >
        <HudCorners />

        <div className="grid grid-cols-1 gap-6 lg:h-full lg:grid-cols-[minmax(0,1fr)_13rem] lg:gap-8">
          <div className="flex min-h-0 min-w-0 flex-col">
            <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] tracking-wider uppercase">
              <span className="text-cyan-300">Mission · {active.nodeLabel}</span>
              <span className={SECTION_TYPE.label}>|</span>
              <span className={SECTION_TYPE.meta}>{active.status}</span>
              <span className={SECTION_TYPE.label}>|</span>
              <span className={SECTION_TYPE.meta}>{active.category}</span>
            </div>

            <h3
              className={cn(
                "mt-4 text-[clamp(1.5rem,5vw,2.25rem)] font-semibold tracking-tight lg:line-clamp-1 lg:text-4xl",
                SECTION_TYPE.heading,
              )}
            >
              {active.title}
            </h3>
            <p className="mt-2 text-base text-violet-200 sm:text-lg lg:line-clamp-1">
              {active.subtitle}
            </p>

            <p
              className={cn(
                "mt-5 text-base leading-relaxed lg:line-clamp-3",
                SECTION_TYPE.body,
              )}
            >
              {active.description}
            </p>

            <p className={cn("mt-4 shrink-0 font-mono text-[10px] uppercase", SECTION_TYPE.meta)}>
              Operator · {active.role}
            </p>

            <ul className="mt-6 grid shrink-0 gap-2.5 sm:grid-cols-2">
              {Array.from({ length: HIGHLIGHT_SLOTS }, (_, i) => {
                const item = active.highlights[i];
                return (
                  <li
                    key={item ?? `slot-${i}`}
                    className={cn(
                      "flex min-h-[1.25rem] items-start gap-2 font-mono text-xs",
                      item ? SECTION_TYPE.body : "hidden sm:invisible sm:flex",
                    )}
                    aria-hidden={!item}
                  >
                    <span className="text-cyan-400">▸</span>
                    <span className="min-w-0 break-words">{item ?? "—"}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div
            data-tour="work-stack"
            className="flex min-h-0 flex-col border-t border-white/10 pt-6 lg:w-[13rem] lg:shrink-0 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6"
          >
            <p
              className={cn(
                "shrink-0 font-mono text-[9px] tracking-[0.25em] uppercase",
                SECTION_TYPE.label,
              )}
            >
              Stack loadout
            </p>
            <ul className="mt-4 min-h-0 space-y-2 lg:flex-1 lg:overflow-y-auto lg:pr-1">
              {active.stack.map((item) => (
                <li
                  key={item}
                  className={cn("font-mono text-[11px] leading-snug break-words", SECTION_TYPE.body)}
                >
                  {item}
                </li>
              ))}
            </ul>

            <ProjectCta nodeLabel={active.nodeLabel} />
          </div>
        </div>
      </div>
    </div>
  );
}
