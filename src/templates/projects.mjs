import { esc } from "../lib/html.mjs";

export function projects({ projects }) {
  return `<section class="page-head">
  <h1>Projects</h1>
  <p class="page-lead">Selected work, ordered by how much of me is in it. No screenshots; the details are in the pages.</p>
</section>

<ol class="project-list">
  ${projects
    .map(
      (p) => `<li class="project-item">
    <a class="project-row" href="/projects/${esc(p.slug)}">
      <span class="project-main">
        <span class="project-title">${esc(p.name)}</span>
        <span class="project-role">${esc(p.role)}</span>
        <span class="project-summary">${esc(p.summary)}</span>
        <span class="project-stack">${esc(p.stack)}</span>
      </span>
    </a>
  </li>`,
    )
    .join("")}
</ol>`;
}

export function project({ p, body }) {
  return `<article class="project-detail">
  <p class="back"><a href="/projects">‹ Back to projects</a></p>
  <header class="detail-head">
    <p class="eyebrow">${esc(p.role)}</p>
    <h1>${esc(p.name)}</h1>
    ${p.note ? `<p class="detail-note">${esc(p.note)}</p>` : ""}
    <p class="detail-stack">${esc(p.stack)}</p>
    ${p.link ? `<p class="detail-link"><a href="${esc(p.link)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(p.linkLabel || p.link)} (opens in a new tab)">${esc(p.linkLabel || p.link)}</a></p>` : ""}
  </header>
  <div class="prose">${body}</div>
  <p class="back"><a href="/projects">‹ Back to projects</a></p>
</article>`;
}
