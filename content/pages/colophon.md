---
title: Colophon
description: How this site is built and how to verify it.
---
This site is a set of Markdown and YAML files rendered into plain HTML by a
small Node script. There is no runtime framework, no database, no admin, no
analytics, no cookies, and no third-party request.

The only client-side JavaScript is one small local file that draws the custom
cursor and animates the favicon. It is progressive enhancement: with JavaScript
off, the site still works and the native cursor stays visible.

## Type

- **Inter** for prose and display. Self-hosted variable font.
- The system monospace stack for metadata, dates, and stack lines.
- **Roboto** is used only inside the CV PDF, matching the original template.

All fonts are served from this origin. No external font service, no CDN.

## Build

The site is built from the content directory, hashed CSS/JS, and a static
`dist/`. The CV PDFs are generated from the same source with the existing
Roboto template. The code is MIT-licensed; the CV's personal data is kept out of
the public content and the PDFs are not committed.

## Verify

View source. There is no inline script, no third-party stylesheet, no
third-party image request, and no tracker. The security headers are in the
response; the `security.txt` file is at `/.well-known/security.txt`.

## License

The code is MIT-licensed. The written content and personally produced static
assets are CC BY-NC 4.0. See [`/LICENSE`](/LICENSE) and
[`/LICENSE-CONTENT`](/LICENSE-CONTENT).
