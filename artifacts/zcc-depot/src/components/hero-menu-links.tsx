import type { CSSProperties } from "react";
import { Link } from "wouter";
import { Blocks, Network, PanelsTopLeft, BriefcaseBusiness, Lightbulb, Clapperboard, BookOpen, Map } from "lucide-react";
import "./hero-menu-links.css";

const destinations = [
  { label: "Platform", href: "/#platform", icon: Blocks, color: "#D1F470" },
  { label: "Architecture", href: "/architecture", icon: Network, color: "#8DE2D8" },
  { label: "Features", href: "/#features", icon: PanelsTopLeft, color: "#C6B3FF" },
  { label: "Sales", href: "/sales", icon: BriefcaseBusiness, color: "#FFD18A" },
  { label: "Use Cases", href: "/sales/use-cases-by-vertical", icon: Lightbulb, color: "#FFB8A2" },
  { label: "Demo", href: "/demos", icon: Clapperboard, color: "#99D5FF" },
  { label: "Guide & Resources", href: "/resources", icon: BookOpen, color: "#B7E8BF" },
  { label: "Site Map", href: "/site-map", icon: Map, color: "#E9CBF3" },
];

export function HeroMenuLinks() {
  return <nav className="hh-menu-links" aria-label="Explore the depot" data-testid="hero-menu-links">
    <div className="hh-menu-grid">
    {destinations.map(({ label, href, icon: Icon, color }, i) => (
      <Link key={href} href={href} className="hh-menu-link" style={{ "--menu-accent": color, "--menu-delay": `${i * -.43}s` } as CSSProperties}>
        <span className="hh-menu-icon" aria-hidden="true"><Icon size={23} strokeWidth={1.65} /></span>
        <span className="hh-menu-label">{label}</span>
      </Link>
    ))}
    </div>
  </nav>;
}
