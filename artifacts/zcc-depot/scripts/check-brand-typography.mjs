// One-off visual comparison against the running preview. No sign-in or data writes.
// Run with "baseline" before changing typography, then "compare" afterwards.
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";

const phase = process.argv[2];
assert.ok(["baseline", "compare"].includes(phase), "Use baseline or compare");
const baseURL = process.env.BRAND_PREVIEW_URL || "http://localhost:80/";
const output = resolve("generated-artifacts/branding-typography");
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : {}),
});
const results = [];
try {
  for (const width of [1440, 390]) {
    for (const route of ["", "architecture", "demos/moments"]) {
      const context = await browser.newContext({ viewport: { width, height: 1000 }, reducedMotion: "reduce" });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto(new URL(route, baseURL).href);
      await page.locator("h1").first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      const key = `${route.replaceAll("/", "-") || "home"}-${width}`;
      const typography = () => page.evaluate(() => {
        const result = {};
        for (const selector of ["body", "h1", "h2", "p", "button", ".serif", ".znav", "svg text"]) {
          const element = document.querySelector(selector);
          if (!element) continue;
          const style = getComputedStyle(element);
          result[selector] = Object.fromEntries(
            ["fontFamily", "fontWeight", "fontSize", "fontStyle", "lineHeight", "letterSpacing"]
              .map(property => [property, style[property]]),
          );
        }
        return result;
      });
      const internal = await typography();
      if (phase === "baseline") {
        // Preserve an existing pre-change baseline.
        await writeFile(`${output}/${key}.json`, JSON.stringify(internal, null, 2), { flag: "wx" })
          .catch(error => { if (error.code !== "EEXIST") throw error; });
      } else {
        assert.deepEqual(internal, JSON.parse(await readFile(`${output}/${key}.json`, "utf8")), `${key}: Internal typography changed`);
        // Typography comparison, not a pointer-navigation test. Keyboard activation
        // avoids existing floating section controls overlapping the mobile header.
        await page.getByTestId("brand-mode-external").focus();
        await page.getByTestId("brand-mode-external").press("Space");
        await page.evaluate(() => document.fonts.ready);
        const external = await typography();
        for (const selector of ["body", "h1", ".znav"]) {
          if (external[selector]) assert.match(external[selector].fontFamily, /Source Sans Variable/, `${key}: ${selector}`);
        }
        const loaded = await page.evaluate(() =>
          [400, 600, 700].map(weight => ({
            weight,
            loaded: [...document.fonts].some(font => font.family.includes("Source Sans Variable") && font.status === "loaded")
              && document.fonts.check(`${weight} 16px "Source Sans Variable"`),
          })),
        );
        assert.ok(loaded.every(font => font.loaded), `${key}: font failed to load`);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
        assert.equal(overflow, false, `${key}: horizontal overflow`);
        assert.deepEqual(errors, [], `${key}: runtime errors`);
        await page.screenshot({ path: `${output}/${key}-external.jpg`, animations: "disabled" });
        await page.getByTestId("brand-mode-internal").focus();
        await page.getByTestId("brand-mode-internal").press("Space");
        await page.waitForTimeout(300);
        assert.deepEqual(await typography(), internal, `${key}: Internal typography not restored`);
        results.push({ key, loaded, overflow, errors, internal, external });
      }
      await context.close();
    }
  }
  if (phase === "compare") await writeFile(`${output}/results.json`, JSON.stringify(results, null, 2));
  console.log(`${phase}: passed for Home, Architecture and Demo Moments at 1440px and 390px.`);
} finally {
  await browser.close();
}
