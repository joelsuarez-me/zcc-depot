import { useEffect, useMemo, useState } from "react";
import { ArrowDown, MessageSquare, Pencil } from "lucide-react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { getGetZccAwsReviewQueryKey, type ZccAwsPageCopy } from "@workspace/api-client-react";
import { Note, PageHero, Section, SectionHead } from "@/components/kit";
import { ActivePlayerCtx } from "@/components/zcc-aws/topic-player";
import { TopicSection } from "@/components/zcc-aws/topic-section";
import { ReviewCopyCtx } from "@/components/zcc-aws/review-copy";
import { ReviewBar, ReviewToggle } from "@/components/zcc-aws/review-bar";
import { ReviewEditor, type EditorTab } from "@/components/zcc-aws/review-editor";
import { useZccReview } from "@/components/zcc-aws/use-zcc-review";
import "@/components/zcc-aws/zcc-aws.css";
import "@/components/zcc-aws/review.css";
import { ZCC_AWS_TOPICS, type ZccTopic } from "@/data/zcc-aws";
import { ZCC_AWS_PAGE_DEFAULTS } from "@/data/zcc-aws-review";
import { useDepot } from "@/lib/depot-mode";
import { useUnsavedShortlist } from "@/lib/unsaved-shortlist";

export default function ResourceZccAws() {
  const [active, setActive] = useState<string | null>(null);
  const ctx = useMemo(() => ({ active, setActive }), [active]);
  const { isPresenter, auth } = useDepot();
  const authorized = isPresenter && auth.isAuthenticated;
  const [reviewing, setReviewing] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [tab, setTab] = useState<EditorTab>("topic");
  const [topicId, setTopicId] = useState(ZCC_AWS_TOPICS[0].id);
  const qc = useQueryClient();
  const review = useZccReview(authorized && reviewing);
  useUnsavedShortlist(review.anyDirty, review.busy, "You have unsaved ZCC-AWS review edits or comment text. Discard them and continue? Nothing is saved, and the customer page is unaffected.");

  // Auth or mode change: drop private state and cached draft.
  useEffect(() => {
    if (authorized) return;
    setReviewing(false); setEditorOpen(false);
    qc.removeQueries({ queryKey: getGetZccAwsReviewQueryKey() });
  }, [authorized, qc]);

  const closeReview = () => {
    if (review.busy) { window.alert("Please wait for the current request to finish."); return; }
    if (review.anyDirty && !window.confirm("Close review and return to customer content? Unsaved draft edits and comment text will be discarded.")) return;
    setReviewing(false); setEditorOpen(false);
    qc.removeQueries({ queryKey: getGetZccAwsReviewQueryKey() });
  };
  const toggleReview = () => { if (reviewing) closeReview(); else { setReviewing(true); setEditorOpen(false); } };

  useEffect(() => {
    const previous = document.title;
    const title = "ZCC-AWS Integration Simulations | ZCC Depot";
    const description = "Explore twelve interactive Zendesk Contact Center and Amazon Connect integration diagrams, from Contact Lens and ticket writeback to knowledge, AI and governance.";
    document.title = title;
    const updates = [
      ['meta[name="description"]', description],
      ['meta[property="og:title"]', title],
      ['meta[property="og:description"]', description],
      ['meta[name="twitter:title"]', title],
      ['meta[name="twitter:description"]', description],
    ].map(([selector, value]) => {
      const element = document.querySelector<HTMLMetaElement>(selector);
      const content = element?.content;
      if (element) element.content = value;
      return { element, content };
    });
    return () => {
      document.title = previous;
      updates.forEach(({ element, content }) => { if (element && content !== undefined) element.content = content; });
    };
  }, []);

  // Draft content is used only while explicitly reviewing and a valid working copy exists.
  const draftView = authorized && reviewing && review.phase === "ready" && review.previewDoc ? review.previewDoc : null;
  const showEditor = authorized && reviewing && review.phase === "ready" && editorOpen && !!review.doc;
  const page: ZccAwsPageCopy = draftView?.page ?? ZCC_AWS_PAGE_DEFAULTS;
  const topics: ZccTopic[] = draftView ? (draftView.topics as ZccTopic[]) : ZCC_AWS_TOPICS;
  const copyOverrides = useMemo(() => (draftView ? Object.fromEntries(draftView.topics.map((t) => [t.id, t.artifactCopy])) : null), [draftView]);
  const openTopic = (id: string) => { setTopicId(id); setTab("topic"); setEditorOpen(true); };
  const openCount = (id: string) => review.comments.filter((c) => !c.resolved && c.target.startsWith(`topics/${id}/`)).length;

  return <div className={showEditor ? "zr-with-drawer" : ""}>
    <PageHero motif="map" eyebrow={page.heroEyebrow} title={page.heroTitle === ZCC_AWS_PAGE_DEFAULTS.heroTitle ? <>ZCC-<span className="serif italic text-[#D1F470]">AWS</span>, in motion</> : page.heroTitle}
      lede={page.heroLede}>
      <a href="#zcc-aws-index" className="rounded-full bg-[#D1F470] px-5 py-3 text-sm font-semibold text-[#11110D]" data-testid="link-zcc-aws-start">{page.primaryLabel}<ArrowDown className="ml-2 inline h-4 w-4" aria-hidden /></a>
      <Link href="/architecture/system-overview" className="rounded-full border border-[#F5F5F2]/25 px-5 py-3 text-sm font-semibold hover:border-[#D1F470] hover:text-[#D1F470]" data-testid="link-zcc-aws-system-overview">{page.secondaryLabel}</Link>
      {authorized && <ReviewToggle on={reviewing} onToggle={toggleReview} />}
    </PageHero>

    {reviewing && authorized && <ReviewBar review={review} editorOpen={editorOpen} onEditor={() => setEditorOpen((v) => !v)} onComments={() => { setTab("comments"); setEditorOpen(true); }} onClose={closeReview} />}

    <Section id="zcc-aws-index" tone="forest">
      <SectionHead dark permalinkId="zcc-aws-index" eyebrow={page.indexEyebrow} title={page.indexTitle} lede={page.indexLede} />
      {authorized && !reviewing && <div className="mb-5 flex flex-wrap items-center gap-3">
        <button type="button" className="zr-btn" onClick={toggleReview} data-testid="button-open-review-at-index"><Pencil aria-hidden />Edit shared review draft</button>
        <span className="text-xs text-[#F5F5F2]/75">Internal edits and comments. Customer content stays unchanged.</span>
      </div>}
      <nav aria-label="ZCC-AWS topics" className="zx-index">
        {topics.map((t) => <a key={t.id} href={`#${t.id}`} data-testid={`link-topic-${t.id}`}><i style={{ background: t.color === "#203524" ? "#D1F470" : t.color }} /><span>{t.num}</span><b>{t.title}</b></a>)}
      </nav>
    </Section>

    <Section className="zx">
      <ReviewCopyCtx.Provider value={copyOverrides}>
        <ActivePlayerCtx.Provider value={ctx}>
          {topics.map((t) => <TopicSection key={t.id} topic={t} tools={draftView ? <span className="zr-sec-tools">
            <button type="button" className="zr-btn sm" onClick={() => openTopic(t.id)} data-testid={`button-edit-topic-${t.id}`}><Pencil aria-hidden />Edit</button>
            {openCount(t.id) > 0 && <button type="button" className="zr-btn sm" onClick={() => openTopic(t.id)} aria-label={`${openCount(t.id)} open comments`}><MessageSquare aria-hidden />{openCount(t.id)}</button>}
          </span> : undefined} />)}
        </ActivePlayerCtx.Provider>
      </ReviewCopyCtx.Provider>
      <Note>{page.footerNote}</Note>
    </Section>

    {showEditor && <ReviewEditor review={review} topicId={topicId} setTopicId={setTopicId} tab={tab} setTab={setTab} onClose={() => setEditorOpen(false)} />}
  </div>;
}
