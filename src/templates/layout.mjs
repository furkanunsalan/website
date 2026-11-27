import { esc } from "../lib/html.mjs";

const NAV = [
  ["Experience", "/experience"],
  ["Projects", "/projects"],
];

function navLinks(path) {
  return NAV.map(([label, href]) => {
    const active =
      href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
    return `<a href="${href}"${active ? ' class="active" aria-current="page"' : ""}>${label}</a>`;
  }).join("");
}

export function layout({
  site,
  title,
  description,
  path,
  body,
  noindex = false,
  ogImage = "/og/default.png",
  assetCss,
  assetJs,
  bodyClass = "",
}) {
  const fullTitle =
    path === "/" ? `${site.name} | ${site.role}` : `${title} | ${site.name}`;
  const canonical = `${site.url}${path}`;
  const year = new Date().getFullYear();
  const isProjectDetail = path.startsWith("/projects/") && path !== "/projects";
  const back =
    path === "/" || isProjectDetail
      ? ""
      : `  <p class="back mobile-back"><a href="/">‹ Back to home</a></p>
`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(fullTitle)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(canonical)}">
  <link rel="icon" href="/icon.png">
  <style>html{background:#000;color-scheme:dark}</style>
  <link rel="stylesheet" href="${esc(assetCss)}">
  <meta name="theme-color" content="#000000">
  <meta name="color-scheme" content="dark">
  <meta name="robots" content="${noindex ? "noindex, nofollow, noarchive" : "noarchive"}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(site.name)}">
  <meta property="og:title" content="${esc(fullTitle)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${esc(site.url + ogImage)}">
  <meta name="twitter:card" content="summary_large_image">
  <script src="${esc(assetJs)}" defer></script>
</head>
<body${bodyClass ? ` class="${esc(bodyClass)}"` : ""}>
  <a class="skip" href="#main">Skip to content</a>
  <header class="site-head">
    <div class="wrap head-row">
      <a class="wordmark" href="/" aria-label="Furkan Ünsalan">Furkan Ünsalan</a>
      <nav class="site-nav" aria-label="Primary">${navLinks(path)}</nav>
    </div>
  </header>
  <main id="main" class="wrap">
${back}${body}
  </main>
  <footer class="site-foot">
    <div class="wrap foot-row">
      <p>© ${year} Furkan Ünsalan</p>
      <p>
        <a href="/privacy">Privacy</a><span class="sep">/</span>
        <a href="/colophon">Colophon</a><span class="sep">/</span>
        <a href="/LICENSE">MIT</a><span class="sep">/</span>
        <a href="/LICENSE-CONTENT">CC BY-NC 4.0</a>
      </p>
    </div>
  </footer>
</body>
</html>`;
}
