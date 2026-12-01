"use client";

import type { ReactNode } from "react";
import { AppHeader } from "./app-header";
import { BottomNav } from "./bottom-nav";

type AppShellProps = {
  children: ReactNode;
  showNav?: boolean;
  /** Element id that keeps the header in dark (hero) tone while visible. */
  darkZoneId?: string | null;
  initialHeaderTone?: "dark" | "light";
};

export function AppShell({
  children,
  showNav = true,
  darkZoneId = null,
  initialHeaderTone = "light",
}: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-paper)] text-[var(--color-ink)]">
      <AppHeader darkZoneId={darkZoneId} initialTone={initialHeaderTone} />
      <main
        className={[
          "mx-auto w-full max-w-[var(--content-max)] flex-1 px-4 pb-6 pt-[calc(var(--header-h)+1.25rem)]",
          showNav ? "pb-[calc(var(--bottom-nav-h)+1.5rem)] md:pb-6" : "",
        ].join(" ")}
      >
        {children}
      </main>
      {showNav ? <BottomNav /> : null}
    </div>
  );
}
