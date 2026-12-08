@AGENTS.md

## Claude Code

- The project's standards, commands and git workflow are in AGENTS.md above. Follow them.
- To work on a GitHub issue, use the `work-on-issue` skill (`/work-on-issue <number>`). It branches,
  implements, runs the review agents and opens the pull request.
- Third-party skills are in `.claude/skills/`, linked from `.agents/skills/`. Use them when a task
  matches: `astro`, `tailwind-design-system`, `vitest`, `playwright-best-practices`,
  `accessibility`, `security-audit`, `frontend-design`.
- Put throwaway scripts (for example one-off Playwright checks) in `.tmp/`. It is ignored by git,
  and scripts there can import the project's packages. Delete them when you're done.
- Visual changes: check them in a browser at several widths, light and dark, not only with tests.
  `.agents/custom/scripts/visual-check.mjs` takes the screenshots and checks the route for overlaps.
