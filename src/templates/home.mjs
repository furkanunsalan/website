import { esc } from "../lib/html.mjs";
import { contributionSvg } from "../lib/contributions.mjs";

export function home({ site, projects, contributions }) {
  const selected = [
    projects.find((p) => p.featured),
    ...projects.filter((p) => !p.featured),
  ]
    .filter(Boolean)
    .slice(0, 3);
  const socials = site.links
    .filter((link) => link.label !== "Email")
    .map((link) => {
      const external = /^https?:/.test(link.url);
      return `<a href="${esc(link.url)}"${external ? ` target="_blank" rel="noopener noreferrer" aria-label="${esc(link.label)} (opens in a new tab)"` : ""}><span class="profile-social-label">${esc(link.label)}</span></a>`;
    })
    .join("");

  return `<section class="profile" id="contact">
  <figure class="hero-banner">
    <img class="hero-banner__art" src="/hero/banner.webp" alt="" width="1500" height="500" data-cursor="idle">
    <img class="hero-banner__portrait" src="/hero/portrait.webp" alt="Furkan Ünsalan" width="460" height="460" data-cursor="idle">
  </figure>
  <h1 class="profile-name">Furkan Ünsalan <span class="profile-zone">@ IST</span></h1>
  <div class="profile-socials">${socials}</div>
  <p class="profile-intro">${esc(site.intro).replaceAll("\n", " ")}</p>
  <nav class="mobile-page-links" aria-label="Pages">
    <a href="/experience"><span>Experience</span><small>The roles, teams, and work behind them.</small></a>
    <a href="/projects"><span>Projects</span><small>Things I have built and maintain.</small></a>
    <a class="page-link-cv" href="/cv"><span>CV</span><small>Full CV and the one-page resume.</small></a>
  </nav>
  <div class="profile-contact">
    <a class="contact-mail" href="mailto:${esc(site.email)}">${esc(site.emailText).replace("[dot] dev", '<span class="nowrap">&nbsp;[dot] dev</span>')}</a>
  </div>
  <p class="profile-pgp">${site.pgp.url ? `<a href="${esc(site.pgp.url)}">${esc(site.pgp.label)}</a>` : esc(site.pgp.label)}</p>
</section>

<section class="home-section ledger-section">
  ${contributionSvg(contributions)}
</section>

<section class="home-section">
  <div class="section-head"><h2>Selected work</h2><a class="section-link" href="/projects">All projects</a></div>
  <ol class="work-list">
    ${selected
      .map(
        (p) => `<li>
      <a class="work-row" href="/projects/${esc(p.slug)}">
        <span class="work-main">
          <span class="work-title">${esc(p.name)}</span>
          <span class="work-role">${esc(p.role)}</span>
          <span class="work-summary">${esc(p.summary)}</span>
          <span class="work-stack">${esc(p.stack)}</span>
        </span>
      </a>
    </li>`,
      )
      .join("")}
  </ol>
</section>
`;
}