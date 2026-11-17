import "./contact-center-hero.css";

const BASE = import.meta.env.BASE_URL;
/** User-supplied connected-service artwork, with an accessible animated product name. */
export function AgentCallHero() {
  return (
    <figure className="zcc-visual" data-testid="agent-call-hero">
      <div className="zcc-visual-frame">
        <img className="zcc-visual-image" src={`${BASE}brand/zendesk-contact-center-journey.png`}
          alt="Illustration of a connected service journey: a telephone, voice waveform, AI brain, routing connections, and a headset-wearing agent on green glass platforms."
          width={1536} height={1024} fetchPriority="high" decoding="async" />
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
