import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { isBrandMode, notifyBrandEmbeds, type BrandMode } from "./brand-embed";

export type { BrandMode } from "./brand-embed";
export const BRAND_STORAGE_KEY = "zcc-depot:brand-mode";

export function readBrandPreference(): BrandMode {
  try {
    const saved = localStorage.getItem(BRAND_STORAGE_KEY);
    return isBrandMode(saved) ? saved : "internal";
  } catch {
    return "internal";
  }
}

/** Called before React mounts, so a saved External choice does not flash Internal. */
export function initializeBrandTheme() {
  if (typeof document !== "undefined") document.documentElement.dataset.brandMode = readBrandPreference();
}

type BrandThemeContext = {
  brandMode: BrandMode;
  setBrandMode: (mode: BrandMode) => void;
  persistenceUnavailable: boolean;
};
const Context = createContext<BrandThemeContext | null>(null);

export function BrandThemeProvider({ children }: { children: ReactNode }) {
  const [brandMode, setMode] = useState<BrandMode>(readBrandPreference);
  const [persistenceUnavailable, setPersistenceUnavailable] = useState(false);
  const setBrandMode = useCallback((mode: BrandMode) => {
    if (!isBrandMode(mode)) return;
    setMode(mode);
    try {
      localStorage.setItem(BRAND_STORAGE_KEY, mode);
      setPersistenceUnavailable(false);
    } catch {
      // The preference still works in memory; tell the user it cannot survive a refresh.
      setPersistenceUnavailable(true);
    }
  }, []);

  useLayoutEffect(() => {
    const changed = document.documentElement.dataset.brandMode !== undefined && document.documentElement.dataset.brandMode !== brandMode;
    if (changed) document.documentElement.classList.add("brand-switching");
    document.documentElement.dataset.brandMode = brandMode;
    notifyBrandEmbeds(brandMode);
    const timer = changed ? window.setTimeout(() => document.documentElement.classList.remove("brand-switching"), 250) : undefined;
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      document.documentElement.classList.remove("brand-switching");
    };
  }, [brandMode]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === BRAND_STORAGE_KEY || event.key === null) {
        setMode(isBrandMode(event.newValue) ? event.newValue : "internal");
      }
    };
    const onFrameLoad = (event: Event) => {
      if (event.target instanceof HTMLIFrameElement && event.target.hasAttribute("data-brand-theme-embed")) {
        notifyBrandEmbeds(brandMode);
      }
    };
    window.addEventListener("storage", onStorage);
    document.addEventListener("load", onFrameLoad, true);
    return () => {
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("load", onFrameLoad, true);
    };
  }, [brandMode]);

  const value = useMemo(() => ({ brandMode, setBrandMode, persistenceUnavailable }), [brandMode, setBrandMode, persistenceUnavailable]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useBrandTheme() {
  const value = useContext(Context);
  if (!value) throw new Error("useBrandTheme must be used within BrandThemeProvider");
  return value;
}
