# AGENTS.md — lesson content

Lesson bodies live in `src/content/lessons/<camelCase>.tsx` and are rendered
inside `LessonLayout`. Read `ciliumArchitecture.tsx` (Callout, CodeBlock,
DeepDive and an explainer in one lesson) and `logSegments.tsx` (explainer-heavy)
before writing a new lesson.

## Wiring

- Export a named component `<Name>Content` and register it in
  `src/content/lessons/index.ts` under the lesson slug:

  ```ts
  'my-lesson-slug': {
    Content: lazyLesson(() => import('./myLesson'), 'MyLessonContent'),
  },
  ```

- The key must match a `published` lesson slug from
  `src/content/courses/<course>.ts`; metadata lives there, not here.

## Style

- All prose is Persian. Technical terms stay in Latin script and are wrapped in
  `<Ltr>...</Ltr>` inside Persian sentences.
- Persian digits in prose; Latin digits in code, CLI commands, config values and
  identifiers.
- Use `CodeBlock` for code and CLI samples (it enforces `dir="ltr"`).
- Use `Callout` with the existing variants `info`, `tip`, `warning`, `danger`
  instead of inventing new box styles.
- Reuse `Button`, `Badge`, `Tabs`, `Accordion` and other `src/components/ui`
  primitives; do not add dependencies or remote assets.
- For dynamic numbers in the UI use `toPersianDigits` / `formatPersianNumber`
  from `src/utils/persianDigits.ts`.

## Structure

- Use `h2` and `h3` for headings: the table of contents is generated from them.
  Numeric prefixes («۱.») are optional; keep them consistent within one lesson.
- Keep the main reading path short. Details that are not needed to use the
  feature (file formats, byte layouts, numeric proofs, internal algorithms) go
  into `DeepDive` from `src/components/ui/DeepDive.tsx`. Its title renders as
  `h3` and appears in the table of contents; inner `DeepDiveSection` parts render
  `h4` and stay out of it.
- Prefer concrete examples, numeric calculations, comparison tables, analogies,
  and a «اشتباه‌های رایج» section; close with a short «جمع‌بندی».
- Interactive visuals are explainers, not playgrounds: read
  `src/components/simulators/AGENTS.md` first. Introduce an explainer with one
  sentence in the surrounding prose and refer back to a specific step when it
  clarifies a subtle point.
