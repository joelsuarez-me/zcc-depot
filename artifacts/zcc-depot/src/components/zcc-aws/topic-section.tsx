import type { ReactNode } from "react";
import { AlertTriangle, Link2 } from "lucide-react";
import { Ext } from "@/components/kit";
import type { ZccTopic } from "@/data/zcc-aws";
import { TopicPlayer } from "./topic-player";

export function TopicSection({ topic, tools }: { topic: ZccTopic; tools?: ReactNode }) {
  return (
    <section id={topic.id} data-section-nav className="zx-sec" aria-labelledby={`${topic.id}-h`} style={{ ["--zx-c" as string]: topic.color }}>
      <header className="zx-head">
        <span className="zx-num">{topic.num}</span>
        <div className="min-w-0 flex-1">
          <p className="zx-kicker">{topic.kicker}</p>
          <h2 id={`${topic.id}-h`} className="zx-h2">{topic.title}</h2>
          <p className="zx-sum-text">{topic.summary}</p>
        </div>
        <a href={`#${topic.id}`} className="room-perma" aria-label={`Permalink to ${topic.title}`} data-testid={`link-permalink-${topic.id}`}><Link2 className="h-3.5 w-3.5" aria-hidden /></a>
        {tools}
      </header>
      <TopicPlayer topic={topic} />
      <div className="zx-foot">
        <div>
          <p className="zx-fl">What to know</p>
          <ul className="zx-points">{topic.points.map((p, i) => <li key={i}>{p}</li>)}</ul>
          <p className="zx-caution"><AlertTriangle aria-hidden />{topic.caution}</p>
        </div>
        <div>
          <p className="zx-fl">Official references</p>
          <ul className="zx-refs">{topic.refs.map((r, i) => <li key={i}><Ext href={r.href} className="font-semibold underline decoration-[#203524]/30 underline-offset-2" testId={`link-ref-${topic.id}-${r.href.split("/").filter(Boolean).pop()}`}>{r.label}</Ext>{r.note && <small>{r.note}</small>}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}
