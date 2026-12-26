# Sprint 2 — Review & Retrospective

|                 |                                                      |
| --------------- | ---------------------------------------------------- |
| **Dates**       | 2026-12-21 → 2026-12-27 (closed early on 2026-12-22) |
| **Sprint Goal** | Load sites through a swappable, tested `SiteService` |
| **Planned**     | 11 points (3 stories)                                |
| **Completed**   | 11 points ✅                                         |
| **Velocity**    | Sprint 1: 5 · Sprint 2: 11                           |

## Sprint Review — what we shipped

| Story                          | PR  | Points | Outcome                                                                                                       |
| ------------------------------ | --- | ------ | ------------------------------------------------------------------------------------------------------------- |
| US-1 #2 Swappable SiteService  | #6  | 5      | `SiteService` contract, typed `SiteServiceError`, runtime-validated GeoJSON mapper, `LocalGeoJsonSiteService` |
| US-2 #3 Loading & error states | #7  | 3      | `useSites` hook: discriminated-union state, derived loading, abort on query change/unmount, shared cache      |
| US-3 #4 Unit tests             | #8  | 3      | Vitest + RTL: 4 files, 45 tests; race condition tested with a fake service                                    |

**Demo:** `npm run test` → 45 passed. `useSites({ cities: ['Riverside'] })` → `loading` then `success` (2 sites).

**Review follow-ups (not blocking, tracked for later):**

- Avoid spinner flicker when cached data returns instantly (`isRefreshing`)
- Add `'unknown'` error kind instead of mapping unexpected errors to `'network'`
- Expose `invalidate()` / retry through the `SiteService` interface
- Add coverage reporting with a threshold (Sprint 4, CI)

## Retrospective

### 👍 Keep doing

- One story → one branch → one PR with `Closes #N`; review notes ranked 🔴/🟡/🟢
- Addressing review feedback in the _next related_ story instead of reopening merged PRs
- **Mutation-checking tests:** removing `controller.abort()` must make tests fail — this caught a race test that passed for the wrong reason (the shared cache hid the race)

### 🔧 What went wrong → what we changed

| Problem                                                | Root cause                                                 | Fix applied                                                                                          |
| ------------------------------------------------------ | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| PR #6 merged with a merge commit and a truncated title | Squash-only not configured                                 | Settings: squash only, default message = PR title, auto-delete branches                              |
| A feature commit landed on `main`                      | Pasted a block of commands that included `git switch main` | Recovered with `merge --ff-only` + `reset --hard origin/main` after checking `git log --graph --all` |
| "Phantom" modified files                               | CRLF vs LF on Windows                                      | `.gitattributes` (`* text=auto eol=lf`), Prettier `endOfLine: lf`                                    |
| Tests failed: `makeFeature is not a function`          | Fixture file saved empty (0 bytes)                         | Check file size / save-all before running tests                                                      |
| 41 instead of 45 tests                                 | Test file pasted partially                                 | Verify test **counts**, not only "passed"                                                            |
| `package-lock.json` dropped from the commit            | Over-broad restore                                         | Never `git restore .`; lock file always committed with `package.json`                                |
| Pushed an empty branch (`Total 0`)                     | Commit made on another branch                              | `git config --global push.autoSetupRemote true`                                                      |

### 🎯 Action items for Sprint 3

- [ ] Run `git branch --show-current` + `git status` before every commit
- [ ] Run commands one at a time when they include `switch`, `restore` or `reset`
- [ ] Set VS Code `files.eol` to `\n`
- [ ] Board convention: the board tracks **user stories only**; PRs link via `Closes #N`
- [ ] Sprint 4: automate format/lint/typecheck/test in GitHub Actions so these checks no longer depend on memory
