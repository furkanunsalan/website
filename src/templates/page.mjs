import { esc } from "../lib/html.mjs";

export function page({ p, body }) {
  return `<section class="page-head">
  <h1>${esc(p.title)}</h1>
  ${p.description ? `<p class="page-lead">${esc(p.description)}</p>` : ""}
</section>
<article class="prose page-prose">
${body}
</article>`;
}

export function cv({ p, body }) {
  return `<section class="page-head">
  <h1>CV</h1>
</section>
<div class="cv-card">
  <div>
    <p class="eyebrow">Full CV</p>
    <p class="cv-title">The long version</p>
    <p class="muted">Every professional role, the projects, and the community work.</p>
  </div>
  <a class="button" href="/cv/Furkan-Unsalan-CV.pdf">View full CV (PDF)</a>
</div>
<div class="cv-card">
  <div>
    <p class="eyebrow">Short resume</p>
    <p class="cv-title">One page</p>
    <p class="muted">The same story, cut to a single page.</p>
  </div>
  <a class="button" href="/cv/Furkan-Unsalan-Resume.pdf">View short resume (PDF)</a>
</div>
${body.trim() ? `<article class="prose page-prose">${body}</article>` : ""}`;
}
