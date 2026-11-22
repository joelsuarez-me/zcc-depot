/** Only controlled, explicitly opted-in, same-origin frames receive branding. */
export type BrandMode = "internal" | "external";
export const BRAND_MESSAGE = "zcc-depot:brand-theme";

export function isBrandMode(value: unknown): value is BrandMode {
  return value === "internal" || value === "external";
}

export function notifyBrandEmbeds(mode: BrandMode, root: Document = document) {
  for (const frame of root.querySelectorAll<HTMLIFrameElement>("iframe[data-brand-theme-embed]")) {
    // srcdoc, third-party tools, PDFs and sandboxed opaque origins are not controlled recipients.
    if (!frame.getAttribute("src") || frame.hasAttribute("srcdoc")) continue;
    const url = new URL(frame.src, root.baseURI);
    if (url.origin !== window.location.origin) continue;
    frame.contentWindow?.postMessage({ type: BRAND_MESSAGE, mode }, url.origin);
  }
}

/** Install inside a controlled iframe, never in third-party documents. */
export function receiveBrandTheme() {
  const receive = (event: MessageEvent) => {
    if (event.origin !== window.location.origin || event.source !== window.parent) return;
    if (event.data?.type !== BRAND_MESSAGE || !isBrandMode(event.data.mode)) return;
    document.documentElement.dataset.brandMode = event.data.mode;
  };
  window.addEventListener("message", receive);
  return () => window.removeEventListener("message", receive);
}
