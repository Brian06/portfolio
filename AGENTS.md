# Portfolio

A one-page personal portfolio built with Astro, TypeScript and Tailwind CSS v4. The page is drawn
as a transit map: a route draws itself down the page as you scroll, through a stop for each job,
project and section. Pip, the mascot, walks along it.

## Commands

The package manager is pnpm, and Node must be 22.23.4 or newer (CI uses Node 24).

| Command              | What it does                                                    |
| :------------------- | :-------------------------------------------------------------- |
| `pnpm install`       | Install dependencies                                            |
| `pnpm dev`           | Start the dev server at `localhost:4321`                        |
| `pnpm build`         | Build the site into `dist/`                                     |
| `pnpm check`         | Type-check `.astro` and `.ts` files (`astro check`)             |
| `pnpm format`        | Format everything with Prettier                                 |
| `pnpm format:check`  | Check formatting without writing                                |
| `pnpm test`          | Unit tests (Vitest)                                             |
| `pnpm test:coverage` | Unit tests with coverage; fails below 80% (this is what CI runs) |
| `pnpm test:e2e`      | Build, then run the end-to-end tests (Playwright) on port 4322  |

Before the first end-to-end run, install the browser: `pnpm exec playwright install chromium`.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Project layout

```text
src/
  site.config.ts          Personal details, navigation and SEO defaults (single source of truth)
  content/*.json          Experience, projects and the tech stack (content collections)
  content.config.ts       Collections; their schemas live in src/lib/content-schemas.ts
  components/
    route/                The route: Stage (a section), Leg (one side of it), Stop, Mascot (Pip)
    sections/             One component per page section, in page order in pages/index.astro
    ui/ seo/ layout/ projects/
  lib/                    Plain TypeScript with no DOM, unit tested (route geometry, formatting…)
  scripts/                Browser scripts: route.ts (route, Pip, hero), shared.ts, mascot.ts
  styles/global.css       Design tokens (colours, rails, gutters) and Tailwind theme
tests/
  unit/                   Vitest, for src/lib and the content files
  e2e/                    Playwright against the built site, in desktop and mobile projects
.agents/skills/           Third-party agent skills (installed, pinned in skills-lock.json)
.agents/custom/           This project's own skills, agents and helper scripts
```

## Project standards

### Code

- **TypeScript strict** (`astro/tsconfigs/strict`). No `any`; type props with an `interface Props`.
- **Formatting is Prettier's** (single quotes, 100 columns, Astro and Tailwind plugins, which also
  sort classes). Run `pnpm format` before committing; don't hand-format.
- **Styling is Tailwind only.** Use the tokens from `src/styles/global.css` through Tailwind
  (`bg-surface`, `text-muted`, `text-route`, `ml-rail`…). Don't add hard-coded colours, CSS modules
  or `<style>` blocks. New tokens go in `global.css` with light and dark values.
- **Every section works in light and dark**, from 360px wide to large desktops. Below `md` the route
  moves to the left rail.
- **Motion respects `prefers-reduced-motion`**, and the page must still show all content without
  JavaScript.
- **Keep the DOM out of `src/lib`**: put maths and logic there as pure functions so they can be unit
  tested, and let `src/scripts` measure the page and call them.
- **Content changes go in `src/content/*.json` or `src/site.config.ts`**, not in components. The
  schemas in `src/lib/content-schemas.ts` validate them.
- **Comments explain why, in plain sentences.** Match the existing tone: short, specific, no
  restating the code.
- **No new dependencies** unless the issue needs one; say why in the PR.
- **Accessibility**: semantic HTML, visible focus, labelled controls, `rel="noopener"` on links that
  open a new tab, WCAG 2.2 AA contrast.

### Route invariants

When changing sections, keep these in step, as the comment in `src/pages/index.astro` says:

- Sections alternate between the right and left rails (the `side` of each `Stage`).
- The section order in `pages/index.astro`, `nav` in `site.config.ts` and `POSES` in
  `scripts/route.ts`.
- The route must never cross over content at any width. Check at 390, 768, 900, 1024, 1280 and
  1600px wide.

### Tests

- New logic in `src/lib` gets unit tests in `tests/unit`. Coverage must stay at or above 80%.
- New behaviour on the page gets an end-to-end test in `tests/e2e`. Import `test` and `expect` from
  `tests/e2e/fixtures.ts`: it fails a test on any page or console error.
- A bug fix gets a regression test that fails without the fix.
- Before a PR, all of these pass: `pnpm format:check`, `pnpm check`, `pnpm test:coverage`,
  `pnpm build` and `pnpm test:e2e`.

### Git and pull requests

- Never commit to `main`. Branch from an up-to-date `main` as `<type>/<issue>-<short-slug>`, e.g.
  `fix/12-route-overlap` or `feat/15-dark-mode-toggle`. Without an issue, drop the number
  (`test/e2e`). Types: `feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `chore`, `ci`.
- Commit subjects are short imperative sentences in plain English, without a type prefix
  ("Keep the route from crossing over section content"). The body says why.
- PRs link their issue with `Closes #<n>`, explain what changed and how it was checked, and are
  squash-merged.
- CI runs unit tests on pull requests and pushes to `main`, and end-to-end tests on pull requests.

## Custom skills and agents

They live in `.agents/custom/` and are linked into `.claude/` so Claude Code finds them.

- `work-on-issue` skill: takes a GitHub issue from branch to pull request (`/work-on-issue 12`).
- Agents it runs to check the work: `code-reviewer`, `qa-tester`, `visual-qa`,
  `accessibility-auditor` and `security-reviewer`.

To add one, put the file in `.agents/custom/skills/<name>/SKILL.md` or
`.agents/custom/agents/<name>.md`, then link it, for example:

```sh
ln -s ../../.agents/custom/agents/<name>.md .claude/agents/<name>.md
```

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
