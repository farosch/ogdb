# OGI Web roadmap

## Milestone 1: browsable data repository

**Goal:** build and deploy a responsive site from `opengameinfo/ogi-data`
without maintaining copied canonical records in this repository.

### Build integration

- [x] Consume canonical records from a configurable `ogi-data` directory.
- [x] Generate the lightweight browse/search manifest.
- [x] Copy records into the Pages artifact during builds.
- [ ] Pin or otherwise coordinate compatible data-repository versions.
- [ ] Make build errors identify the source record and data contract failure.

### Frontend

- [x] Provide a responsive game list.
- [x] Provide client-side search by name, platform, and genre.
- [x] Provide individual game detail views.
- [x] Expose raw JSON links from generated Pages records.
- [ ] Add empty, loading, and request-failure states for production edge cases.
- [ ] Add accessible page navigation and focus handling.

### Deployment

- [x] Check out `ogi-data` in the Pages workflow.
- [x] Build the site before uploading the Pages artifact.
- [ ] Run browser smoke tests in CI.
- [ ] Define how web and data releases are coordinated.

## Explicitly out of scope

- Editing or validating canonical metadata in this repository.
- A hosted backend, authentication, or write API.
- Hand-maintained search indexes or copied records.
