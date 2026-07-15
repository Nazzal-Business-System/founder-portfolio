"use client";

import { AstroCanvas } from "@/components/astro-engine/AstroCanvas";
import type { AstroGuideClickOptions } from "@/lib/astro-engine/astro-guide-messages";
import type { AstroAnimId } from "@/lib/astro-engine/animations";
import type { AstroEngineConfig } from "@/lib/astro-engine/config";
import { checkWebGLSupport } from "@/lib/webgl-support";
import { memo, useCallback, useState, useSyncExternalStore } from "react";

function subscribeNoop() {
  return () => {};
}

function useWebGLSupported() {
  return useSyncExternalStore(subscribeNoop, checkWebGLSupport, () => false);
}

type PortfolioAstroCanvasProps = {
  config: AstroEngineConfig;
  modalOpen?: boolean;
  onAstroClick?: (options?: AstroGuideClickOptions) => void;
  playAnimationRef?: React.MutableRefObject<((id: AstroAnimId) => void) | null>;
  currentAnimIdRef?: React.MutableRefObject<string>;
  onFootLockReady: (
    restFeetOffsetY: number,
    options?: { mode?: "initial" | "standing" },
  ) => void;
};

function AstroStagePlaceholder({ visible }: { visible: boolean }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 flex items-end justify-center pb-[18%] transition-opacity duration-300"
      style={{ opacity: visible ? 1 : 0 }}
    >
      <div className="relative flex h-[min(52vh,420px)] w-[min(70%,280px)] flex-col items-center justify-end">
        <div className="absolute bottom-[12%] h-[70%] w-[42%] rounded-full bg-violet-500/10 blur-2xl motion-safe:animate-pulse" />
        <div className="relative mb-2 h-2.5 w-28 rounded-full bg-violet-400/25 shadow-[0_0_28px_rgba(167,139,250,0.35)]" />
        <p className="font-mono text-[9px] tracking-[0.35em] text-violet-200/55 uppercase">
          Astro
        </p>
      </div>
    </div>
  );
}

function PortfolioAstroCanvasInner({
  config,
  modalOpen,
  onAstroClick,
  playAnimationRef,
  currentAnimIdRef,
  onFootLockReady,
}: PortfolioAstroCanvasProps) {
  const webglSupported = useWebGLSupported();
  const [modelReady, setModelReady] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const handleLoadStatus = useCallback((status: { ok: boolean; clipName: string | null }) => {
    if (status.ok) setModelReady(true);
  }, []);

  if (!webglSupported) {
    return (
      <div className="absolute inset-0" aria-hidden>
        <AstroStagePlaceholder visible />
      </div>
    );
  }

  const showPlaceholder = !modelReady || contextLost;

  return (
    <div className="absolute inset-0">
      <AstroStagePlaceholder visible={showPlaceholder} />
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{ opacity: modelReady && !contextLost ? 1 : 0 }}
      >
        <AstroCanvas
          config={config}
          modalOpen={modalOpen}
          onAstroClick={onAstroClick}
          playAnimationRef={playAnimationRef}
          currentAnimIdRef={currentAnimIdRef}
          onFootLockReady={onFootLockReady}
          onLoadStatus={handleLoadStatus}
          onContextLostChange={setContextLost}
        />
      </div>
    </div>
  );
}

export const PortfolioAstroCanvas = memo(PortfolioAstroCanvasInner);
