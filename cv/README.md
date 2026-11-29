# CV workspace

The CV and the one-page resume are generated from a single source with `@react-pdf/renderer`.

## Local

```sh
cd ..
# The source lives age-encrypted in Proton Drive, encrypted to the VPS backup
# recipient (the only age key in use). Export that identity from Proton Pass
# to a 600 file first.
age -d -i ~/.config/secrets/vps-age.txt \
  ~/Library/CloudStorage/ProtonDrive-*/"[98] Backups/website/data.yml.age" > cv/data.yml
pnpm cv
```

The generated files are:

- `public/cv/Furkan-Unsalan-CV.pdf`
- `public/cv/Furkan-Unsalan-Resume.pdf`

`cv/data.yml` stays private and gitignored. **The PDFs are committed** — CI has
no age key and the site publishes them verbatim, so a CV change is
`pnpm cv` → commit the two PDFs.

## Encrypted source

The source is not in the repository at all. It lives in Proton Drive as
`[98] Backups/website/data.yml.age`, encrypted to the VPS backup recipient
(`cv/age-recipient.txt` mirrors that public recipient). The identity lives only
in the password manager; no GitHub secret holds it any more.

To rotate the recipient or source:

```sh
age -r "$(cat cv/age-recipient.txt)" -o data.yml.age cv/data.yml
```

Never put the identity in the repository, CI logs, or chat.
