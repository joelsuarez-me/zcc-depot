import { useEffect, useState } from "react";
import { ArrowDown, ArrowUpRight, Download, FileJson, Headphones, Network, RotateCw, ShieldCheck, Timer } from "lucide-react";
import { Ext, Note, PageHero, Section, SectionHead } from "@/components/kit";

const TOOL = "https://tools.connect.aws/endpoint-test/";
const DOC = "https://docs.aws.amazon.com/connect/latest/adminguide/check-connectivity-tool.html";
const NET = "https://docs.aws.amazon.com/connect/latest/adminguide/network-ts.html";
const LOGS = "https://docs.aws.amazon.com/connect/latest/adminguide/download-ccp-logs.html";
const link = "font-semibold text-[#203524] underline";
const card = "rounded-3xl border border-[#203524]/15 bg-[#FBFBF8] p-5";

const CHECKS = [
  { icon: ShieldCheck, t: "WebRTC support", d: "Confirms the browser can run the WebRTC stack used for softphone media." },
  { icon: Headphones, t: "Microphone and speaker access", d: "Requests media access so you can see whether devices and permissions are available." },
  { icon: Timer, t: "Latency to regions", d: "Measures latency to active AWS Regions and, optionally, to a specific instance." },
  { icon: Network, t: "Media-port connectivity", d: "Checks that the required media ports can be reached from this network." },
];

const STEPS = [
  ["Use the real workstation", "Run on the agent's actual computer, network, and headset. A test from an architect's laptop says little about a home office."],
  ["Add the instance URL (optional)", "Copy the instance access URL from the Amazon Connect admin console, or leave it blank if you have no instance. No AWS credentials are entered here."],
  ["Choose relevant regions", "Select the Regions you operate in or are evaluating, rather than every Region by default."],
  ["Allow requested permissions", "Grant microphone and speaker access when the browser asks. If embedded permissions fail, use the direct AWS page."],
  ["Run tests inside the AWS frame", "Press Run tests in the AWS tool. Nothing runs automatically when this page loads."],
  ["Review and download JSON", "Download the complete results from AWS. You can also download an instance bookmark for repeat testing, and use Load previous results to view an earlier file."],
  ["Record the conditions", "Note date and time, browser and version, network type, location, and whether a VPN or proxy was active."],
  ["Repeat after approved changes", "Re-run after IT-approved remediation to compare. Do not disable security controls to make a test pass."],
];

export default function ResourceEndpointTest() {
  const [frameKey, setFrameKey] = useState(0);
  useEffect(() => {
    const prior = document.title;
    const title = "Amazon Connect Endpoint Test Utility | ZCC Depot";
    const description = "Run the official AWS Endpoint Test Utility with practical guidance for Amazon Connect managers on WebRTC, device access, latency, network readiness, and interpreting results.";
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
      document.title = prior;
      updates.forEach(({ element, content }) => { if (element && content !== undefined) element.content = content; });
    };
  }, []);

  return (
    <>
      <PageHero eyebrow="Resources · Tools" title={<>Amazon Connect <span className="serif italic text-[#D1F470]">Endpoint Test Utility.</span></>} lede="AWS's browser-based check for WebRTC support, device access, Region latency, and media-port reachability, embedded here with guidance on running it and reading the results.">
        <a href="#utility" className="rounded-full bg-[#D1F470] px-5 py-3 text-sm font-semibold text-[#11110D]" data-testid="link-jump-utility">Open the utility<ArrowDown className="ml-2 inline h-4 w-4" aria-hidden /></a>
        <Ext href={TOOL} testId="link-hero-direct-aws" className="rounded-full border border-[#F5F5F2]/25 px-5 py-3 text-sm font-semibold hover:border-[#D1F470] hover:text-[#D1F470]">Open directly on AWS</Ext>
      </PageHero>

      <Section id="overview">
        <SectionHead permalinkId="overview" eyebrow="Overview" title="A planning check before a softphone problem" lede="The Endpoint Test Utility runs in the visitor's browser and is hosted by AWS. Use it to compare Regions and find obvious network or firewall blockers." />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {CHECKS.map(({ icon: Icon, t, d }) => <article key={t} className={card}><Icon className="h-6 w-6 text-[#355B3A]" aria-hidden /><h3 className="mt-3 font-semibold">{t}</h3><p className="mt-2 text-sm leading-relaxed text-[#11110D]/70">{d}</p></article>)}
        </div>
        <p className="mt-5 max-w-4xl text-sm leading-relaxed text-[#11110D]/70">AWS describes it as a planning utility. It does not make exactly the same connections as the Contact Control Panel (CCP), so use real CCP logs to troubleshoot live call issues. The tool recommends Chrome or Edge for accurate CloudFront latency; Firefox caching can skew results. <Ext href={DOC} className={link}>AWS connectivity tool guide</Ext></p>
      </Section>

      <Section tone="white" id="utility">
        <SectionHead permalinkId="utility" eyebrow="Embedded utility" title="Run it from this page or on AWS" lede="The frame loads AWS's page but does not start any tests. Press Run tests inside it when you are ready." />
        <div className="mb-4 flex flex-col gap-3 rounded-3xl bg-[#111A23] p-5 text-[#F5F5F2] md:flex-row md:items-center md:justify-between">
          <p className="text-sm leading-relaxed text-white/75"><span className="font-semibold text-white">Need a definitive device or permission check?</span> Use the AWS page directly. Browsers can block microphone access inside embedded frames.</p>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Ext href={TOOL} testId="link-utility-direct-aws" className="rounded-full bg-[#D1F470] px-4 py-2.5 text-sm font-semibold text-[#11110D]">Open on tools.connect.aws</Ext>
            <button type="button" onClick={() => setFrameKey(k => k + 1)} data-testid="button-reload-frame" className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2.5 text-sm font-semibold hover:border-[#D1F470] hover:text-[#D1F470]"><RotateCw className="h-4 w-4" aria-hidden />Reload frame</button>
          </div>
        </div>
        <div className="overflow-hidden rounded-3xl border border-[#203524]/20 bg-[#F5F5F2]">
          <div className="h-[80dvh] min-h-[560px] overflow-auto md:h-[860px]">
            {/* Omit autoRun entirely: the AWS tool treats even the string "false" as enabled. */}
            <iframe key={frameKey} src={TOOL} title="Amazon Connect Endpoint Test Utility, hosted by AWS" className="h-full w-full border-0" sandbox="allow-scripts allow-same-origin allow-forms allow-downloads allow-popups" allow="microphone https://tools.connect.aws; camera https://tools.connect.aws; geolocation https://tools.connect.aws" referrerPolicy="strict-origin-when-cross-origin" data-testid="iframe-endpoint-test" />
          </div>
        </div>
        <Note>A loaded frame does not mean the tests passed. ZCC Depot cannot read results from the AWS frame and does not capture, save, or proxy test results. Tests run between your browser and AWS. Downloaded files may include device, network, and instance details; review or redact them under your organization's policy before sharing.</Note>
      </Section>

      <Section id="how-it-works">
        <SectionHead permalinkId="how-it-works" eyebrow="How to run it" title="Eight steps to evidence you can use" lede="If each run follows the same steps and conditions are recorded, results can be compared over time." />
        <ol className="grid gap-3 md:grid-cols-2">
          {STEPS.map(([t, d], i) => <li key={t} className={`${card} flex gap-4`}><span className="room-index">{i + 1}</span><div><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm leading-relaxed text-[#11110D]/70">{d}</p></div></li>)}
        </ol>
        <div className="mt-4 flex flex-wrap gap-3 text-sm text-[#11110D]/70"><span className="inline-flex items-center gap-2"><FileJson className="h-4 w-4 text-[#355B3A]" aria-hidden />Results download as JSON</span><span className="inline-flex items-center gap-2"><Download className="h-4 w-4 text-[#355B3A]" aria-hidden />Instance bookmark for repeat runs</span></div>
      </Section>

      <Section tone="white" id="manager-value">
        <SectionHead permalinkId="manager-value" eyebrow="For contact center managers" title="How managers can use it" lede="These are suggested practices, not product guarantees." />
        <div className="grid gap-4 md:grid-cols-2">
          {[["Remote agent onboarding", "Make a test run part of setup so blocked ports or device permissions surface before the agent's first live shift."], ["Office versus remote comparison", "Run on office and home networks to see whether a problem follows the location or the workstation."], ["Pre-change and post-change baselines", "Record a run before and after firewall, VPN, proxy, or network changes so you can compare like with like."], ["Evidence for IT escalation", "A timestamped JSON file, plus browser and network notes, gives IT something concrete to investigate."]].map(([t, d]) => <article key={t} className={card}><h3 className="font-semibold">{t}</h3><p className="mt-2 text-sm leading-relaxed text-[#11110D]/70">{d}</p></article>)}
        </div>
      </Section>

      <Section id="results">
        <SectionHead permalinkId="results" eyebrow="Reading results" title="What a failure points toward" lede="Treat each result as a lead to investigate, not a verdict." />
        <div className="grid gap-4 md:grid-cols-3">
          <article className={card}><p className="eyebrow text-[#203524]/60">Browser or media</p><h3 className="mt-2 font-semibold">Check permissions and devices</h3><p className="mt-2 text-sm leading-relaxed text-[#11110D]/70">Check browser site permissions, OS privacy settings, headset connection, and default device selection. Then confirm on the direct AWS page.</p></article>
          <article className={card}><p className="eyebrow text-[#203524]/60">Connectivity</p><h3 className="mt-2 font-semibold">Work with IT on the network path</h3><p className="mt-2 text-sm leading-relaxed text-[#11110D]/70">Look into firewall rules, proxies, and VPN routing with IT, using AWS network guidance. <Ext href={NET} className={link}>Network troubleshooting</Ext></p></article>
          <article className={card}><p className="eyebrow text-[#203524]/60">Latency</p><h3 className="mt-2 font-semibold">One reading at one moment</h3><p className="mt-2 text-sm leading-relaxed text-[#11110D]/70">Latency shows conditions at the moment of the test. It is not an SLA, and it should not decide your Region on its own.</p></article>
        </div>
        <div className="mt-5 rounded-3xl border border-[#203524]/15 bg-[#F7F0E5] p-6">
          <p className="eyebrow text-[#203524]/65">What a pass does not mean</p>
          <p className="mt-2 text-sm leading-relaxed text-[#11110D]/75">A passing run is not certification, a call-quality score, or continuous monitoring, and it does not validate the full Zendesk Contact Center integration. For live call issues, collect CCP logs. <Ext href={LOGS} className={link}>Download CCP logs</Ext></p>
        </div>
      </Section>

      <Section tone="white" id="sources">
        <SectionHead permalinkId="sources" eyebrow="Primary sources" title="Source links" lede="These AWS sources support the capabilities, steps, and limits described on this page." />
        <div className="grid gap-3 md:grid-cols-2">
          {[[DOC, "Amazon Connect: Check connectivity (Endpoint Test Utility)"], [NET, "Amazon Connect: Network troubleshooting"], [LOGS, "Amazon Connect: Download CCP logs"], [TOOL, "AWS Endpoint Test Utility (tools.connect.aws)"]].map(([h, t]) => <Ext key={h} href={h} className="rounded-2xl border border-[#203524]/15 bg-[#F5F5F2] p-5 font-semibold text-[#203524] hover:border-[#203524]">{t}<ArrowUpRight className="ml-1 inline h-4 w-4" aria-hidden /></Ext>)}
        </div>
      </Section>
    </>
  );
}
