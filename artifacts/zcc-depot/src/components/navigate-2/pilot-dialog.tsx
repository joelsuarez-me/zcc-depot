import { useState, type RefObject } from "react";
import { Copy, Download } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

const DEFAULT = {
  org: "Prospect brokerage (name to confirm)",
  sponsor: "",
  workflows: "Territory routing; experience-based routing; warm transfer for high-priority buyer inquiries",
  duration: "6 weeks",
  criteria: "Median speed-to-lead baseline captured and compared\nRouting decisions match documented rules in test cases\nWarm transfer completed with customer context visible to the receiving agent\nConsent and contact-window checks enforced before any outbound attempt",
};

export function PilotDialog({ open, onOpenChange, returnFocusRef }: { open: boolean; onOpenChange: (o: boolean) => void; returnFocusRef?: RefObject<HTMLButtonElement | null> }) {
  const [f, setF] = useState(DEFAULT);
  const [msg, setMsg] = useState("");
  const brief = () => `Navigate 2.0 | Technical pilot brief (draft)\n\nOrganization: ${f.org}\nExecutive sponsor: ${f.sponsor || "To be confirmed"}\nProposed duration: ${f.duration}\n\nWorkflows in scope:\n${f.workflows}\n\nSuccess criteria:\n${f.criteria.split("\n").filter(Boolean).map(l => `- ${l}`).join("\n")}\n\nNotes: Capabilities are subject to technical validation and the deployed Zendesk Contact Center and Amazon Connect configuration. Custom orchestration items are identified as such. Zendesk Contact Center is not a replacement for a lead marketplace or full CRM.\n`;
  const copy = async () => { try { await navigator.clipboard.writeText(brief()); setMsg("Brief copied to clipboard."); } catch { setMsg("Clipboard is unavailable. Use Download instead."); } };
  const download = () => {
    const url = URL.createObjectURL(new Blob([brief()], { type: "text/plain" }));
    const a = document.createElement("a"); a.href = url; a.download = "navigate-2-pilot-brief.txt"; document.body.appendChild(a); a.click(); a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 500); setMsg("Saved navigate-2-pilot-brief.txt to your device. Nothing was sent.");
  };
  const field = (k: keyof typeof DEFAULT, label: string, area = false) => (
    <div><label className="n2-label" htmlFor={`n2-pilot-${k}`}>{label}</label>
      {area ? <textarea id={`n2-pilot-${k}`} className="n2-input min-h-24" value={f[k]} onChange={e => setF(p => ({ ...p, [k]: e.target.value }))} data-testid={`input-pilot-${k}`} />
        : <input id={`n2-pilot-${k}`} className="n2-input" value={f[k]} onChange={e => setF(p => ({ ...p, [k]: e.target.value }))} data-testid={`input-pilot-${k}`} />}
    </div>
  );
  return (
    <Dialog open={open} onOpenChange={o => { onOpenChange(o); if (!o) setMsg(""); }}>
      <DialogContent onCloseAutoFocus={event => {
        if (returnFocusRef?.current) { event.preventDefault(); returnFocusRef.current.focus(); }
      }} className="n2 max-h-[90dvh] overflow-y-auto rounded-3xl border-[#11110D]/10 bg-[#FBFBF8] sm:max-w-xl" data-testid="dialog-pilot">
        <DialogTitle className="text-2xl font-semibold tracking-tight">Plan a technical pilot</DialogTitle>
        <DialogDescription className="text-sm text-[#11110D]/65">Draft a local brief. Nothing is emailed or uploaded.</DialogDescription>
        <div className="mt-2 grid gap-3">
          <div className="grid gap-3 sm:grid-cols-2">{field("org", "Organization")}{field("sponsor", "Executive sponsor")}</div>
          {field("duration", "Proposed duration")}
          {field("workflows", "Workflows in scope", true)}
          {field("criteria", "Success criteria (one per line)", true)}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => void copy()} className="depot-btn depot-btn-ink" data-testid="button-pilot-copy"><Copy className="h-4 w-4" aria-hidden />Copy brief</button>
          <button type="button" onClick={download} className="depot-btn depot-btn-lime" data-testid="button-pilot-download"><Download className="h-4 w-4" aria-hidden />Download brief</button>
          <button type="button" onClick={() => setF(DEFAULT)} className="depot-btn depot-btn-ghost" data-testid="button-pilot-reset">Reset fields</button>
        </div>
        <p role="status" className="min-h-5 text-xs text-[#203524]" data-testid="text-pilot-status">{msg}</p>
      </DialogContent>
    </Dialog>
  );
}
