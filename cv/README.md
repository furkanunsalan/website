# CV workspace

The CV and the one-page resume are generated from a single source with `@react-pdf/renderer`.

## Local

```sh
cd ..
age -d -i ~/.config/secrets/website-age.txt cv/data.yml.age > cv/data.yml
pnpm cv
```

The generated files are:

- `public/cv/Furkan-Unsalan-CV.pdf`
- `public/cv/Furkan-Unsalan-Resume.pdf`

`cv/data.yml` and the PDFs are gitignored. Do not commit them.

## Encrypted source

`cv/data.yml.age` is encrypted to the age recipient in `cv/age-recipient.txt`. The identity is stored outside the repository (and must also be available to the maintainer's password manager). The GitHub Actions `AGE_SECRET_KEY` secret holds the identity for deploys.

To rotate the recipient or source:

```sh
age -r "$(cat cv/age-recipient.txt)" -o cv/data.yml.age cv/data.yml
```

Never put the identity in the repository, CI logs, or chat.
