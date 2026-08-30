import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const html = fs.readFileSync("index.html", "utf8");
const css = fs.readFileSync("styles.css", "utf8");

function pngSize(path) {
  const data = fs.readFileSync(path);
  assert.equal(data.subarray(1, 4).toString(), "PNG");
  return [data.readUInt32BE(16), data.readUInt32BE(20)];
}

test("ships a semantic local-only All Packed shell", () => {
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<title>All Packed · calm packing<\/title>/);
  assert.match(html, /data-app/);
  assert.match(html, /data-presets/);
  assert.match(html, /data-filters/);
  assert.match(html, /data-duration/);
  assert.match(html, /data-sections/);
  assert.match(html, /data-unlikely/);
  assert.match(html, /data-progress/);
  assert.match(html, /<dialog[^>]+data-item-dialog/);
  assert.match(html, /<p[^>]+data-live[^>]+aria-live="polite"/);
  assert.match(html, /type="module" src="\.\/app\.js"/);
  assert.doesNotMatch(html + css, /fonts\.googleapis|gtag|analytics|cdn\.jsdelivr|unpkg/i);
});

test("keeps language and destructive inventory actions quiet at the bottom", () => {
  assert.match(html, /data-new-trip/);
  assert.match(html, /data-restore-inventory/);
  assert.match(html, /data-language="sk"/);
  assert.match(html, /data-language="en"/);
  assert.ok(html.indexOf('data-language="sk"') > html.indexOf("data-unlikely"));
});

test("keeps one compact add-item action in the sticky header", () => {
  const header = html.match(/<header class="app-header">[\s\S]*?<\/header>/)?.[0] ?? "";
  const footer = html.match(/<footer class="app-footer">[\s\S]*?<\/footer>/)?.[0] ?? "";

  assert.equal(html.match(/data-add-item/g)?.length, 1);
  assert.match(header, /class="app-header__actions"/);
  assert.match(header, /data-progress/);
  assert.match(header, /class="header-add-item"[^>]+data-add-item/);
  assert.match(header, /<span aria-hidden="true"><\/span>/);
  assert.doesNotMatch(footer, /data-add-item/);
  assert.match(css, /\.header-add-item\s*\{[^}]*inline-size:\s*32px[^}]*block-size:\s*32px/s);
  assert.match(css, /\.header-add-item > span::before,\s*\.header-add-item > span::after\s*\{[^}]*position:\s*absolute[^}]*transform:\s*translate\(-50%, -50%\)/s);
});

test("contains an accessible local item editor", () => {
  assert.match(html, /<form[^>]+data-item-form/);
  assert.match(html, /name="name"/);
  assert.match(html, /name="translation"/);
  assert.match(html, /name="category"/);
  assert.match(html, /data-item-tags/);
  assert.match(html, /data-delete-item/);
});

test("keeps duration and packing controls visually lean", () => {
  assert.match(css, /--row-min:\s*44px/);
  assert.match(css, /\.duration__button\s*\{[^}]*inline-size:\s*32px/s);
  assert.match(css, /\.check\s*\{[^}]*inline-size:\s*22px[^}]*block-size:\s*22px/s);
  assert.doesNotMatch(css, /\.duration\s*\{[^}]*font-size:\s*(2|3|4)rem/s);
});

test("defines mobile, desktop, focus, and reduced-motion foundations", () => {
  assert.match(css, /\[hidden\]\s*\{\s*display:\s*none\s*!important/);
  assert.match(css, /max-width:\s*600px/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /@media\s*\(max-width:\s*360px\)/);
  assert.match(css, /@media\s*\(min-width:\s*800px\)/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
});

test("uses a deliberate project mark", () => {
  const mark = fs.readFileSync("assets/mark.svg", "utf8");
  assert.match(mark, /<title>All Packed suitcase<\/title>/);
  assert.match(mark, /#2568d8/i);
  assert.match(mark, /stroke-linecap="round"/);
});

test("declares install and social assets", () => {
  assert.match(html, /rel="manifest" href="\.\/manifest\.webmanifest"/);
  assert.match(html, /rel="apple-touch-icon" href="\.\/assets\/icon-192\.png"/);
  assert.match(html, /property="og:image" content="https:\/\/allpacked\.virpo\.io\/assets\/og-all-packed\.png"/);
  assert.match(html, /property="og:image:width" content="1200"/);
  assert.match(html, /property="og:image:height" content="630"/);
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
});

test("uses a valid standalone manifest", () => {
  const manifest = JSON.parse(fs.readFileSync("manifest.webmanifest", "utf8"));
  assert.equal(manifest.name, "All Packed");
  assert.equal(manifest.short_name, "All Packed");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "./");
  assert.deepEqual(manifest.icons.map((icon) => icon.sizes), ["192x192", "512x512"]);
});

test("renders correctly sized raster identity assets", () => {
  assert.deepEqual(pngSize("assets/icon-192.png"), [192, 192]);
  assert.deepEqual(pngSize("assets/icon-512.png"), [512, 512]);
  assert.deepEqual(pngSize("assets/og-all-packed.png"), [1200, 630]);
});

test("presents the project like a product, then documents the code", () => {
  assert.equal(fs.existsSync("README.md"), true, "README.md must exist");
  const readme = fs.readFileSync("README.md", "utf8");
  assert.match(readme, /docs\/screenshots\/all-packed-hero\.png/);
  assert.match(readme, /Pack what matters\. Leave the rest\./);
  assert.match(readme, /more than ten years/i);
  assert.match(readme, /localStorage/);
  assert.match(readme, /https:\/\/allpacked\.virpo\.io/);
  assert.match(readme, /npm test/);
  assert.deepEqual(pngSize("docs/screenshots/all-packed-hero.png"), [1600, 900]);
  assert.deepEqual(pngSize("docs/screenshots/all-packed-mobile.png"), [390, 844]);
});

test("keeps the social composition reproducible and local", () => {
  const ogHtml = fs.readFileSync("og.html", "utf8");
  const ogCss = fs.readFileSync("og.css", "utf8");
  assert.match(ogHtml, /class="og-device"/);
  assert.match(ogHtml, /data-og-checked/);
  assert.match(ogCss, /width:\s*1200px/);
  assert.match(ogCss, /height:\s*630px/);
  assert.doesNotMatch(ogHtml + ogCss, /https?:\/\//);
});
