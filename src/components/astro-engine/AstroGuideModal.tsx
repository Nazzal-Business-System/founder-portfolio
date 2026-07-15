"use client";

import type { AstroGuideMessage } from "@/lib/astro-engine/astro-guide-messages";
import type { AstroTourStep } from "@/lib/astro-tour/astro-tour-steps";
import {
  TOUR_MODAL_DIALOG_Z_INDEX,
  TOUR_MODAL_Z_INDEX,
} from "@/lib/astro-tour/tour-layer-z-index";
import { cn } from "@/lib/cn";
import { useEffect, useRef } from "react";

type AstroGuideModalTourProps = {
  step: AstroTourStep;
  stepIndex: number;
  totalSteps: number;
  onNext: () => void;
  onBack: () => void;
  onExit: () => void;
  isTransitioning: boolean;
};

type AstroGuideModalProps = {
  open: boolean;
  onClose: () => void;
  content?: AstroGuideMessage;
  sleepSafe?: boolean;
  onStartTour?: () => void;
  tour?: AstroGuideModalTourProps;
};

/**
 * Desktop (lg+): fixed beside Astro — upper-left of the right strip.
 * Fallback: centered when Astro is hidden below lg or space is tight.
 */
export function AstroGuideModal({
  open,
  onClose,
  content,
  sleepSafe = false,
  onStartTour,
  tour,
}: AstroGuideModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const primaryActionRef = useRef<HTMLButtonElement>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);

  const isTourMode = Boolean(tour);
  const tourSleepSafe = tour?.step.sleepSafe ?? false;

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (isTourMode && tour) {
        if (event.key === "Escape") {
          event.preventDefault();
          tour.onExit();
          return;
        }
        if (tour.isTransitioning) return;
        if (event.key === "Enter" || event.key === "ArrowRight") {
          event.preventDefault();
          tour.onNext();
          return;
        }
        if (event.key === "ArrowLeft" && tour.stepIndex > 0) {
          event.preventDefault();
          tour.onBack();
          return;
        }
        return;
      }

      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isTourMode, onClose, open, tour]);

  useEffect(() => {
    if (!open) return;
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;
    (isTourMode ? nextButtonRef.current : primaryActionRef.current)?.focus({
      preventScroll: true,
    });
  }, [isTourMode, open, content?.title, tour?.step.title]);

  if (!open) return null;

  const runGuideAction = (action: NonNullable<AstroGuideMessage["action"]>) => {
    switch (action.type) {
      case "close":
        onClose();
        break;
      case "mailto":
        window.location.href = action.href;
        onClose();
        break;
      case "hash":
        window.location.hash = action.href.replace(/^#/, "");
        onClose();
        break;
      case "start-tour":
        onStartTour?.();
        break;
    }
  };

  const renderGuideBody = () => {
    if (!content) return null;

    return (
      <>
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-violet-300/90">
              {content.eyebrow}
            </p>
            <h2 id="astro-guide-modal-title" className="mt-1 text-lg font-semibold text-zinc-50">
              {content.title}
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="rounded-lg border border-zinc-600/80 bg-zinc-900/80 px-2.5 py-1 text-xs text-zinc-300 transition-colors hover:border-violet-500/50 hover:bg-zinc-800 hover:text-zinc-100"
            aria-label="Close guide"
          >
            ✕
          </button>
        </div>

        <p id="astro-guide-modal-body" className="text-sm leading-relaxed text-zinc-300">
          {content.message}
        </p>

        {content.supportingLine ? (
          <p className="mt-3 text-xs leading-relaxed text-zinc-500">{content.supportingLine}</p>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "rounded-full border px-3 py-1 text-[11px]",
              sleepSafe
                ? "border-emerald-500/35 bg-emerald-950/40 text-emerald-100"
                : "border-violet-500/40 bg-violet-950/50 text-violet-100",
            )}
          >
            {content.sectionLabel}
          </span>
        </div>

        <div className="mt-5 flex flex-col gap-2">
          {content.action ? (
            <button
              ref={primaryActionRef}
              type="button"
              onClick={() => runGuideAction(content.action!)}
              className="w-full rounded-lg border border-violet-500/40 bg-violet-950/50 px-4 py-2.5 text-xs font-medium tracking-wide text-violet-100 transition-colors hover:border-violet-400/55 hover:bg-violet-900/50"
            >
              {content.action.label}
            </button>
          ) : null}
          {content.secondaryAction ? (
            <button
              type="button"
              onClick={() => runGuideAction(content.secondaryAction!)}
              className="w-full rounded-lg border border-zinc-600/70 bg-zinc-900/60 px-4 py-2.5 text-xs font-medium tracking-wide text-zinc-300 transition-colors hover:border-zinc-500 hover:bg-zinc-800/80"
            >
              {content.secondaryAction.label}
            </button>
          ) : null}
        </div>
      </>
    );
  };

  const renderTourBody = () => {
    if (!tour) return null;
    const { step, stepIndex, totalSteps, onNext, onBack, onExit, isTransitioning } = tour;
    const isLast = stepIndex >= totalSteps - 1;

    return (
      <>
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-violet-300/90">
              {step.eyebrow}
            </p>
            <h2 id="astro-guide-modal-title" className="mt-1 text-lg font-semibold text-zinc-50">
              {step.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="rounded-lg border border-zinc-600/80 bg-zinc-900/80 px-2.5 py-1 text-xs text-zinc-300 transition-colors hover:border-violet-500/50 hover:bg-zinc-800 hover:text-zinc-100"
            aria-label="Exit tour"
          >
            ✕
          </button>
        </div>

        <p id="astro-guide-modal-body" className="text-sm leading-relaxed text-zinc-300">
          {step.message}
        </p>

        {step.supportingLine ? (
          <p className="mt-3 text-xs leading-relaxed text-zinc-500">{step.supportingLine}</p>
        ) : null}

        <p className="mt-4 font-mono text-[10px] tracking-wider text-zinc-500">
          Step {stepIndex + 1} / {totalSteps}
          {tourSleepSafe ? " · sleep-safe" : ""}
        </p>

        <div className="mt-5 flex flex-col gap-2">
          {isLast && step.finishAction ? (
            <a
              href={step.finishAction.href}
              onClick={(e) => {
                e.preventDefault();
                window.location.href = step.finishAction!.href;
                onExit();
              }}
              className="flex w-full items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-2.5 text-xs font-medium tracking-wide text-emerald-100 transition-colors hover:border-emerald-400/55 hover:bg-emerald-900/40"
            >
              {step.finishAction.label}
            </a>
          ) : null}

          <button
            ref={nextButtonRef}
            type="button"
            disabled={isTransitioning}
            onClick={onNext}
            className="w-full rounded-lg border border-violet-500/40 bg-violet-950/50 px-4 py-2.5 text-xs font-medium tracking-wide text-violet-100 transition-colors hover:border-violet-400/55 hover:bg-violet-900/50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isTransitioning ? "Moving…" : step.nextLabel}
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={stepIndex === 0 || isTransitioning}
              onClick={onBack}
              className="flex-1 rounded-lg border border-zinc-600/70 bg-zinc-900/60 px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-zinc-800/80 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Back
            </button>
            <button
              type="button"
              onClick={onExit}
              className="flex-1 rounded-lg border border-zinc-600/70 bg-zinc-900/60 px-3 py-2 text-xs font-medium text-zinc-400 transition-colors hover:bg-zinc-800/80"
            >
              Exit tour
            </button>
          </div>
        </div>
      </>
    );
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0"
      style={{ zIndex: isTourMode ? TOUR_MODAL_Z_INDEX : 60 }}
    >
      <button
        type="button"
        aria-label={isTourMode ? "Exit tour backdrop" : "Close guide backdrop"}
        className={cn(
          "absolute inset-0",
          isTourMode ? "bg-transparent" : "bg-black/28 backdrop-blur-[2px]",
        )}
        onClick={isTourMode ? tour?.onExit : onClose}
      />

      <div
        role="dialog"
        aria-labelledby="astro-guide-modal-title"
        aria-describedby="astro-guide-modal-body"
        aria-modal="true"
        className="pointer-events-auto fixed w-[min(92vw,320px)] max-lg:left-1/2 max-lg:top-1/2 max-lg:-translate-x-1/2 max-lg:-translate-y-1/2 lg:right-[30vw] lg:top-[clamp(5.5rem,30vh,34vh)] lg:translate-x-0 lg:translate-y-0"
        style={{ zIndex: isTourMode ? TOUR_MODAL_DIALOG_Z_INDEX : 61 }}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative overflow-hidden rounded-2xl border border-violet-500/45 bg-gradient-to-br from-zinc-950/94 via-violet-950/40 to-zinc-950/92 p-5 shadow-[0_0_72px_rgba(124,58,237,0.28)] backdrop-blur-xl">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-violet-500/25 blur-2xl"
          />
          {isTourMode ? renderTourBody() : renderGuideBody()}
        </div>
      </div>
    </div>
  );
}
