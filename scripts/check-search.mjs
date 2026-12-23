// Run against a local production server after npm run build.
import assert from "node:assert/strict";

const origin = "https://www.moneytoolslab.com";
const local = "http://localhost:" + (process.env.PORT ?? "3000");
async function read(path) {
  const response = await fetch(local + path, { redirect: "manual" });
  assert.equal(response.status, 200, path);
  return response.text();
}
const robots = await read("/robots.txt");
assert.ok(robots.includes("Sitemap: " + origin + "/sitemap.xml"));
assert.ok((await read("/sitemap.xml")).includes(origin + "/sitemap-0.xml"));
const sitemap = await read("/sitemap-0.xml");
const paths = new Set();
for (const [, raw] of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)) {
  const url = new URL(raw);
  assert.equal(url.origin, origin);
  assert.ok(!paths.has(url.pathname), raw);
  paths.add(url.pathname);
}
const titles = new Set();
const descriptions = new Set();
for (const path of paths) {
  const html = await read(path);
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal(new URL(canonical).href, origin + path, path);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, path);
  assert.doesNotMatch(html, /\[(GEO|CURR)\]|\bNaN\b|content="noindex/, path);
  for (const [, link] of html.matchAll(/<a [^>]*?href="([^"]+)"/g)) {
    const url = new URL(link, origin + path);
    if (url.origin === origin) assert.ok(paths.has(url.pathname), path + " links to " + link);
  }
  for (const [, schema] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) JSON.parse(schema);
  if (!path.includes("-calculator")) continue;
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)/)?.[1];
  assert.ok(title && !titles.has(title), path);
  assert.ok(description && !descriptions.has(description), path);
  titles.add(title);
  descriptions.add(description);
  assert.match(html, /property="og:title"/);
  assert.match(html, /<input /);
  const base = path.replace(/-(uk|us|nigeria|canada)$/, "");
  const variants = { "x-default": "", "en-US": "-us", "en-GB": "-uk", "en-NG": "-nigeria", "en-CA": "-canada" };
  for (const [lang, suffix] of Object.entries(variants)) {
    assert.ok(paths.has(base + suffix));
    assert.ok(html.includes('hrefLang="' + lang + '" href="' + origin + base + suffix + '"'), path);
  }
}
assert.equal(titles.size, 45);
assert.equal(paths.size, 58);
console.log("Checked", paths.size, "pages including", titles.size, "calculator variants.");
