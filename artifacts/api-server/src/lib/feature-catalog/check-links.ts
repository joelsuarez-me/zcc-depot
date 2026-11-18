import { lookup } from "node:dns/promises";
import { request as httpsRequest } from "node:https";
import { request as httpRequest } from "node:http";
import type { CatalogLinkCheck } from "@workspace/api-zod";
import { isPublicAddress, publicUrl } from "../demo-research/public-web";

type Probe = { status: number; finalUrl: string; sample: string };

async function probe(value: string, signal: AbortSignal, hops = 0): Promise<Probe> {
  if (hops > 5) throw new Error("Redirect limit reached.");
  const url = publicUrl(value);
  const addresses = await lookup(url.hostname, { all: true, verbatim: true });
  if (!addresses.length || addresses.some(a => !isPublicAddress(a.address))) throw new Error("Non-public destination blocked.");
  const address = addresses.find(a => a.family === 4) ?? addresses[0];
  signal.throwIfAborted();
  return new Promise((resolve, reject) => {
    const request = url.protocol === "https:" ? httpsRequest : httpRequest;
    const req = request(url, {
      method: "GET", signal, timeout: 6000, agent: false,
      family: address.family,
      lookup: (_host, _opts, callback) => callback(null, address.address, address.family),
      headers: { "User-Agent": "ZCC-Depot-Link-Check/1.0", Accept: "text/html,*/*;q=0.5", Range: "bytes=0-16383", "Accept-Encoding": "identity" },
    }, res => {
      const status = res.statusCode ?? 0;
      if (status >= 300 && status < 400 && res.headers.location) {
        res.destroy();
        probe(new URL(res.headers.location, url).href, signal, hops + 1).then(resolve, reject);
        return;
      }
      const chunks: Buffer[] = [];
      let size = 0;
      const finish = () => resolve({ status, finalUrl: url.href, sample: Buffer.concat(chunks).toString("utf8") });
      if (!/text\/html/i.test(res.headers["content-type"] ?? "")) { finish(); res.destroy(); return; }
      res.on("data", (chunk: Buffer) => {
        chunks.push(chunk.subarray(0, Math.max(0, 16384 - size)));
        size += chunk.length;
        if (size >= 16384) { finish(); res.destroy(); }
      });
      res.on("end", finish);
      res.on("error", reject);
    });
    req.on("timeout", () => req.destroy(new Error("Timed out.")));
    req.on("error", reject);
    req.end();
  });
}

export async function checkCatalogLink(url: string): Promise<CatalogLinkCheck> {
  const checkedAt = new Date().toISOString();
  try {
    const { status, finalUrl, sample } = await probe(url, AbortSignal.timeout(10_000));
    if (status === 404 || status === 410) return { url, checkedAt, status: "broken", detail: `HTTP ${status}: destination was not found during this check.` };
    if (status === 401 || /(?:accounts\.google\.com|okta\.com|login\.microsoftonline\.com|\/(?:login|signin|sign-in|auth\/login)(?:[/?#]|$))/i.test(finalUrl) ||
        /<title[^>]*>[^<]*(?:sign in|log in|login|authentication)/i.test(sample)) {
      return { url, checkedAt, status: "sign-in-required", detail: `Sign-in gate reached (HTTP ${status}). Access and the final asset cannot be verified anonymously.` };
    }
    if ([403, 429, 451].includes(status)) return { url, checkedAt, status: "blocked", detail: `HTTP ${status}: permission, rate-limit or automated-access restriction; destination not verified.` };
    if (status >= 200 && status < 300) return { url, checkedAt, status: "reachable", detail: `HTTP ${status}: destination responded. This does not prove access to a restricted asset or validate its content.` };
    return { url, checkedAt, status: "unverified", detail: `HTTP ${status}: destination needs manual review.` };
  } catch {
    return { url, checkedAt, status: "unverified", detail: "Could not verify within the time limit, or the destination failed the public-network safety check. Review manually." };
  }
}
