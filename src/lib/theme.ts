import { createSignal } from "solid-js";

export type ThemeMode = "light" | "dark";

const STORAGE_KEY = "git-gud-theme";

function detectInitialMode(): ThemeMode {
  if (typeof document !== "undefined" && document.documentElement.classList.contains("dark")) {
    return "dark";
  }
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

const [themeMode, setThemeMode] = createSignal<ThemeMode>(detectInitialMode());

function applyMode(mode: ThemeMode): void {
  setThemeMode(mode);
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", mode === "dark");
  document.documentElement.dataset.theme = mode;
  document.documentElement.style.colorScheme = mode;
}

export function initTheme(): () => void {
  applyMode(detectInitialMode());
  const mq = typeof window !== "undefined" ? window.matchMedia?.("(prefers-color-scheme: dark)") : undefined;
  const onOsChange = (ev: MediaQueryListEvent) => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    applyMode(ev.matches ? "dark" : "light");
  };
  mq?.addEventListener("change", onOsChange);
  return () => mq?.removeEventListener("change", onOsChange);
}

export function currentThemeMode(): ThemeMode {
  return themeMode();
}

export function toggleThemeMode(): void {
  const next: ThemeMode = themeMode() === "dark" ? "light" : "dark";
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // ignore storage errors
  }
  applyMode(next);
}
