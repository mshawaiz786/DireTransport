<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Dire Transport: project rules

- Read `PROJECT_BRIEF.md` first. Design instructions given in chat override the brief.
- **Every page follows `docs/DESIGN_GUIDELINES.md`** (colors, type, layout, components, motion). Extend that file before adding anything it doesn't cover.
- **Page structure and sections come from `docs/PAGES.md`.**
- **Frontend only.** The backend is built by another team. Reach it only through `src/lib/api/`; use typed mock data until endpoints exist.
- Never invent business facts, numbers, reviews or claims. Use `[TBD: …]` / `[CLIENT: …]` / `[STAT – TBD]` placeholders and log them in `docs/OPEN_QUESTIONS.md`.
- Never generate branded images. Log every needed image in `docs/IMAGE_REQUESTS.md` and use `<PlaceholderImage>`.
- Keep `docs/OPEN_QUESTIONS.md`, `docs/IMAGE_REQUESTS.md`, `docs/CLAIMS_REGISTER.md` and `docs/DECISIONS.md` up to date.
- No requests to third-party domains (fonts, CDNs, maps, captchas, video, analytics) without approval.
- 100% responsive from 320px to 2560px+, WCAG 2.2 AA, Lighthouse 90+.
- Links come from `@/i18n/navigation`; every UI string goes in `messages/*.json`; use the design tokens in `src/app/globals.css`.
- Run `npm run check` before finishing a task.
