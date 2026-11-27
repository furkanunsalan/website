import { esc, dateRange } from "../lib/html.mjs";

function entry(item, { volunteer = false } = {}) {
  const org = volunteer ? item.label : item.org;
  return `<article class="entry">
  <header class="entry-head">
    <div>
      <p class="entry-org">${esc(org)}</p>
      <h3 class="entry-role">${esc(item.role)}</h3>
    </div>
    <p class="entry-dates">${esc(dateRange(item.start, item.end))}</p>
  </header>
  ${item.note ? `<p class="entry-note">${esc(item.note)}</p>` : ""}
  ${item.summary ? `<p class="entry-summary">${esc(item.summary)}</p>` : ""}
  <ul class="bullets">
    ${(item.bullets || []).map((b) => `<li>${esc(b)}</li>`).join("")}
  </ul>
  ${item.project ? `<p class="entry-link"><a href="/projects/${esc(item.project)}">Read the project notes</a></p>` : ""}
  ${item.link ? `<p class="entry-link"><a href="${esc(item.link)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(item.link.replace(/^https?:\/\//, ""))} (opens in a new tab)">${esc(item.link.replace(/^https?:\/\//, ""))}</a></p>` : ""}
</article>`;
}

export function experience({ experience }) {
  return `<section class="page-head">
  <h1>Experience</h1>
  <p class="page-lead">Professional work first, then the community work I did alongside it. Some organization names are withheld by choice.</p>
</section>

<section class="home-section">
  <div class="section-head"><h2>Professional</h2><span class="section-meta">${experience.professional.length} roles</span></div>
  <div class="entries">
    ${experience.professional.map((e) => entry(e)).join("")}
  </div>
</section>

<section class="home-section">
  <div class="section-head"><h2>Volunteering</h2><span class="section-meta">${experience.volunteering.length} roles</span></div>
  <div class="entries">
    ${experience.volunteering.map((e) => entry(e, { volunteer: true })).join("")}
  </div>
</section>`;
}
