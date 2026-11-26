"use client";

import type { ReactNode } from "react";
import { AppHeader } from "./app-header";
import { BottomNav } from "./bottom-nav";

type AppShellProps = {
  children: ReactNode;
  showNav?: boolean;
};

export function AppShell({ children, showNav = true }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-paper)] text-[var(--color-ink)]">
      <AppHeader />
      <main
        className={[
          "mx-auto w-full max-w-[var(--content-max)] flex-1 px-4 py-6",
          showNav ? "pb-[calc(var(--bottom-nav-h)+1.5rem)] md:pb-6" : "",
        ].join(" ")}
      >
        {children}
      </main>
      {showNav ? <BottomNav /> : null}
    </div>
  );
}
