"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "color-scheme";

export function ThemeToggle() {
  const [resolvedDark, setResolvedDark] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const sync = () => {
      const stored = localStorage.getItem(STORAGE_KEY);
      const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
      if (meta) {
        meta.content = stored === "light" || stored === "dark" ? stored : "light dark";
      }
      const isDark = stored === "dark" || (stored !== "light" && media.matches);
      setResolvedDark(isDark);
    };

    sync();
    media.addEventListener("change", sync);
    window.addEventListener("storage", sync);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const handleToggle = () => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const systemIsDark = media.matches;
    const target = resolvedDark ? "light" : "dark";

    if ((target === "dark") === systemIsDark) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, target);
    }

    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (meta) {
      const stored = localStorage.getItem(STORAGE_KEY);
      meta.content = stored ?? "light dark";
    }
    setResolvedDark(target === "dark");
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={resolvedDark ? "Switch to light theme" : "Switch to dark theme"}
      title={resolvedDark ? "Switch to light theme" : "Switch to dark theme"}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition hover:bg-surface-muted"
    >
      {resolvedDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
