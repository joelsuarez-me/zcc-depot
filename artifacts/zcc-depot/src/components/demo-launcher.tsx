import type { CSSProperties, ReactNode } from "react";
import { Link } from "wouter";
import "./demo-launcher.css";

type Choice = { key: string; label: string; sub: string; href: string; color: string; soon?: boolean; art: ReactNode };

const S = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const choices: Choice[] = [
  { key: "moments", label: "Demo Moments", sub: "Connected call journey", href: "/demos/moments", color: "#D1F470", art: (
    <svg viewBox="0 0 64 64" aria-hidden><rect x="10" y="16" width="30" height="22" rx="4" className="dl-plane" /><rect x="22" y="26" width="30" height="22" rx="4" className="dl-face" /><path {...S} d="M28 37l6 4 10-9" className="dl-trace" /><circle cx="48" cy="18" r="3" className="dl-dot" /><path {...S} d="M48 10v3M48 23v3M40 18h3M53 18h3" /></svg>) },
  { key: "blueprint", label: "Demo Blueprint", sub: "Seven-stage plan", href: "/demos#agenda", color: "#8DE2D8", art: (
    <svg viewBox="0 0 64 64" aria-hidden><rect x="10" y="12" width="44" height="40" rx="5" className="dl-plane" /><path {...S} d="M10 24h44M22 24v28" opacity=".5" /><path {...S} d="M28 32h18M28 39h12M28 46h16" className="dl-trace" /><circle cx="16" cy="32" r="2.2" className="dl-dot" /><circle cx="16" cy="40" r="2.2" /><circle cx="16" cy="47" r="2.2" /></svg>) },
  { key: "environment", label: "Demo Environment", sub: "Instance details", href: "/demos/instance-details", color: "#C6B3FF", art: (
    <svg viewBox="0 0 64 64" aria-hidden><path d="M32 8l20 11v24L32 54 12 43V19z" className="dl-plane" /><path {...S} d="M12 19l20 11 20-11M32 30v24" /><path {...S} d="M22 14l20 11" className="dl-trace" /><circle cx="32" cy="30" r="3" className="dl-dot" /></svg>) },
  { key: "research", label: "Demo Research", sub: "Customer brief", href: "/demos/brief", color: "#FFD18A", art: (
    <svg viewBox="0 0 64 64" aria-hidden><rect x="12" y="10" width="28" height="36" rx="4" className="dl-plane" /><path {...S} d="M18 20h16M18 27h12M18 34h14" opacity=".6" /><circle cx="40" cy="38" r="10" className="dl-face" /><path {...S} d="M47 45l8 8" className="dl-trace" /><circle cx="40" cy="38" r="3" className="dl-dot" /></svg>) },
  { key: "agenda", label: "Demo Agenda", sub: "Build the run of show", href: "/agenda", color: "#FFB8A2", art: (
    <svg viewBox="0 0 64 64" aria-hidden><rect x="10" y="14" width="44" height="38" rx="5" className="dl-plane" /><path {...S} d="M10 24h44M20 10v8M44 10v8" /><rect x="17" y="30" width="12" height="7" rx="2" className="dl-face" /><rect x="33" y="40" width="14" height="7" rx="2" className="dl-face" /><path {...S} d="M29 34c6 0 4 9 4 9" className="dl-trace" /></svg>) },
  { key: "journey", label: "Demo Journey", sub: "Story mode", href: "/demos/journey", color: "#99D5FF", soon: true, art: (
    <svg viewBox="0 0 64 64" aria-hidden><path {...S} d="M10 48c10-2 8-18 20-18s10-16 24-18" className="dl-trace" /><circle cx="10" cy="48" r="4" className="dl-face" /><circle cx="30" cy="30" r="3.4" className="dl-plane" /><circle cx="54" cy="12" r="4" className="dl-dot" /><path {...S} d="M40 50h14M44 44h10" opacity=".45" /></svg>) },
  { key: "now", label: "Demo Now", sub: "Lead journey simulation", href: "/navigate-2", color: "#D1F470", art: (
    <svg viewBox="0 0 64 64" aria-hidden><circle cx="32" cy="32" r="22" className="dl-plane" /><circle cx="32" cy="32" r="14" {...S} className="dl-trace" /><path d="M27 23l14 9-14 9z" className="dl-face" /><circle cx="50" cy="16" r="3" className="dl-dot" /></svg>) },
];

export function DemoLauncher() {
  return (
    <div className="dl-wrap">
      <nav className="dl-grid" aria-label="Demo launcher" data-testid="nav-demo-launcher">
        {choices.map((c, i) => (
          <Link key={c.key} href={c.href} className={`dl-card${c.soon ? " is-soon" : ""}`} data-testid={c.key === "blueprint" ? "link-agenda" : `link-demo-${c.key}`}
            style={{ "--dl-accent": c.color, "--dl-delay": `${i * -0.6}s`, "--dl-in": `${i * 55}ms` } as CSSProperties}>
            <span className="dl-num mono" aria-hidden>0{i + 1}</span>
            <span className="dl-art" aria-hidden><span className="dl-halo" />{c.art}</span>
            <span className="dl-text">
              <span className="dl-label">{c.label}</span>
              <span className="dl-sub">{c.soon ? <span className="dl-soon">Coming soon</span> : c.sub}</span>
            </span>
            <span className="dl-arrow" aria-hidden>
              <svg viewBox="0 0 16 16"><path d="M4 8h8M8.5 4.5L12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </span>
          </Link>
        ))}
      </nav>
      <a href="#guided-demo" className="dl-quiet" data-testid="link-guided-walkthrough">Or jump to the guided walkthrough below</a>
    </div>
  );
}
