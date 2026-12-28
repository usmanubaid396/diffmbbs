import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const THEME_KEY = "diff-theme";
const THEME_EVENT = "diff-theme-change";

function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle("theme-dark", dark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#101e32" : "#ffffff");
  document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", dark ? "dark" : "light");
  try {
    localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  } catch {
    // Fallback if localStorage is unavailable.
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function useInterfaceTheme() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const sync = () => setDark(document.documentElement.classList.contains("theme-dark"));
    sync();
    window.addEventListener(THEME_EVENT, sync);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== THEME_KEY) return;
      const isDark = event.newValue === "dark";
      document.documentElement.classList.toggle("theme-dark", isDark);
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isDark ? "#101e32" : "#ffffff");
      document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", isDark ? "dark" : "light");
      sync();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(THEME_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return {dark, setDark: applyTheme};
}

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const {dark}=useInterfaceTheme();
  return (
    <button
      type="button"
      onClick={() => applyTheme(!dark)}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark}
      title={dark ? "Light mode" : "Dark mode"}
      className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-xl border border-line bg-paper px-3 text-xs font-semibold text-ink transition-all hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent shadow-2xs ${compact ? "min-w-9" : "w-full"}`}
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      {!compact && (dark ? "Light mode" : "Dark mode")}
    </button>
  );
}

export function AppearanceSettings() {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="font-semibold">Interface theme</h2>
        <p className="text-sm text-ink-soft">Switch between dark mode and clean daylight mode.</p>
      </div>
      <ThemeToggle />
    </section>
  );
}
