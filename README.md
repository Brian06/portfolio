# Portfolio

My personal portfolio: a single page drawn as a transit map. As you scroll, a route draws itself
down the page through a stop for each job, project and section, and Pip, the mascot, walks along
it.

Built with [Astro](https://astro.build), TypeScript, [Tailwind CSS v4](https://tailwindcss.com),
[GSAP](https://gsap.com) and [Lenis](https://lenis.darkroom.engineering).

## Getting started

You need Node 22.23.4 or newer and [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm dev        # http://localhost:4321
```

## Commands

| Command              | What it does                                              |
| :------------------- | :-------------------------------------------------------- |
| `pnpm dev`           | Start the dev server at `localhost:4321`                  |
| `pnpm build`         | Build the site into `dist/`                               |
| `pnpm preview`       | Preview the build                                         |
| `pnpm check`         | Type-check the project                                    |
| `pnpm format`        | Format with Prettier (`pnpm format:check` only checks)    |
| `pnpm test`          | Unit tests with Vitest (`pnpm test:coverage` for coverage) |
| `pnpm test:e2e`      | End-to-end tests with Playwright, on the built site       |
| `pnpm test:e2e:ui`   | Playwright's UI mode                                      |

Before the first end-to-end run, install the browser with
`pnpm exec playwright install chromium`.

## Editing the content

- Personal details, navigation and SEO defaults: `src/site.config.ts`
- Experience, projects and the tech stack: `src/content/*.json`. Their schemas are in
  `src/lib/content-schemas.ts`, so the build fails on a malformed entry.
- Colours and spacing: the tokens at the top of `src/styles/global.css`

Before deploying, set `site` in `astro.config.mjs` to the real domain. Canonical URLs, Open Graph
tags and the sitemap use it.

## Tests and CI

- **Unit tests** (`tests/unit`) cover the route geometry, formatting and content files. Coverage
  must stay at or above 80%.
- **End-to-end tests** (`tests/e2e`) run against the built site in a desktop and a mobile browser.
  Any page or console error fails a test.
- GitHub Actions runs the unit tests on pull requests and on pushes to `main`, and the end-to-end
  tests on pull requests.

## Working with AI agents

Project standards for coding agents are in [AGENTS.md](AGENTS.md) (Claude Code reads it through
[CLAUDE.md](CLAUDE.md)).

In Claude Code, `/work-on-issue <number>` takes a GitHub issue to a pull request. It creates the
branch, makes the change following the project's standards, and has these agents check the work
before it opens the PR:

| Agent                   | Checks                                                                   |
| :---------------------- | :----------------------------------------------------------------------- |
| `code-reviewer`         | Correctness, project standards, and that the change does what the issue asks |
| `qa-tester`             | Formatting, types, unit tests with coverage, build and end-to-end tests  |
| `visual-qa`             | Screenshots at phone to desktop widths, light and dark; layout and the route |
| `accessibility-auditor` | WCAG 2.2 AA: keyboard, focus, contrast, semantics, reduced motion        |
| `security-reviewer`     | Dependencies, workflows, third-party scripts, unsafe HTML and links      |

The last three run only when the change needs them. The project's own skills and agents are in
`.agents/custom/`. Third-party skills are in `.agents/skills/`, pinned in `skills-lock.json`.

## License

See [LICENSE](LICENSE).
