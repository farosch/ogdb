# AGENTS.md

## Project goal

OGI is a community-maintained, static source of video game information. Keep the
core dependency-free and suitable for hosting on GitHub Pages.

## Repository layout

- `website/games/`: canonical game metadata and direct Pages JSON endpoint.
- Proposed records use the field set demonstrated by
  `website/games/half-life-1998.json`;
  do not add fields there without updating the schema and documentation.
- `fixtures/`: valid and invalid examples defining validation behavior before
  a formal schema is implemented.
- `website/`: static frontend published through GitHub Pages.
- `.github/workflows/`: validation and deployment automation.
- `TODO.md`: agreed roadmap and definition of the current milestone.

## Data rules

- Preserve JSON records as human-readable UTF-8 with two-space indentation.
- Use stable, documented IDs and file names; never infer an identity from a
  single store's product identifier. Match each record's `id` to its filename.
  Store vendor or platform codes in `identifiers`, never in the canonical `id`.
  Scope identifiers with `platforms` and, when relevant, `regions`.
- Use camelCase for JSON field names.
- Use plural arrays for multiple credits, releases, ratings, and relationships.
- Keep release and identifier platform scopes within the record's top-level
  `platforms`.
- Represent artwork as structured assets with `uri`, `source`, and `license`;
  use `null` when information is unavailable.
- Store remakes and rereleases as separate records with their own platform
  subsets and identifiers. Link records by canonical ID.
- Use canonical record IDs for `predecessor`, `successor`, `remakes`, and
  `rereleases`; store series slugs in `gamesSeries`.
- Prefer `null` or an omitted optional field over invented values.
- Use ISO 8601 dates (`YYYY-MM-DD`) and consistently cased vocabulary for
  platforms, genres, modes, and languages.
- Do not commit copied or otherwise unlicensed game artwork. Reference remote
  assets only when their provenance and license are clear.
- Treat `website/games/` as the source of truth. Do not hand-maintain derived
  search indexes or API payloads.

## Implementation rules

- Keep the first version static: no required server, database, account, or API
  key.
- Add schema validation before adding substantial new metadata.
- Make data validation understandable to contributors and enforce it in CI.
- Keep frontend code portable to a plain static host and avoid hiding content
  behind client-only interaction where a static representation is practical.
- Do not add dependencies for tasks that standard-library tooling can handle
  clearly.

## Validation

Before completing a change:

1. Validate every changed JSON file with `python -m json.tool <file>`.
2. Run the repository's schema/data checks once those are introduced.
3. Check frontend changes in a browser at desktop and narrow viewport sizes.
4. Run `git diff --check`.

## Contribution expectations

- Update the schema and documentation whenever the record format changes.
- Add a focused test or fixture for validation behavior that could regress.
- Keep changes small and explain non-obvious data decisions in the pull request.
- Do not alter `LICENSE` or the project license without explicit project-owner
  approval.
