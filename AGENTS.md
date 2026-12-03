# AGENTS.md

## Project goal

OGI Web is the static website for Open Game Info. Keep it dependency-free,
portable to GitHub Pages, and independent of the canonical data lifecycle.

## Repository ownership

- This repository owns the browser UI, website styling, static build tooling,
  and Pages deployment workflow.
- `opengameinfo/ogi-data` owns canonical game records, fixtures, and data
  validation.
- Do not commit canonical records under `website/games/`; that directory is a
  generated deployment artifact.

## Implementation rules

- Consume OGI data through the build script or the generated JSON manifest.
- Keep the first version static: no required server, database, account, or API
  key.
- Avoid hiding content behind client-only interaction where a static
  representation is practical.
- Keep frontend code portable to a plain static host.
- Do not add dependencies for work the standard library and browser APIs handle
  clearly.
- Treat changes in the OGI data layout as an integration change: update the
  builder, UI, fixtures, and data-repository version before merging.

## Validation

Before completing a change:

1. Build the site from a local checkout of `ogi-data` with
   `python scripts/build_site.py ..\ogi-data\games`.
2. Check frontend changes at desktop and narrow viewport sizes.
3. Run `git diff --check`.

## Contribution expectations

- Keep generated `website/games/` and `website/generated/` out of Git.
- Preserve accessible labels, keyboard navigation, and responsive layouts.
- Keep changes small and document externally visible behavior.
