"use client";

import { useSectionNavigator } from "@/contexts/section-navigator-context";
import { useLgDesktop } from "@/hooks/use-lg-desktop";
import { profile } from "@/data/profile";
import { cn } from "@/lib/cn";
import { isSectionId, type SectionId } from "@/lib/sections";
import { useEffect, useId, useState } from "react";

const navItems = [
  { label: "About", href: "#about" },
  { label: "Work", href: "#work" },
  { label: "Stack", href: "#stack" },
  { label: "Contact", href: "#contact" },
] as const;

export function SiteHeader() {
  const { activeSectionId, navigateTo } = useSectionNavigator();
  const isDesktop = useLgDesktop();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const scrolled = activeSectionId !== "intro";
  const mobileMenuOpen = menuOpen && !isDesktop;

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenuOpen]);

  const goTo = (sectionId: SectionId) => {
    setMenuOpen(false);
    navigateTo(sectionId);
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled || mobileMenuOpen
          ? "border-b border-white/5 bg-[#09090b]/90 backdrop-blur-md"
          : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-[var(--header-height)] max-w-6xl items-center justify-between px-5 sm:px-6 lg:px-8">
        <a
          href="#intro"
          onClick={(e) => {
            e.preventDefault();
            goTo("intro");
          }}
          className="inline-flex min-h-11 items-center text-sm font-medium tracking-tight text-zinc-100 transition-colors hover:text-white"
        >
          {profile.name}
        </a>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {navItems.map((item) => {
            const sectionId = item.href.slice(1);
            const isActive = isSectionId(sectionId) && activeSectionId === sectionId;

            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  if (isSectionId(sectionId)) goTo(sectionId);
                }}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-md px-3 py-2 text-sm transition-colors",
                  isActive ? "text-zinc-100" : "text-zinc-400 hover:text-zinc-100",
                )}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-md text-zinc-200 md:hidden"
          aria-expanded={mobileMenuOpen}
          aria-controls={menuId}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="sr-only">{mobileMenuOpen ? "Close" : "Menu"}</span>
          <span aria-hidden className="relative block h-3.5 w-5">
            <span
              className={cn(
                "absolute inset-x-0 top-0 h-0.5 bg-current transition-transform",
                mobileMenuOpen && "top-1.5 rotate-45",
              )}
            />
            <span
              className={cn(
                "absolute inset-x-0 top-1.5 h-0.5 bg-current transition-opacity",
                mobileMenuOpen && "opacity-0",
              )}
            />
            <span
              className={cn(
                "absolute inset-x-0 top-3 h-0.5 bg-current transition-transform",
                mobileMenuOpen && "top-1.5 -rotate-45",
              )}
            />
          </span>
        </button>
      </div>

      {mobileMenuOpen && (
        <nav
          id={menuId}
          aria-label="Mobile"
          className="border-t border-white/5 bg-[#09090b]/95 px-5 py-3 backdrop-blur-md md:hidden"
        >
          <ul className="flex flex-col">
            {([{ label: "Intro", href: "#intro" }, ...navItems] as const).map((item) => {
              const sectionId = item.href.slice(1);
              const isActive = isSectionId(sectionId) && activeSectionId === sectionId;
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      if (isSectionId(sectionId)) goTo(sectionId);
                    }}
                    className={cn(
                      "flex min-h-11 items-center border-b border-white/[0.04] text-base transition-colors last:border-0",
                      isActive ? "text-white" : "text-zinc-400",
                    )}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
