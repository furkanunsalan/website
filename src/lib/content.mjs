import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import YAML from "yaml";

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const parseYaml = (p) => YAML.parse(read(p));

export function loadContent() {
  const site = parseYaml("content/site.yml");
  site.url = (process.env.SITE_URL || "https://furkanunsalan.dev").replace(/\/$/, "");

  const experience = parseYaml("content/experience.yml");
  const projects = parseYaml("content/projects.yml");
  const postDir = path.join(root, "content/writing");
  const posts = fs.existsSync(postDir)
    ? fs
        .readdirSync(postDir)
        .filter((f) => f.endsWith(".md"))
        .map((file) => {
          const raw = fs.readFileSync(path.join(postDir, file), "utf8");
          const { data, content } = matter(raw);
          if (!data.title || !data.date) {
            throw new Error(`post missing title/date: ${file}`);
          }
          return {
            slug: file.replace(/\.md$/, ""),
            title: data.title,
            date: data.date,
            lang: data.lang || "en",
            tags: data.tags || [],
            excerpt: data.excerpt || "",
            body: content.trim(),
          };
        })
        .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    : [];

  const pageDir = path.join(root, "content/pages");
  const pages = {};
  for (const file of fs.readdirSync(pageDir).filter((f) => f.endsWith(".md"))) {
    const raw = fs.readFileSync(path.join(pageDir, file), "utf8");
    const { data, content } = matter(raw);
    pages[file.replace(/\.md$/, "")] = {
      ...data,
      body: content.trim(),
    };
  }

  let contributions = null;
  const contributionsPath = path.join(root, "content/github-contributions.json");
  if (fs.existsSync(contributionsPath)) {
    contributions = JSON.parse(fs.readFileSync(contributionsPath, "utf8"));
  }

  return { site, experience, projects, posts, pages, contributions };
}
