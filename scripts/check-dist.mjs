import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "dist");
const errors = [];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

if (!fs.existsSync(dist)) {
  console.error("dist/ missing — run pnpm build first");
  process.exit(1);
}

const files = walk(dist);
const html = files.filter((f) => f.endsWith(".html"));
const css = files.filter((f) => f.endsWith(".css"));

for (const file of html) {
  const text = fs.readFileSync(file, "utf8");
  const rel = path.relative(dist, file);

  for (const match of text.matchAll(/<(script|img|iframe|source)\b[^>]*\bsrc="https?:\/\/[^"]+"/gi)) {
    errors.push(`${rel}: remote ${match[1]} src`);
  }
  for (const match of text.matchAll(/<link\b[^>]*\bhref="https?:\/\/[^"]+"/gi)) {
    const tag = match[0];
    if (!/rel="canonical"/.test(tag)) errors.push(`${rel}: remote <link> ${tag}`);
  }
  for (const match of text.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/gi)) {
    if (!/^\/(diagrams|hero)\//.test(match[1])) errors.push(`${rel}: unexpected image ${match[1]}`);
  }
  if (/<iframe\b/i.test(text)) errors.push(`${rel}: iframe present`);
}

for (const file of css) {
  const text = fs.readFileSync(file, "utf8");
  if (/url\(\s*['"]?https?:\/\//i.test(text)) errors.push(`${path.relative(dist, file)}: remote url()`);
  if (/@import\s+url\(\s*['"]?https?:\/\//i.test(text)) errors.push(`${path.relative(dist, file)}: remote @import`);
}

for (const required of [
  "index.html",
  "404.html",
  "sitemap.xml",
  "robots.txt",
  "cv/index.html",
  "cv/Furkan-Unsalan-CV.pdf",
  "cv/Furkan-Unsalan-Resume.pdf",
  "LICENSE",
  "LICENSE-CONTENT",
  ".well-known/security.txt",
]) {
  if (!fs.existsSync(path.join(dist, required))) errors.push(`missing dist/${required}`);
}

const cvPage = fs.readFileSync(path.join(dist, "cv/index.html"), "utf8");
if (!/name="robots" content="noindex, nofollow, noarchive"/.test(cvPage)) errors.push("cv page missing noindex");
if (!/Furkan-Unsalan-CV\.pdf/.test(cvPage)) errors.push("cv page missing full CV link");

const robots = fs.readFileSync(path.join(dist, "robots.txt"), "utf8");
if (!/Sitemap: https:\/\/furkanunsalan\.dev\/sitemap\.xml/.test(robots)) errors.push("robots.txt missing sitemap");

if (errors.length) {
  console.error(`check-dist: ${errors.length} issue(s)`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(`check-dist: ok (${html.length} HTML files, ${css.length} CSS files)`);
