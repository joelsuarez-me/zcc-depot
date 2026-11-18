import { useState, type KeyboardEvent } from "react";
import { CustomerJourneyMap } from "@/components/customer-journey-map";
import { SectionLink } from "@/components/section-link";
import { clampStage, parseConversation, totalMinutes } from "@/lib/conversation-journey";
import "./customer-journey-map.css";

/** One selection drives both the agenda and the journey. No persisted agenda data is changed. */
export function AgendaConversation({ text }: { text: string }) {
  const { stages, supplementary } = parseConversation(text);
  const [selection, setSelection] = useState(0);
  const active = clampStage(selection, stages.length);
  const minutes = totalMinutes(stages);
  function keyDown(event: KeyboardEvent) {
    const target = event.target as HTMLElement;
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey
      || target.closest("input, textarea, select, [contenteditable=true]")) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    event.stopPropagation();
    setSelection(clampStage(active + (event.key === "ArrowRight" ? 1 : -1), stages.length));
  }
  return (
    <section id="agenda-todays-conversation" data-section-nav className="agenda-journey-section" onKeyDown={keyDown} aria-label="Today’s conversation">
      <header className="agenda-journey-heading">
        <div><p className="eyebrow">{stages.length === 7 ? "Seven connected moments" : "Connected moments"}</p><h3 className="flex items-center gap-3">Today’s conversation <SectionLink id="agenda-todays-conversation" label="Today’s conversation" /></h3></div>
        {minutes !== null && <span className="mono">{minutes} min · {stages.length} stages</span>}
      </header>
      {stages.length ? <div className="agenda-journey-columns">
        <ol className="agenda-journey-list" data-testid="list-document-conversation">
          {stages.map((stage, i) => <li key={`${i}-${stage.title}`}>
            <button type="button" onClick={() => setSelection(i)} aria-current={i === active ? "step" : undefined}
              className={`agenda-journey-item ${i === active ? "is-active" : i < active ? "is-complete" : ""}`}
              data-testid={`button-agenda-stage-${i + 1}`}>
              <span className="agenda-journey-number mono">{i + 1}</span>
              <span className="agenda-journey-topic"><strong>{stage.title}</strong>{stage.detail && <span>{stage.detail}</span>}</span>
              {stage.minutes !== null && <span className="agenda-journey-duration mono">{stage.minutes} min</span>}
            </button>
          </li>)}
        </ol>
        <CustomerJourneyMap stages={stages} active={active} onSelect={setSelection}
          onPrev={() => setSelection(clampStage(active - 1, stages.length))}
          onNext={() => setSelection(clampStage(active + 1, stages.length))}
          onReset={() => setSelection(0)} />
      </div> : <p>No conversation stages have been added. Edit the agenda to add topics.</p>}
      {supplementary.map((block, i) => <div key={i} className="agenda-journey-extra">
        {block.heading && <h4>{block.heading}</h4>}
        <ul>{block.lines.map((line, j) => <li key={j}>{line}</li>)}</ul>
      </div>)}
    </section>
  );
}
