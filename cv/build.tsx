import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { renderCvPdf } from "./render";
import type { CvModel } from "./types";

const data: any = YAML.parse(fs.readFileSync(path.join(process.cwd(), "data.yml"), "utf8"));

function model(variant: "short" | "full"): CvModel {
  const pick = <T extends { inShort?: boolean }>(items: T[]) =>
    variant === "short" ? items.filter((i) => i.inShort) : items;
  return {
    variant,
    header: data.header,
    contact: data.contact,
    summary: data.summary,
    skills: data.skills,
    certifications: data.certifications,
    languages: data.languages,
    education: data.education,
    projects: pick(data.projects),
    professional: pick(data.professional).map((e) => ({
      ...e,
      bullets: variant === "short" ? e.bullets.slice(0, 3) : e.bullets,
    })),
    volunteering: variant === "short" ? [] : data.volunteering,
  };
}

const out = path.join(process.cwd(), "..", "public", "cv");
fs.mkdirSync(out, { recursive: true });

for (const variant of ["full", "short"] as const) {
  const pdf = await renderCvPdf(model(variant));
  const name = variant === "full" ? "Furkan-Unsalan-CV.pdf" : "Furkan-Unsalan-Resume.pdf";
  fs.writeFileSync(path.join(out, name), pdf);
  console.log(name, `${(pdf.length / 1024).toFixed(1)} KB`);
}
