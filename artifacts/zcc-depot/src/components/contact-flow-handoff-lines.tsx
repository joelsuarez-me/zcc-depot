import { useId, useLayoutEffect, useState } from "react";

const links = [
  { from: "agentic-cx", to: "WelcomeFlow", color: "#A9DB3A", label: "Agentic CX → WelcomeFlow" },
  { from: "AvisAgentHandoff", to: "attributes", color: "#53C8A7", label: "AvisAgentHandoff → Set contact attributes" },
] as const;

/** Keep the connectors in the gutters, not over labels or controls. */
export function ContactFlowHandoffLines({ diagram: root }: { diagram: HTMLDivElement | null }) {
  const id = useId();
  const [paths, setPaths] = useState<string[]>([]);

  useLayoutEffect(() => {
    const native = root?.querySelector<HTMLElement>("[data-flow-hero='native']");
    const designer = root?.querySelector<HTMLElement>("[data-flow-hero='designer']");
    if (!root || !native || !designer) return;
    const endpoints = links.map(({ from, to }) => [
      root.querySelector<HTMLElement>(`[data-flow-endpoint="${from}"]`),
      root.querySelector<HTMLElement>(`[data-flow-endpoint="${to}"]`),
    ] as const);
    const measure = () => {
      const frame = root.getBoundingClientRect();
      const left = native.getBoundingClientRect();
      const right = designer.getBoundingClientRect();
      const adjacent = right.left > left.right;
      const next = endpoints.map(([from, to], i) => {
        if (!from || !to || !frame.width) return "";
        const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
        const fromRight = i === 0;
        const toRight = adjacent ? !fromRight : fromRight;
        const x1 = (fromRight ? a.right : a.left) - frame.left;
        const x2 = (toRight ? b.right : b.left) - frame.left;
        const y1 = (a.top + a.bottom) / 2 - frame.top;
        const y2 = (b.top + b.bottom) / 2 - frame.top;
        const lane = adjacent
          ? left.right - frame.left + (right.left - left.right) * (i === 0 ? .34 : .66)
          : i === 0 ? frame.width - 7 : 7;
        const bend = Math.min(12, Math.abs(y2 - y1) / 2);
        const direction = Math.sign(y2 - y1);
        return `M${x1} ${y1} H${lane - Math.sign(lane - x1) * bend} Q${lane} ${y1} ${lane} ${y1 + direction * bend} V${y2 - direction * bend} Q${lane} ${y2} ${lane + Math.sign(x2 - lane) * bend} ${y2} H${x2}`;
      });
      setPaths(previous => previous.every((value, index) => value === next[index]) && previous.length === next.length ? previous : next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    [root, native, designer, ...endpoints.flat()].forEach(element => { if (element) observer.observe(element); });
    return () => observer.disconnect();
  }, [root]);

  return <svg className="cf-handoff-lines" aria-hidden="true">
    <defs>{links.map(({ color }, i) => <marker key={color} id={`${id}-arrow-${i}`} viewBox="0 0 8 8" markerWidth="4" markerHeight="4" refX="8" refY="4" orient="auto">
      <path d="M0 0 L8 4 L0 8 Z" fill={color} />
    </marker>)}</defs>
    {links.map(({ color, label }, i) => paths[i] && <g key={label} data-handoff={label}>
      <path className="cf-handoff-glow" d={paths[i]} stroke={color} />
      <path className="cf-handoff-track" d={paths[i]} stroke={color} markerEnd={`url(#${id}-arrow-${i})`} />
      <path className="cf-handoff-packets" d={paths[i]} />
    </g>)}
  </svg>;
}
