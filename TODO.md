# OGDB roadmap

## Milestone 1: trustworthy, browsable first record

**Goal:** a contributor can add one game record, have it validated in CI, and
find it on the deployed static website without maintaining any duplicate data.

`website/games/half-life-1998.json` is the proposed version 1 record shape. Its
fields are grouped as follows:

- Identity: `id`, `name`, `identifiers`
- Credits and releases: `developers`, `publishers`, `releases`
- Classification: `platforms`, `genres`, `modes`, `ratings`, `tags`, `languages`
- Editorial content: `description`
- Artwork: `assets`
- External data: `website`
- Sequence: `gamesSeries`, `predecessor`, `successor`
- Relationships: `remakes`, `rereleases`

### 1. Define the data contract

- [ ] Keep canonical IDs repository-owned and match them to filenames. Use
      lowercase slugs with the release year as a disambiguator, such as
      `half-life-1998`.
- [ ] Define controlled `identifiers` namespaces and types, plus optional
      `platforms` and `regions` scopes, so clients can reliably distinguish
      console, cartridge, store, and catalog codes for the same game.
- [ ] Define controlled values for rating systems, regions, platforms, genres,
      modes, languages, and asset licenses.
- [ ] Decide whether a record represents a game title, a specific edition, or
      a release, including how `remakes` and `rereleases` refer to other
      records. A remake or rerelease receives its own record and platform
      subset.
- [ ] Define the registry and validation rules for slugs in `gamesSeries`.
- [ ] Validate `predecessor` and `successor` references, including missing
      targets and cycles.
- [ ] Decide which of the proposed fields are required. A likely baseline is
      `id`, `name`, `releaseDate`, `platforms`, `genres`, `modes`, and
      `description`; artwork and relationship fields can be optional.
- [x] Keep canonical records in `website/games/` so direct JSON endpoints do
      not require duplicated files.
- [ ] Keep all field names in camelCase and standardize array item casing
      before publishing the schema.
- [ ] Add a versioned JSON Schema for the proposed fields, including required
      fields, optional fields, date/URL formats, enums, and array constraints.
- [ ] Normalize the sample record so its ID and file location agree with the
      documented identity model.
- [ ] Document controlled values or a process for extending them.
- [ ] Define whether absent, multiple, and unknown values use omission, an
      empty array, or `null`.

Acceptance criteria:

- Every record maps to exactly one documented path.
- Every record's canonical `id` exactly matches its JSON filename.
- A contributor can determine which fields are required without reading code.
- Invalid records fail for structural errors, not only invalid JSON syntax.

### 2. Add deterministic validation

- [ ] Add a dependency-free validation command for all records.
- [ ] Validate unique IDs, ID/filename matches, identifier namespaces and
      scopes, dates, URLs, enum values, and required fields.
- [ ] Validate cross-references if editions, remakes, rereleases, or franchises
      are introduced.
- [x] Add valid and invalid fixtures for important schema rules.
- [ ] Replace the syntax-only workflow with the project validation command.

Acceptance criteria:

- Pull requests cannot merge a duplicate, misplaced, or schema-invalid record.
- Validation failure identifies the file and field that need attention.
- The same command runs locally and in CI.

### 3. Build the static vertical slice

- [x] Generate a game manifest/index from `website/games/` during a documented
      build step.
- [ ] Show a responsive list of games and an individual detail view.
- [ ] Add client-side name/platform search without requiring a backend.
- [ ] Define loading and no-results states.
- [ ] Ensure the deployed site reads the same records validated in CI.

Acceptance criteria:

- A newly added valid game appears after the Pages deployment without copying
  its record.
- The page works on desktop and mobile with only static hosting.
- No canonical record is duplicated in generated frontend output.

### 4. Make contributions viable

- [ ] Expand the README with scope, status, local validation, data layout, and
      deployment instructions.
- [ ] Add `CONTRIBUTING.md` with a first-record walkthrough and review
      checklist.
- [ ] Add a pull-request template for game submissions and field sources.
- [ ] Document the source/citation and artwork policy.
- [ ] Add community health files if the project intends to accept broad public
      contributions.

Acceptance criteria:

- A new contributor can submit a correctly structured record without private
  project knowledge.
- Metadata claims and asset provenance are reviewable.

## Suggested direction after Milestone 1

1. Publish a stable, versioned schema and document compatibility guarantees.
2. Add generated indexes by platform, developer, publisher, genre, and release
   year.
3. Add richer search/filtering and accessible page navigation.
4. Add source provenance per field or record.
5. Support release and edition relationships explicitly.
6. Only introduce hosted APIs, authentication, or a write service if a static
   build no longer serves the project's actual use cases.

## Explicitly out of scope for the first milestone

- User accounts, voting, moderation dashboards, or write APIs.
- A hosted database or custom backend.
- Scraping third-party sites.
- Unlicensed artwork hosting.
- Automated data accuracy guarantees.

## Key decisions to make first

- How should ID collisions be handled when two unrelated games share a title
  and release year?
- Is OGDB modeling a game, an edition, and a release separately?
- Which initial fields are required versus optional?
- What license and citation standard applies to imported metadata?
- How should aliases and regional release titles be represented?
- Can an identifier be scoped to a region or release when the same game has
  different vendor codes?
- Should `rating` support multiple ratings systems or one region-specific
  system?
- Should image fields contain paths, full URLs, or structured asset metadata?
- What identifiers do values in `remakes` and `rereleases` reference?
- Should a vendor code that changes by region require `regions`, or is the code
  itself sufficiently region-specific?
