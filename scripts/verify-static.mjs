import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { resolve, join } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const DIST = resolve(ROOT, "dist");
const SITE_URL = "https://git-gud.devcentr.org";

let failures = 0;
function check(ok, msg) {
  if (!ok) {
    console.error(`FAIL: ${msg}`);
    failures++;
  }
}

function loadPages() {
  const src = readFileSync(resolve(ROOT, "src/data/docs.generated.ts"), "utf8");
  const marker = "export const DOC_PAGES:";
  const start = src.indexOf(marker);
  const eq = src.indexOf("=", start);
  const jsonStart = src.indexOf("[", eq);
  const endMarker = src.indexOf(";\n", jsonStart);
  return JSON.parse(src.slice(jsonStart, endMarker));
}

function walkFiles(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

const pages = loadPages();

// 1. Core static files
for (const f of ["index.html", "404.html", "CNAME", "robots.txt", "sitemap.xml", "favicon.svg"]) {
  check(existsSync(resolve(DIST, f)), `Missing dist/${f}`);
}
check(readFileSync(resolve(DIST, "CNAME"), "utf8").trim() === "git-gud.devcentr.org", "CNAME mismatch");
check(
  readFileSync(resolve(DIST, "robots.txt"), "utf8").includes(`Sitemap: ${SITE_URL}/sitemap.xml`),
  "robots.txt missing canonical sitemap URL",
);

// 2. Sitemap validation
const sitemap = readFileSync(resolve(DIST, "sitemap.xml"), "utf8");
check(sitemap.startsWith('<?xml version="1.0"') && sitemap.includes("</urlset>"), "Invalid sitemap.xml envelope");
for (const p of pages) {
  const routeFile = p.slug === "index" ? resolve(DIST, "index.html") : resolve(DIST, p.slug, "index.html");
  check(existsSync(routeFile), `Missing prerendered HTML for ${p.path}`);
  check(sitemap.includes(`<loc>${SITE_URL}${p.path}</loc>`), `sitemap.xml missing ${p.path}`);
}

// 3. Representative raw no-JS HTML + JSON-LD + font preload checks
for (const rep of ["/", "/cheat-sheet/", "/workflow/", "/commands/status/", "/why-git-feels-hard/"]) {
  const file = rep === "/" ? resolve(DIST, "index.html") : resolve(DIST, rep.slice(1, -1), "index.html");
  const html = readFileSync(file, "utf8");
  check(html.includes(`rel="canonical" href="${SITE_URL}${rep}"`), `${rep} missing canonical link`);
  check(html.includes("<h1"), `${rep} missing raw <h1> in no-JS HTML`);
  const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  check(Boolean(ldMatch), `${rep} missing Schema.org JSON-LD`);
  if (ldMatch) {
    try {
      const parsed = JSON.parse(ldMatch[1]);
      check(Array.isArray(parsed["@graph"]), `${rep} JSON-LD missing @graph`);
    } catch (e) {
      check(false, `${rep} JSON-LD parse error: ${e.message}`);
    }
  }
  const preloads = [...html.matchAll(/<link rel="preload" as="font"[^>]*href="([^"]+)"/g)];
  check(preloads.length >= 2, `${rep} expected >= 2 font preloads, found ${preloads.length}`);
  for (const m of preloads) {
    const assetPath = resolve(DIST, m[1].replace(/^\//, ""));
    check(existsSync(assetPath), `${rep} preload points to missing file ${m[1]}`);
  }
}

// 4. Diagram SVGs validity
for (const name of ["workflow.svg", "simple-vs-steps.svg"]) {
  const svg = readFileSync(resolve(ROOT, "src/assets/diagrams", name), "utf8");
  check(svg.includes("viewBox=") && svg.includes("<title") && svg.includes("<desc"), `${name} missing SVG contract tags`);
  check(!svg.includes("<foreignObject") && !svg.includes("<script"), `${name} contains forbidden SVG element`);
}

// 5. No stale domain or Google Fonts CDN leaks in dist text files
const distFiles = walkFiles(DIST).filter((f) => /\.(html|css|js|xml|txt|svg)$/.test(f));
for (const file of distFiles) {
  const text = readFileSync(file, "utf8");
  check(!text.includes("git-gud.info"), `Stale git-gud.info reference in ${file}`);
  check(!text.includes("fonts.googleapis.com"), `Google Fonts CSS reference in ${file}`);
  check(!text.includes("fonts.gstatic.com"), `Google Fonts binary reference in ${file}`);
}

if (failures > 0) {
  console.error(`\nStatic verification FAILED with ${failures} error(s).`);
  process.exit(1);
}
console.log(`Static verification PASSED: ${pages.length} routes, ${distFiles.length} dist files, 0 leaks.`);
