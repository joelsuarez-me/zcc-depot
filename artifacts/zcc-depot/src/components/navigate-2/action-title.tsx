import { GitBranch, Headphones, MapPin, Radio, Workflow } from "lucide-react";

export function ActionTitle({ n, text, dark = false }: { n: string; text: string; dark?: boolean }) {
  const words = text.split(" ");
  const Icon = ({ "01": MapPin, "02": GitBranch, "03": Radio, "04": Workflow, "05": Headphones })[n] ?? Workflow;
  return (
    <div className={`n2-action ${dark ? "is-dark" : ""}`} data-testid={`heading-action-${n}`}>
      <span className="n2-action-num" aria-hidden><Icon className="h-6 w-6" /></span>
      <p className="n2-action-text" role="heading" aria-level={2}>
        {words.map((w, i) => <span key={i}><span className="n2-action-word" style={{ animationDelay: `${i * 70}ms` }}>{w}</span>{i < words.length - 1 ? " " : ""}</span>)}
      </p>
      <span className="n2-action-bar" aria-hidden />
    </div>
  );
}
