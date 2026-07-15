import { profile } from "@/data/profile";
import { IntroMobileAstroSlot } from "@/components/portfolio/IntroMobileAstroSlot";
import { SECTION_CONTENT_STAGE, SECTION_TYPE } from "@/components/experience/section-ui";
import { cn } from "@/lib/cn";

/** Arrival Deck — typography-led; mobile stacks identity then brand visual. */
export function IntroScene() {
  return (
    <div className={cn("relative", SECTION_CONTENT_STAGE)}>
      <p
        className={cn(
          "text-[10px] font-medium tracking-[0.45em] uppercase sm:tracking-[0.55em]",
          SECTION_TYPE.label,
        )}
      >
        Arrival · 01
      </p>

      <h1
        data-tour="intro-heading"
        className={cn(
          "mt-4 font-semibold tracking-[-0.045em] text-white sm:mt-8",
          "text-[clamp(2.4rem,10.5vw,7.5rem)] leading-[0.9]",
        )}
      >
        {profile.name.split(" ").map((part, i) => (
          <span key={part} className={cn("block", i === 1 && "text-zinc-100")}>
            {part}
          </span>
        ))}
      </h1>

      <div data-tour="intro-statement">
        <p
          className={cn(
            "mt-4 text-base font-medium tracking-tight sm:mt-6 sm:text-xl",
            SECTION_TYPE.heading,
          )}
        >
          {profile.role}
        </p>

        <p
          className={cn(
            "mt-4 max-w-2xl text-[clamp(1.05rem,4vw,1.5rem)] leading-snug sm:mt-8 sm:text-2xl",
            SECTION_TYPE.body,
          )}
        >
          {profile.intro.lines.map((line, index) => (
            <span key={line}>
              {line}
              {index < profile.intro.lines.length - 1 && <br />}
            </span>
          ))}
        </p>

        <p
          className={cn(
            "mt-3 max-w-xl text-[0.9rem] leading-relaxed sm:mt-6 sm:text-lg max-[360px]:line-clamp-3",
            SECTION_TYPE.meta,
          )}
        >
          {profile.intro.supporting}
        </p>
      </div>

      <div
        aria-hidden
        className="mt-5 h-px w-28 bg-gradient-to-r from-violet-500/60 via-violet-400/25 to-transparent sm:mt-12 sm:w-40"
      />

      <div
        data-tour="intro-cta"
        className="mt-5 flex w-full flex-col gap-2.5 sm:mt-10 sm:max-w-md sm:flex-row sm:items-center sm:gap-4"
      >
        <a
          href="#work"
          className="inline-flex min-h-11 items-center justify-center border border-violet-400/40 bg-violet-500/10 px-5 text-sm font-medium text-zinc-50 transition-colors hover:border-violet-300/55 hover:bg-violet-500/15 sm:justify-start sm:border-0 sm:bg-transparent sm:px-0"
        >
          <span className="border-b border-transparent pb-0.5 sm:border-violet-400/50">
            View Work
          </span>
          <span aria-hidden className="ml-2 text-violet-400">
            →
          </span>
        </a>
        <a
          href="#contact"
          className={cn(
            "inline-flex min-h-11 items-center justify-center border border-white/10 px-5 text-sm font-medium transition-colors hover:text-zinc-200 sm:justify-start sm:border-0 sm:px-0",
            SECTION_TYPE.body,
          )}
        >
          Contact
        </a>
      </div>

      <IntroMobileAstroSlot />

      <p
        className={cn(
          "mt-8 text-[10px] tracking-[0.35em] uppercase sm:mt-12 lg:mt-16",
          SECTION_TYPE.label,
        )}
      >
        {profile.location}
      </p>
    </div>
  );
}
