import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ResearchMarkdown } from "@/components/research-markdown";
import { prepareResearchJourney, renderJourneyText, type Journey, type ResearchMomentProposal } from "@/lib/research-moments";

const button = "min-h-11 rounded-full border border-[#bac7ad] px-5 py-2 text-sm font-semibold";

export function ResearchMomentsPreview({ proposal, onCancel, onApply, needsConfirmation }: {
  proposal: ResearchMomentProposal | null;
  onCancel: () => void;
  onApply: (journey: Journey) => void;
  needsConfirmation: () => boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  const prepared = proposal ? prepareResearchJourney(proposal) : null;
  const close = () => { setConfirming(false); onCancel(); };
  return <Dialog open={!!proposal} onOpenChange={open => { if (!open) close(); }}>
    <DialogContent className="max-h-[88dvh] w-[94vw] max-w-3xl overflow-y-auto rounded-2xl bg-[#fbfbf6] text-[#203a2c]" data-testid="dialog-research-moments-preview">
      <DialogHeader>
        <DialogTitle>Preview researched use case in Demo Moments</DialogTitle>
        <DialogDescription>Prepared data only. Review before applying. Nothing is saved, and no AWS or Zendesk configuration is changed.</DialogDescription>
      </DialogHeader>
      {proposal && prepared && <>
        <div data-testid="text-research-moments-customer" className="min-w-0 break-words">
          <p className="text-sm font-semibold">PREPARED SCENARIO · {proposal.companyName}</p>
          <h3 className="mt-2 text-xl font-semibold">{proposal.title}</h3>
        </div>
        <div className="min-w-0 break-words rounded-xl border p-4" data-testid="text-research-moments-source"><ResearchMarkdown markdown={proposal.markdown} /></div>
        {proposal.sources && <details><summary data-testid="toggle-preview-research-sources">Research sources</summary><ResearchMarkdown markdown={proposal.sources} /></details>}
        <details>
          <summary data-testid="toggle-prepared-journey">Preview the nine editable captions</summary>
          <p className="my-3 text-sm">Queue, team and agent names are prepared placeholders. Only demonstrate the moments supported by the proposal.</p>
          <dl className="space-y-2 text-sm">{(["queue", "intent", "tasks", "destination", "agent"] as const).map(key => <div key={key}><dt className="font-semibold capitalize">{key}</dt><dd className="break-words">{prepared[key]}</dd></div>)}</dl>
          <ol className="mt-4 space-y-3">{prepared.moments.map((moment, i) => <li key={i}><p className="font-semibold">{moment.tag} — {renderJourneyText(moment.title, prepared)}</p><p className="text-sm">{renderJourneyText(moment.detail, prepared)}</p></li>)}</ol>
        </details>
        {confirming ? <div role="alert" className="rounded-xl border border-[#c29260] bg-[#fff0dd] p-4" data-testid="alert-replace-journey">
          <h3 className="font-semibold">Replace your existing journey?</h3>
          <p className="mt-2 text-sm">This replaces the journey currently open, including unsaved local edits. Your previously saved browser copy stays unchanged until you choose Save changes.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button className={button} data-testid="button-keep-existing-journey" onClick={() => setConfirming(false)}>Keep existing journey</button>
            <button className={`${button} bg-[#203a2c] text-white`} data-testid="button-confirm-replace-journey" onClick={() => { onApply(prepared); setConfirming(false); }}>Replace with prepared journey</button>
          </div>
        </div> : <div className="flex flex-wrap gap-3">
          <button className={button} data-testid="button-cancel-research-moments" onClick={close}>Cancel preview</button>
          <button className={`${button} bg-[#203a2c] text-white`} data-testid="button-apply-research-moments" onClick={() => { if (needsConfirmation()) setConfirming(true); else onApply(prepared); }}>Apply as unsaved journey</button>
        </div>}
      </>}
    </DialogContent>
  </Dialog>;
}
