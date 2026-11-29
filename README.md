# furkanunsalan.dev

A static, frameworkless personal site. Markdown and YAML in, plain HTML and CSS out. No database, no runtime framework, no analytics, no cookies, no third-party requests.

The public site is the only thing this repository deploys. The private map of places lives in a separate application at [places.furkanunsalan.dev](https://places.furkanunsalan.dev).

## Architecture

```mermaid
flowchart LR
  DEV[Furkan] -->|content/*.yml + *.md| BUILD[Node build script]
  BUILD -->|dist/ HTML + CSS| GH[GitHub Actions]
  GH -->|rsync| VPS["/srv/www/furkanunsalan.dev"]
  VPS --> CADDY[Caddy file_server]
  CADDY --> VISITOR[Visitor]
  CADDY -->|forward_auth| AUTH[Authentik]
  AUTH --> PLACES[places app :3014]
  PLACES --> DB[(places Postgres)]
```

- **Build time only:** Node 22, `gray-matter`, `markdown-it`, `yaml`, and the CV workspace.
- **Runtime:** Caddy serves static files. There is no Node process, database, framework, or server-side rendering for this site.
- **Client JS:** one small local `src/ui.js` for the cursor, favicon, cipher wordmark, and mobile navigation. No third-party scripts.
- **Deploy:** GitHub Actions builds and rsyncs `dist/` to the VPS. `main` goes to production; `develop` goes to the preview directory.

## Local

```sh
pnpm install
pnpm build        # writes dist/
pnpm preview      # http://localhost:4321
pnpm check        # static QA gate
```

`pnpm dev` builds and then starts the same preview server. Do not edit `dist/` by hand.

## Content

- `content/site.yml` — name, role, intro, links, PGP.
- `content/experience.yml` — professional experience and volunteering.
- `content/projects.yml` — projects and project detail bodies.
- `content/pages/*.md` — privacy, colophon, CV page.
- `content/github-contributions.json` — build-time commit-ledger snapshot. The browser never calls GitHub.

## CV

The CV renderer is a separate workspace in `cv/`, using `@react-pdf/renderer`. It reads `cv/data.yml` and writes two PDFs into `public/cv/`:

```sh
pnpm cv
```

`cv/data.yml` and `public/cv/*.pdf` are gitignored. The public repository carries the encrypted source `cv/data.yml.age`; CI decrypts it with the `AGE_SECRET_KEY` GitHub Actions secret, renders the PDFs, builds the site, and deploys both. The plaintext source and PDFs never enter git.

The CV page is `noindex` and is intentionally absent from the sitemap. See `cv/README.md` for the encryption and regeneration commands.

## Checks

```sh
pnpm check
```

`check-dist` verifies required files, no remote assets, no unexpected images, internal links, and the CV `noindex`. `check-names` verifies that public HTML only names Teachfluence and Furkan's own projects, and never the withheld employers, communities, or `me@furkanunsalan.dev`.

## Deploy

GitHub Actions needs these repository secrets:

| Secret | Purpose |
|---|---|
| `DEPLOY_HOST` | VPS hostname or IP |
| `DEPLOY_USER` | `deploy` |
| `DEPLOY_SSH_KEY` | private key for the deploy user |

The workflow needs **no age key**: the CV PDFs are committed under `public/cv/`
(see below), so a deploy is just build + rsync.

The deploy user owns `/srv/www/furkanunsalan.dev` only. Caddy serves `/srv/www/furkanunsalan.dev/current` for production and `/srv/www/furkanunsalan.dev/preview` for the preview branch. Access logs for the site are disabled.

Manual production deploy:

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm check
rsync -az --delete dist/ deploy@host:/srv/www/furkanunsalan.dev/releases/$(git rev-parse --short HEAD)/
```

### CV source and PDFs

The CV source (`cv/data.yml`) is private. It is **not** in the repo and neither is
an encrypted copy — it lives age-encrypted in Proton Drive as
`[98] Backups/website/data.yml.age`, encrypted to the same recipient as the VPS
backups (the only age key in use). To change the CV:

```sh
# export the VPS backup identity from Proton Pass to a 600 file first
age -d -i ~/.config/secrets/vps-age.txt ~/Library/CloudStorage/ProtonDrive-*/"[98] Backups/website/data.yml.age" > cv/data.yml
pnpm cv                      # regenerate public/cv/*.pdf
git add public/cv/*.pdf && git commit -m "Update CV"
```

Rotate the deploy key if it is exposed. Never commit `.env` files, the age
identity or `cv/data.yml`; the generated PDFs are committed on purpose because
the site publishes them verbatim.

## Licenses

Code: MIT (`LICENSE`). Content: CC BY-NC 4.0 (`LICENSE-CONTENT`). The CV source and PDFs are excluded from the content license. Third-party notices are in `THIRD-PARTY-NOTICES.md`.
