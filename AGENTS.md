# AGENTS.md

Guidance for LLM coding agents. This file is loaded on every request, so keep it
short. Detailed rules live in nested `AGENTS.md` files that load only when you
touch their directory; read the matching one before editing there.

## Project

Persian, offline-first multi-course learning platform. Courses: Apache Kafka,
Kubernetes, Cilium, Docker, Redis, Linux. UI and lesson content are Persian, the
layout is RTL, routing uses `HashRouter`, and learning features have no backend:
progress, bookmarks, highlights and notes live in `localStorage`.

Cloud sync and auth are optional add-ons (`src/lib/`, `src/hooks/useAuth.ts`,
`src/hooks/useCloudSync.ts`, `src/components/auth/`). They must never become a
requirement for reading lessons or tracking progress.

After `npm run build` the site must work fully offline: no CDN, no remote fonts,
no runtime network dependency.

## Commands

```bash
npm install
npm run dev
npm run lint
npm run build   # runs tsc -b as well
npm run preview
```

## Verification

- Run `npm run lint` and `npm run build` after every code or content change.
- Do not check visuals in a browser; lint, type-check and the production build
  are the bar. Fix every error before reporting completion.

## Where to change what

| Task | Touch |
| --- | --- |
| Lesson content | `src/content/lessons/<camelCase>.tsx` exporting `<Name>Content`, registered in `src/content/lessons/index.ts` via `lazyLesson(...)` |
| Lesson metadata | `src/content/courses/<course>.ts` |
| New course or section | `src/content/courses/<course>.ts`, then `src/content/courses/index.ts` |
| Interactive explainer | `src/components/simulators/*Explainer.tsx` on top of `ExplainerFrame` |
| Hand-written SVG diagram | `src/components/diagrams/` |
| Shared UI primitives | `src/components/ui/` — reuse before creating |
| Header, sidebar, lesson layout, TOC | `src/components/layout/` |
| General note, inline notes, highlights | `src/components/layout/LessonNotes.tsx`, `src/components/notes/` |
| Progress pages and cards | `src/pages/*Page.tsx`, `src/components/progress/` |
| Persistence and migrations | `src/store/useAppStore.ts` |
| Progress math | `src/utils/progress.ts`, `src/hooks/useProgressOverview.ts` |
| Backup / restore | `src/utils/dataTransfer.ts` |
| Routes | `src/App.tsx` |

## Invariants

- Do not add dependencies unless the task truly needs one.
- Use Tailwind logical utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`,
  `end-*`, `text-start`, `text-end`); mirror directional icons for RTL.
- Every component must work in light and dark theme, and animations must respect
  `prefers-reduced-motion`.
- Lesson ids, lesson slugs and section ids are globally unique. Never rename
  existing Kafka ids or slugs (saved progress depends on them); prefix new ones
  with the course (`k8s-`, `docker-`, `redis-`, ...).
- `status: 'published'` lessons have content and count toward progress;
  `status: 'planned'` is metadata only.
- Changing the persisted schema means bumping `STORE_VERSION` in
  `src/store/useAppStore.ts` and updating `sanitizePersistedState` so old data
  migrates safely. Storage key: `kafka-tutorial-store`.
- `#` belongs to `HashRouter`: never use plain `href="#..."` for in-page
  anchors, use scroll handlers as `LessonLayout` does for the table of contents.
- Keep both note kinds working: one general note per lesson plus inline notes
  anchored to selected text. Do not add quizzes.

## Read before editing

- `src/content/lessons/AGENTS.md` — lesson writing style, components, headings.
- `src/content/courses/AGENTS.md` — course/section model and progress helpers.
- `src/components/simulators/AGENTS.md` — explainers, `ExplainerFrame`, visual
  language.
