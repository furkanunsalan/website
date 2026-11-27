# Contributing

This is a personal site, so unsolicited large changes are unlikely to be merged. Corrections are welcome.

## Good contributions

- Typo and accessibility fixes.
- Broken-link or build-error reports.
- Small, focused fixes with a clear explanation.

## Please do not

- Add analytics, tracking, cookies, comments, forms, or third-party embeds.
- Add a runtime framework, database, or client-side data fetching.
- Publish private names, personal media, email addresses, or CV data.
- Reformat the whole repository in one pull request.

## Workflow

1. Open an issue for anything larger than a typo.
2. Keep changes scoped and explain the privacy impact.
3. Run `pnpm build && pnpm check` before opening a pull request.
4. Do not include generated `dist/`, CV PDFs, plaintext `cv/data.yml`, or secrets.

Code is licensed under MIT; prose and original assets are CC BY-NC 4.0. By contributing, you agree that your contribution may be distributed under those terms.
