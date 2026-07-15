import { profile } from "@/data/profile";
import { SECTION_CONTENT_STAGE, SECTION_TYPE } from "@/components/experience/section-ui";
import { cn } from "@/lib/cn";

/** Captain's Log — vertical journey timeline. */
export function AboutScene() {
  return (
    <div className={SECTION_CONTENT_STAGE}>
      <div className="mb-8 flex items-end justify-between gap-6 border-b border-white/[0.08] pb-5">
        <div>
          <p className={cn("font-mono text-[10px] tracking-[0.3em] uppercase", SECTION_TYPE.accent)}>
            Captain&apos;s Log
          </p>
          <h2
            data-tour="about-heading"
            className={cn(
              "mt-2 text-[clamp(1.5rem,5vw,2.25rem)] font-semibold tracking-tight",
              SECTION_TYPE.heading,
            )}
          >
            Building systems that scale
          </h2>
        </div>
        <p
          className={cn(
            "hidden shrink-0 font-mono text-[10px] tracking-wider uppercase sm:block",
            SECTION_TYPE.label,
          )}
        >
          STARDATE · NBS-26
        </p>
      </div>

      <ol data-tour="about-summary" className="relative space-y-0">
        <div
          aria-hidden
          className="absolute top-3 bottom-3 left-[7px] w-px bg-gradient-to-b from-violet-500/60 via-violet-500/25 to-transparent"
        />

        {profile.aboutLog.map((entry, index) => (
          <li
            key={entry.stamp}
            className={cn(
              "relative flex gap-4 pb-10 sm:gap-8",
              index === profile.aboutLog.length - 1 && "pb-0",
            )}
          >
            <div className="relative z-[1] mt-1.5 flex shrink-0 flex-col items-center">
              <span
                aria-hidden
                className={cn(
                  "size-3.5 rounded-full border-2 bg-[#09090b]",
                  index === 0
                    ? "border-violet-400 shadow-[0_0_14px_rgba(167,139,250,0.7)]"
                    : "border-violet-500/50",
                )}
              />
            </div>

            <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-[minmax(5.5rem,7rem)_minmax(0,1fr)] sm:gap-8">
              <div className="pt-0.5">
                <p className={cn("font-mono text-[9px] tracking-[0.2em] uppercase", SECTION_TYPE.label)}>
                  {entry.stamp}
                </p>
                <p
                  className={cn(
                    "mt-1 text-xs font-medium tracking-wide uppercase",
                    SECTION_TYPE.accent,
                  )}
                >
                  {entry.phase}
                </p>
              </div>

              <div className="min-w-0">
                <h3 className={cn("text-lg font-medium sm:text-xl", SECTION_TYPE.heading)}>
                  {entry.title}
                </h3>
                <p className={cn("mt-2 max-w-3xl text-base leading-relaxed", SECTION_TYPE.body)}>
                  {entry.body}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
