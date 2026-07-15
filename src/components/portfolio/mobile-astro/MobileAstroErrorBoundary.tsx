"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { logMobileAstroDevError } from "@/lib/astro-engine/mobile-astro-guards";

type Props = {
  fallback: ReactNode;
  children: ReactNode;
  onError?: () => void;
};

type State = { failed: boolean };

/** Catches GLTF/R3F render failures — visitor sees CSS fallback, not an error UI. */
export class MobileAstroErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    logMobileAstroDevError("render failure", { error, info });
    this.props.onError?.();
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}
