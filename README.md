# OGDB (Open Game Database)

Community-maintained open database of video game metadata.

## Project status

OGDB is an early prototype. The current target is **Milestone 1: trustworthy,
browsable first record**: define and validate the data contract, then serve the
validated records from the static site. See [TODO.md](TODO.md) for the detailed
roadmap and [AGENTS.md](AGENTS.md) for repository-wide contribution guidance.

## Features
- JSON file per game
- Searchable GitHub Pages frontend
- API-ready structure
- Community contributions via Pull Requests

## Proposed record format

[website/games/half-life-1998.json](website/games/half-life-1998.json)
demonstrates the proposed version 1 schema. It covers identity, credits, release metadata,
classification, description, artwork, website, and relationships to remakes
and rereleases.

The canonical field layout is also manifested in [fixtures/](fixtures/), with
complete and minimal valid records plus focused invalid examples.

The canonical `id` identifies an OGDB record, while `identifiers` preserves
vendor, platform, store, cartridge, or catalog codes that external applications
can query. For example, an emulator can use a code read from a game image to
locate the matching record without treating that code as the canonical ID.
Each identifier can be scoped to the applicable `platforms` and `regions`.

A remake or rerelease is a separate record with its own platform subset and
vendor identifiers. `remakes` and `rereleases` link those records by canonical
ID. Series membership and chronological relationships use `gamesSeries`,
`predecessor`, and `successor`.

Before treating this as stable, Milestone 1 will formalize required fields,
controlled values, asset references, and relationship types. Records use a
repository-owned, cross-platform ID in lowercase slug form, with the release
year as a disambiguator. The ID is also the JSON filename, for example
`half-life-1998`.

## Structure
```
website/
  games/
  generated/ (build output)
.github/workflows/
```

## Example API

```
GET /games/half-life-1998.json
```

Run `python scripts/build_site.py`, then serve `website/` with any static HTTP
server for local development. Canonical records already live under
`website/games/`; the build only generates `generated/games.json`, which is not
hand-maintained.

## License
MIT
