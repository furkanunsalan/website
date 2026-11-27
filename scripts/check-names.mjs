import fs from "node:fs";
import path from "node:path";

const dist = path.join(process.cwd(), "dist");
const forbidden = [
  "Gathin",
  "MultiGroup",
  "GDG",
  "Google Developer",
  "Lodos",
  "Loopcode",
  "Haliç",
  "Hacı",
  "me@furkanunsalan.dev",
  "4th-year",
  "fourth-year",
  "flagship",
];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const html = walk(dist).filter((f) => f.endsWith(".html"));
const errors = [];
for (const file of html) {
  const rel = path.relative(dist, file);
  const text = fs.readFileSync(file, "utf8");
  for (const name of forbidden) {
    if (text.includes(name)) errors.push(`${rel}: contains "${name}"`);
  }
  if (text.includes("—") || text.includes("–")) {
    errors.push(`${rel}: contains an em/en dash`);
  }
}

if (!html.some((f) => fs.readFileSync(f, "utf8").includes("Teachfluence"))) {
  errors.push("Teachfluence missing from the public site");
}
if (!html.some((f) => fs.readFileSync(f, "utf8").includes("myne"))) {
  errors.push("myne missing from the public site");
}

if (errors.length) {
  console.error(`check-names: ${errors.length} issue(s)`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`check-names: ok (${html.length} HTML files)`);
