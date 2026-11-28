import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import MarkdownIt from "markdown-it";
import { loadContent } from "../src/lib/content.mjs";
import { esc, hash } from "../src/lib/html.mjs";
import { layout } from "../src/templates/layout.mjs";
import { home } from "../src/templates/home.mjs";
import { experience } from "../src/templates/experience.mjs";
import { projects, project } from "../src/templates/projects.mjs";
import { page, cv } from "../src/templates/page.mjs";
import { notFound } from "../src/templates/not-found.mjs";

const root = process.cwd();
const dist = path.join(root, "dist");
const publicDir = path.join(root, "public");
const content = loadContent();
const { site, experience: exp, projects: projectList, pages, contributions } = content;

const md = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: true,
  breaks: false,
});
const linkOpen =
  md.renderer.rules.link_open ||
  ((tokens, idx, options, env, self) => self.renderToken(tokens, idx, options));
md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const href = tokens[idx].attrGet("href") || "";
  if (/^https?:\/\//.test(href)) {
    tokens[idx].attrSet("target", "_blank");
    tokens[idx].attrSet("rel", "noopener noreferrer");
  }
  return linkOpen(tokens, idx, options, env, self);
};

function buildHash() {
  try {
    return execSync("git rev-parse --short HEAD", { cwd: root, stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return "dev";
  }
}

const build = buildHash();
const buildDate = new Date().toISOString().slice(0, 10);

function clean() {
  fs.rmSync(dist, { recursive: true, force: true });
  fs.mkdirSync(path.join(dist, "assets"), { recursive: true });
}

function write(file, body) {
  const target = path.join(dist, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, body);
}

function cssBundle() {
  const fonts = fs.readFileSync(path.join(root, "src/styles/fonts.css"), "utf8");
  const css = fs.readFileSync(path.join(root, "src/styles/site.css"), "utf8");
  const bundle = `${fonts}\n${css}`;
  const name = `site.${hash(bundle)}.css`;
  fs.writeFileSync(path.join(dist, "assets", name), bundle);
  return `/assets/${name}`;
}

function jsBundle() {
  const js = fs.readFileSync(path.join(root, "src/ui.js"), "utf8");
  const name = `ui.${hash(js)}.js`;
  fs.writeFileSync(path.join(dist, "assets", name), js);
  return `/assets/${name}`;
}

function pageHtml({ title, description, route, body, noindex = false, bodyClass = "" }) {
  return layout({
    site,
    title,
    description,
    path: route,
    body,
    noindex,
    assetCss,
    assetJs,
    buildHash: build,
    buildDate,
    bodyClass,
  });
}

function render(markdown, slug = "", title = "") {
  let i = 0;
  const source = (markdown || "").replace(/```mermaid\n[\s\S]*?```/g, () => {
    const token = `DIAGRAMBLOCK${i}`;
    i += 1;
    return `\n\n${token}\n\n`;
  });
  let html = md.render(source);
  html = html.replace(/<p>DIAGRAMBLOCK(\d+)<\/p>/g, (_, n) => {
    const file = path.join(publicDir, "diagrams", `${slug}-${n}.svg`);
    if (!fs.existsSync(file)) {
      throw new Error(`missing diagram public/diagrams/${slug}-${n}.svg`);
    }
    const alt = `Diagram ${Number(n) + 1} from ${title || slug.replaceAll("-", " ")}`;
    const svg = fs.readFileSync(file, "utf8");
    const version = hash(svg);
    const box = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
    const dims = box ? ` width="${Math.round(Number(box[1]))}" height="${Math.round(Number(box[2]))}"` : "";
    return `<figure class="diagram"><img src="/diagrams/${esc(slug)}-${n}.svg?v=${version}"${dims} alt="${esc(alt)}" data-cursor="idle"></figure>`;
  });
  return html;
}

function sitemap() {
  const routes = [
    "/",
    "/experience",
    "/projects",
    ...projectList.map((p) => `/projects/${p.slug}`),
    "/privacy",
    "/colophon",
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (route) => `  <url><loc>${esc(site.url + route)}</loc><changefreq>monthly</changefreq></url>`,
  )
  .join("\n")}
</urlset>`;
}

function robots() {
  return `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/

User-agent: ia_archiver
Disallow: /

User-agent: archive.org_bot
Disallow: /

Sitemap: ${site.url}/sitemap.xml
`;
}

function llms() {
  return `# ${site.name}

> ${site.tagline}

${site.intro}

## Pages
- [Home](${site.url}/)
- [Experience](${site.url}/experience)
- [Projects](${site.url}/projects)
- [CV](${site.url}/cv)
- [Privacy](${site.url}/privacy)
- [Colophon](${site.url}/colophon)

## Notes
- Static site. No database, no analytics, no cookies, no third-party requests.
- Contact: ${site.email}
- PGP: ${site.pgp.label}
`;
}

clean();
const assetCss = cssBundle();
const assetJs = jsBundle();

write(
  "index.html",
  pageHtml({
    title: "Home",
    description: site.intro.replaceAll("\n", " ").trim(),
    route: "/",
    bodyClass: "home-page",
    body: home({ site, projects: projectList, contributions }),
  }),
);

write(
  "experience/index.html",
  pageHtml({
    title: "Experience",
    description: "Professional experience and volunteering.",
    route: "/experience",
    body: experience({ experience: exp }),
  }),
);

write(
  "projects/index.html",
  pageHtml({
    title: "Projects",
    description: "Selected projects and contributions.",
    route: "/projects",
    body: projects({ projects: projectList }),
  }),
);

for (const p of projectList) {
  write(
    `projects/${p.slug}/index.html`,
    pageHtml({
      title: p.name,
      description: p.summary,
      route: `/projects/${p.slug}`,
      body: project({ p, body: render(p.body, p.slug, p.name) }),
    }),
  );
}

write(
  "cv/index.html",
  pageHtml({
    title: "CV",
    description: "Full CV and short resume.",
    route: "/cv",
    noindex: true,
    body: cv({ p: pages.cv, body: render(pages.cv.body) }),
  }),
);

for (const slug of ["privacy", "colophon"]) {
  write(
    `${slug}/index.html`,
    pageHtml({
      title: pages[slug].title,
      description: pages[slug].description || "",
      route: `/${slug}`,
      body: page({ p: pages[slug], body: render(pages[slug].body) }),
    }),
  );
}

write(
  "404.html",
  pageHtml({
    title: "Not found",
    description: "This page was never filed.",
    route: "/404",
    noindex: true,
    body: notFound(),
  }),
);

write("sitemap.xml", sitemap());
write("robots.txt", robots());
write("llms.txt", llms());

fs.cpSync(publicDir, dist, { recursive: true });

if (fs.existsSync(path.join(publicDir, "cv"))) {
  fs.cpSync(path.join(publicDir, "cv"), path.join(dist, "cv"), { recursive: true });
} else {
  console.warn("warn: public/cv missing — /cv PDFs will 404 until the CV build runs");
}

console.log(`built ${projectList.length} projects`);
console.log(`css ${assetCss}`);
console.log(`js  ${assetJs}`);
console.log(`out ${dist}`);
