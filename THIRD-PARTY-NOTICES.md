# Third-party notices

This repository contains original code and content by Furkan Ünsalan, plus the following third-party components.

## Inter

The site ships self-hosted Inter Variable WOFF2 files in `public/fonts/`.

- Copyright: The Inter Project Authors
- License: SIL Open Font License, Version 1.1
- Source: https://github.com/rsms/inter

The font files are redistributed under the SIL OFL. They are not covered by this repository's MIT or CC BY-NC licenses.

## Build dependencies

The build uses open-source packages installed from the npm registry, including `gray-matter`, `markdown-it`, and `yaml`. Their licenses are available in the respective packages and in `pnpm-lock.yaml`. Build dependencies are not shipped to the browser.

## CV renderer

The CV workspace uses `@react-pdf/renderer`, React, and the Roboto font. These are build-time dependencies; the generated PDFs are not covered by the content license.
