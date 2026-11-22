import { useId, useRef, type KeyboardEvent } from "react";
import { useBrandTheme, type BrandMode } from "@/lib/brand-theme";

const MODES: BrandMode[] = ["internal", "external"];

export function BrandModeToggle() {
  const { brandMode, setBrandMode, persistenceUnavailable } = useBrandTheme();
  const group = useRef<HTMLDivElement>(null);
  const statusId = useId();
  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, mode: BrandMode) {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? "internal" : event.key === "End" ? "external" : MODES[1 - MODES.indexOf(mode)];
    setBrandMode(next);
    group.current?.querySelector<HTMLButtonElement>(`[data-brand-choice="${next}"]`)?.focus();
  }
  return (
    <div className="brand-mode-control">
      <div ref={group} className="brand-mode-toggle" role="radiogroup" aria-label="Brand experience" aria-describedby={persistenceUnavailable ? statusId : undefined} data-testid="brand-mode-toggle">
        {MODES.map(mode => (
          <button key={mode} type="button" role="radio" aria-checked={brandMode === mode}
            tabIndex={brandMode === mode ? 0 : -1} data-brand-choice={mode}
            data-testid={`brand-mode-${mode}`} className={brandMode === mode ? "is-selected" : ""}
            aria-label={`${mode === "internal" ? "Internal ZCC Depot" : "External Zendesk"} branding`}
            title={mode === "external" ? "Zendesk-aligned appearance. Does not change access permissions." : "Original ZCC Depot appearance."}
            onClick={() => setBrandMode(mode)} onKeyDown={event => onKeyDown(event, mode)}>
            {mode === "internal" ? "Internal" : "External"}
          </button>
        ))}
      </div>
      {persistenceUnavailable && <span id={statusId} className="brand-mode-status" role="status">Brand choice is temporary: browser storage is unavailable.</span>}
    </div>
  );
}
