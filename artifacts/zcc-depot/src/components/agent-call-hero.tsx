import { useId } from "react";
import "./contact-center-hero.css";

const BASE = import.meta.env.BASE_URL;
/** Path traced over the artwork's glowing route, in the image's native 1024x671 space. */
const ROUTE = "M150 585 C215 560 250 520 300 515 C350 510 360 470 395 455 C440 440 480 420 540 400 C590 385 630 360 680 345 C740 330 800 340 880 330";
const NODES: Array<[number, number, number]> = [[150, 585, 0], [395, 455, 1], [540, 400, 2], [680, 345, 3], [880, 330, 4]];

/** User-supplied connected-service artwork with an animated service route and product name. */
export function AgentCallHero() {
  const id = useId().replaceAll(":", "");
  const trailId = `zcc-trail-${id}`;
  const blurId = `zcc-blur-${id}`;
  return (
    <figure className="zcc-visual" data-testid="agent-call-hero">
      <div className="zcc-visual-frame">
        <img className="zcc-visual-image" src={`${BASE}brand/zcc-connected-service-journey.webp`}
          alt="Illustration of a connected service journey: a telephone, voice waveform, AI brain, routing connections, and a headset-wearing agent on green glass platforms."
          width={1024} height={671} fetchPriority="high" decoding="async" />
        <svg className="zcc-route" viewBox="0 0 1024 671" preserveAspectRatio="xMidYMid meet" aria-hidden="true" data-testid="hero-route-animation">
          <defs>
            <linearGradient id={trailId} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#d1f470" stopOpacity="0" />
              <stop offset=".6" stopColor="#e6ff9a" stopOpacity=".9" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="1" />
            </linearGradient>
            <filter id={blurId} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4" /></filter>
          </defs>
          <path className="zcc-route-base" d={ROUTE} pathLength={1000} />
          <path className="zcc-route-glow" d={ROUTE} pathLength={1000} filter={`url(#${blurId})`} />
          <path className="zcc-route-trail" d={ROUTE} pathLength={1000} stroke={`url(#${trailId})`} />
          <path className="zcc-route-trail zcc-route-trail-b" d={ROUTE} pathLength={1000} />
          <path className="zcc-route-dots" d={ROUTE} pathLength={1000} />
          {NODES.map(([x, y, i]) => (
            <g key={i} className="zcc-node" style={{ ["--i" as string]: i }}>
              <circle className="zcc-node-ring" cx={x} cy={y} r="16" style={{ transformOrigin: `${x}px ${y}px` }} />
              <circle className="zcc-node-core" cx={x} cy={y} r="4.5" />
            </g>
          ))}
        </svg>
        <div className="zcc-visual-title" aria-hidden="true" data-testid="hero-animated-product-name">
          <span className="zcc-visual-word zcc-visual-brand" aria-hidden>Zendesk</span>
          <span className="zcc-visual-word zcc-visual-contact" aria-hidden>Contact</span>{" "}
          <span className="zcc-visual-word zcc-visual-center" aria-hidden>Center</span>
        </div>
        <span className="zcc-visual-glint" aria-hidden />
      </div>
      <figcaption className="sr-only">Zendesk Contact Center</figcaption>
    </figure>
  );
}
