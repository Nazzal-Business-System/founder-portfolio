"use client";

import { profile } from "@/data/profile";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const MAX_PROJECT_INDEX = profile.projects.length - 1;

type WorkSceneContextValue = {
  activeProjectIndex: number;
  setActiveProjectIndex: (index: number) => void;
};

const WorkSceneContext = createContext<WorkSceneContextValue | null>(null);

export function WorkSceneProvider({ children }: { children: ReactNode }) {
  const [activeProjectIndex, setActiveProjectIndexState] = useState(0);

  const setActiveProjectIndex = useCallback((index: number) => {
    setActiveProjectIndexState(Math.max(0, Math.min(index, MAX_PROJECT_INDEX)));
  }, []);

  const value = useMemo(
    () => ({ activeProjectIndex, setActiveProjectIndex }),
    [activeProjectIndex, setActiveProjectIndex],
  );

  return (
    <WorkSceneContext.Provider value={value}>{children}</WorkSceneContext.Provider>
  );
}

export function useWorkScene() {
  const context = useContext(WorkSceneContext);
  if (!context) {
    throw new Error("useWorkScene must be used within WorkSceneProvider");
  }
  return context;
}
