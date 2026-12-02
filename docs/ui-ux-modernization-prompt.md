# UI/UX Modernization Brief — Persian Offline Learning Platform

You are a senior product designer and frontend engineer. Your task is to audit and modernize the UI/UX of this repository without changing its product behavior, content, routes, data model, or offline guarantees.

Repository: `/Users/ali/codes/kafka-tutorial`

Stack: React 18, Vite, TypeScript, Tailwind CSS, React Router with `HashRouter`, Zustand with `persist`, framer-motion, lucide-react, prism-react-renderer, recharts, and locally bundled Vazirmatn fonts.

Work directly in the repository. Do not ask clarifying questions unless you are truly blocked. Make tasteful, defensible design decisions and keep the build green.

---

## 0. Read before touching code

Read these files first, in this order:

1. `AGENTS.md` — the repository rules override this brief wherever they conflict.
2. `package.json`, `tailwind.config.js`, `src/index.css`, `index.html`, `src/App.tsx`
3. `src/components/layout/Layout.tsx`, `Header.tsx`, `Sidebar.tsx`, `Footer.tsx`, `LessonLayout.tsx`
4. `src/pages/CoursesPage.tsx`, `CourseLandingPage.tsx`, `LessonPage.tsx`, `ProgressPage.tsx`, `NotFoundPage.tsx`
5. `src/components/ui/` — all primitives, especially `Button`, `Card`, `Badge`, `Callout`, `ProgressBar`, `Tabs`, `Accordion`, `CodeBlock`, `DeepDive`, `FontSettingsPanel`, `FontSettingsModal`
6. `src/content/courses/types.ts`, `src/content/courses/index.ts`, `src/content/site.ts`
7. One lesson from `src/content/lessons/` and one explainer from `src/components/simulators/` so you understand the reading and diagram patterns.

Do not trust this brief blindly. Verify the current state from the code.

---

## 1. Product context and hard constraints

### Product

- This is a Persian, RTL, offline-first, multi-course learning platform.
- Courses currently include Kafka, Kubernetes, Cilium, Docker, Redis, and Linux.
- Lessons are long-form Persian technical content with inline SVG diagrams, step-by-step explainers, code blocks, callouts, deep-dive blocks, bookmarks, completion tracking, one general note per lesson, and inline notes anchored to selected text.
- All user data lives in `localStorage` under `kafka-tutorial-store`. There is no backend.
- The site must work fully offline after `npm run build`.

### Non-negotiable rules

- Keep the UI and all prose in Persian. Technical terms stay in Latin script and must be wrapped with `<Ltr>` inside Persian sentences.
- Use Persian digits in prose and Latin digits in code, CLI commands, config values, offsets, positions, and timestamps.
- Use Tailwind logical utilities only: `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`. Do not introduce `ml-*`, `mr-*`, `pl-*`, `pr-*`, `left-*`, or `right-*` in new work.
- Do not add external CDNs, remote fonts, remote images, analytics, or runtime network dependencies.
- Do not add new npm dependencies. The expected solution has zero `package.json` changes. Reuse existing libraries.
- Do not change `HashRouter` or any route path.
- Do not use plain `href="#..."` for in-page anchors. Use scroll handlers, as `LessonLayout` already does.
- Do not change lesson ids, lesson slugs, section ids, course ids, course slugs, or route slugs. Saved progress depends on them.
- Do not change the persisted schema or `STORE_VERSION`. Do not add a new `localStorage` key.
- Do not change the lesson content registry or the lesson content model.
- Do not reorder lessons or sections.
- Do not add quizzes.
- Do not edit `dist/`.
- Do not create git commits.
- Keep all existing component exports and props backward compatible. Lesson files must not need edits because a shared component changed.

### Verification rule

This repository explicitly forbids browser-based visual verification and browser automation dependencies. Respect that:

- Do not add Playwright, Puppeteer, or similar tools.
- Do not rely on screenshots.
- Verify with source review, responsive class reasoning, `npm run lint`, and `npm run build`.
- Run `npm run lint` and `npm run build` after each major phase and again at the end.
- If a check fails, fix the cause. Do not weaken lint rules.

---

## 2. Current-state audit targets

Study the current implementation and confirm or reject these observations. Do not blindly “fix” something that is already good.

### Visual system

- The app currently mixes several surface treatments: white/70 glass cards, `backdrop-blur`, soft shadows, grid backgrounds, blurred indigo and fuchsia orbs, gradient text, and a gradient progress bar.
- The combination reads as a template rather than one coherent product. There are too many competing decorative effects.
- Radii are inconsistent across controls, cards, panels, modals, and hero sections.
- Some meaningful metadata is rendered at `10px` or `11px`, which is too small for Persian reading and for low-contrast gray text.
- The primary indigo palette is good. The extra fuchsia accent is used decoratively rather than semantically.
- Dark mode uses many low-opacity surfaces. Check that borders, muted text, code blocks, and active states still have clear hierarchy.

### Shell

- The header packs brand, course switcher, full-width search, progress, progress link, font settings, and theme toggle into one row. It is cramped on small screens.
- The course switcher is a native `<details>` element styled as a button. It works, but its open state, focus state, and mobile behavior need review.
- The sidebar is information-dense: section rows, lesson rows, completion icons, reading time, note indicators, badges, and a progress card. The hierarchy is not always obvious.
- The header contains two different sidebar toggles on desktop/mobile, which can be confusing.
- The footer is functional but visually disconnected from the rest of the shell.

### Pages

- The home hero and course landing hero repeat the same decorative pattern: grid background, two blurred orbs, a badge, a large headline, three stats, and multiple CTAs.
- Course cards contain three actions (“ورود به دوره”, “ادامه”, “پیشرفت دوره”), which weakens the primary action.
- The course landing page repeats a generic “why this platform” section on every course. This is redundant and pushes the actual roadmap down.
- The lesson page has a large action cluster, a separate table-of-contents toggle, a bottom “lesson status” card that duplicates the top completion action, and a second completion button. Consolidate.
- The lesson reading column is good in spirit, but the hierarchy, spacing, tables, code blocks, and callouts can be more editorial and calmer.
- The progress page is a long vertical stack of header, stats, section progress, tabs, typography settings, and backup. It needs a clearer dashboard hierarchy on wide screens.
- The 404 page is acceptable but can better match the refined shell.

### Accessibility and motion

- Some icon-only controls are labelled correctly; keep that.
- Some muted text is likely below 4.5:1 contrast, especially `text-slate-400` on white and low-opacity surfaces.
- Several animated backgrounds and section reveals exist. Every animation and transition must respect `prefers-reduced-motion`.
- Focus states exist globally, but they should be consistent across all interactive surfaces, including cards used as links, tabs, drawers, and modal controls.
- Touch targets should be at least `40px`; prefer `44px` on mobile.

---

## 3. Design direction

Adopt one coherent direction: **calm technical editorial**.

The product should feel like a well-made Persian technical publication with interactive figures, not like a generic SaaS landing page.

### Principles

1. **Reading first.** Every layout decision should make long Persian lessons easier to scan and read.
2. **One accent, used with meaning.** Indigo is the brand and action color. Emerald means success/completion. Amber means caution or “coming soon”. Rose means danger/destructive. Do not use decorative fuchsia or rainbow gradients.
3. **Borders before shadows.** Prefer a 1px border and a subtle shadow. Reserve heavy shadows for menus, dialogs, and the sticky header.
4. **Calm surfaces.** Use solid or near-solid surfaces. Remove glassmorphism from cards. Keep `backdrop-blur` only where it materially helps, such as the sticky header and modal overlays.
5. **One decorative idea at most.** At most one subtle background treatment in the whole app, ideally only in the home hero. Remove floating orbs, animated blobs, and repeated grid backgrounds.
6. **Clear hierarchy.** Use a small, consistent type scale. Do not use tiny gray text to carry important meaning.
7. **Purposeful motion.** Short, quiet transitions. No infinite decorative animation. No layout-shifting hover effects.
8. **System over patches.** Fix shared tokens and primitives first, then pages. Do not solve the same problem six different ways.

### Suggested token targets

Use these as a starting point; adjust only if the result is demonstrably better.

- Radius: controls `10–12px`, cards `14–16px`, panels `18px`, hero/modal `22–24px`.
- Shadow: card `0 1px 2px rgb(15 23 42 / 0.04), 0 12px 32px -24px rgb(15 23 42 / 0.25)`; popover/modal stronger and more diffuse.
- Spacing rhythm: `4 / 6 / 8 / 12 / 16 / 20 / 24 / 32 / 40`.
- Type:
  - Page display: `2–2.6rem`, weight `800`, tight but readable Persian line-height.
  - Page title: `1.75–2rem`, weight `800`.
  - Section title: `1.35–1.5rem`, weight `800`.
  - Card title: `1rem–1.125rem`, weight `700–800`.
  - Body: follows the user’s typography setting; do not hard-code a smaller body size.
  - Meta: `12px` minimum for meaningful information; `11px` only for compact badges.
- Reading measure: about `60–72ch` for Persian prose; do not let the article stretch across the full shell.
- Focus: `2px` ring, offset `2px`, using the primary color and a surface-aware offset color.

### What “modern” should mean here

- More whitespace and stronger grouping, not more effects.
- Fewer boxes inside boxes.
- Fewer competing calls to action.
- A distinctive, confident hero that fits the brand.
- A lesson page that feels like a premium documentation reader.
- A progress page that feels like a useful personal dashboard.
- Consistent states: default, hover, active, focus-visible, disabled, loading, empty, and error.

---

## 4. Step-by-step execution plan

Follow the phases in order. Keep the app buildable after each phase.

### Phase 1 — Baseline and audit

1. Run `npm run lint` and `npm run build` before editing. Record the baseline.
2. Inspect the routes in `src/App.tsx` and map each route to its page component.
3. Write a short internal audit with 10–15 findings ranked by user impact. Group findings into:
   - shared tokens/foundations,
   - shell,
   - shared components,
   - page-specific,
   - accessibility/motion.
4. Decide which findings are system-level and must be fixed in shared code.
5. Do not start page-specific styling before the shared foundation is clear.

### Phase 2 — Foundations

1. Refine `tailwind.config.js`:
   - Add named radius tokens if useful (`control`, `card`, `panel`, `hero`).
   - Refine `boxShadow` to a small set (`card`, `popover`, `modal`, `focus`).
   - Keep the primary palette; remove or stop using decorative fuchsia where it has no semantic meaning.
   - Add transition timing tokens if useful.
2. Refine `src/index.css`:
   - Base body background and text colors.
   - Selection, focus-visible, and scrollbar behavior if needed.
   - A small set of reusable component recipes, for example:
     - `.surface-card`
     - `.surface-panel`
     - `.eyebrow`
     - `.page-title`
     - `.section-title`
     - `.meta-text`
   - Do not create a parallel styling system; keep it Tailwind-first and small.
3. Refine `.lesson-prose`:
   - Consistent vertical rhythm.
   - Refined `h2` and `h3` hierarchy.
   - Better lists, links, strong text, tables, and inline code.
   - Keep the existing TOC contract: `h2` and `h3` only.
   - Do not use numeric prefixes in headings.
4. Add a reduced-motion-safe transition pattern. Every new transition must include `motion-reduce:transition-none` or be disabled by the existing global reduced-motion rule.
5. Run `npm run lint` and `npm run build`.

### Phase 3 — Shell

1. `Header`:
   - Keep it sticky, but make it feel quieter: solid or near-solid surface, clear border, subtle shadow only when needed.
   - Establish a clear order: mobile menu, brand, course switcher, search, progress, actions.
   - On mobile, do not let the search field squeeze the brand and actions. Use one of these patterns:
     - a search icon that expands into a full-width row under the header, or
     - a compact search trigger that opens a small search panel.
   - Keep keyboard behavior: focus opens results, Escape closes, Enter opens the first result, click outside closes.
   - Ensure the header works at `360px`, `390px`, `768px`, `1024px`, and `1440px`.
2. `Sidebar`:
   - Improve hierarchy: course title, progress summary, section list, lesson list, secondary links.
   - Use at least `12px` for meaningful lesson metadata.
   - Make the active lesson unmistakable without relying only on color.
   - Keep section collapse/expand and “collapse all” behavior.
   - Keep the mobile drawer accessible: focus trap, Escape, backdrop click, body scroll lock.
3. `Layout`:
   - Unify page gutters and vertical rhythm.
   - Keep the skip link and main-content focus behavior.
   - Ensure the sidebar and main content do not cause horizontal overflow at any breakpoint.
4. `Footer`:
   - Simplify. Keep brand, short offline explanation, course links, and progress link.
   - Make it visually belong to the same system.
5. Run `npm run lint` and `npm run build`.

### Phase 4 — Shared components

Refine the primitives so pages become simpler:

- `Button`: consistent radius, height, padding, icon sizing, focus ring, and disabled state. Keep all variants and sizes backward compatible.
- `Card`: calmer surface, consistent radius and border, subtle shadow. Remove `backdrop-blur` from the base card.
- `Badge`: readable sizes and contrast; keep semantic variants.
- `Callout`: use a clear start-border accent and a soft tinted background; keep the four variants and the default titles.
- `ProgressBar`: prefer a solid indigo fill (or a restrained indigo tonal gradient). Remove the fuchsia gradient unless it is semantically justified. Keep `role="progressbar"` and `aria-valuenow`.
- `Tabs`: make the active tab unmistakable, keep keyboard arrow navigation, and keep the existing API.
- `Accordion`: refine spacing, focus, and reduced-motion behavior.
- `CodeBlock`: keep `dir="ltr"` and left alignment. Improve the header hierarchy. Remove the fake macOS window dots unless they serve a real purpose. Keep filename/language and copy feedback. Ensure horizontal scrolling on mobile.
- `DeepDive`: keep the `details`-based behavior and the `h3` TOC contract. Refine the summary row and inner spacing.
- `FontSettingsPanel` / `FontSettingsModal`: align with the new tokens; do not change persistence or typography behavior.
- Inputs and search: consistent height, radius, border, focus, placeholder, and clear button.

Do not add a new UI primitive if an existing one can be extended without breaking its API.

Run `npm run lint` and `npm run build`.

### Phase 5 — Home page (`CoursesPage`)

1. Rework the hero:
   - One strong Persian headline.
   - One short supporting paragraph.
   - One primary CTA and one secondary CTA.
   - A compact “continue learning” card when a last visited lesson exists.
   - A compact stat strip, not three separate boxed cards competing with the CTAs.
2. Remove duplicated decorative effects. At most one subtle background treatment.
3. Rework the course grid:
   - `1` column on mobile, `2` on tablet, `3` on wide screens if the cards remain readable.
   - Each card: icon, level, title, description with a sensible line clamp, compact metadata, progress, and one primary action.
   - Do not put three equally weighted buttons in every card.
   - Make the whole card’s primary action obvious without creating nested interactive elements.
4. Add a short “how it works” or platform-value section only if it earns its space. Keep it compact.
5. Keep the offline/data explanation, but make it a quiet footnote rather than a competing section.

### Phase 6 — Course landing page (`CourseLandingPage`)

1. Keep the course-specific visual for Kafka (`HeroDiagram`) and the overview card for other courses, but unify the surrounding layout.
2. Refine the hero:
   - Course level, short title, long description.
   - Primary CTA: start or continue.
   - Secondary CTA: jump to roadmap.
   - A quiet link to course progress.
   - Compact stats.
3. Remove or condense the repeated generic “why this platform” section. The course page should get to the roadmap faster.
4. Refine the roadmap:
   - Clear vertical progression.
   - Section number, status, title, description, published lesson count, section progress.
   - Completed, available, and coming-soon states must be distinguishable by more than color.
   - One clear “enter section” action per section.
5. Refine the final CTA panel. Keep it strong but not louder than the lesson content.
6. Keep the course-specific copy and metadata unchanged.

### Phase 7 — Lesson page (`LessonLayout`)

1. Make reading the priority:
   - Breadcrumb and lesson meta should be compact.
   - Title and description should have a clear hierarchy.
   - The article column should have a comfortable reading measure.
   - The TOC column should be sticky and quiet.
2. Consolidate the action cluster:
   - Primary action: complete / undo complete.
   - Secondary icon actions: bookmark, note, copy, TOC visibility.
   - Keep labels and tooltips accessible.
   - Remove the duplicate completion card at the bottom, or replace it with one slim, non-duplicative completion bar.
3. Refine the table of contents:
   - Clear active state.
   - Comfortable line height.
   - Mobile accordion above the content.
   - Do not create a second competing navigation pattern.
4. Refine the prose:
   - `h2` and `h3` hierarchy.
   - Lists, tables, inline code, links, blockquotes if present.
   - Callouts and deep dives.
   - Code blocks and diagrams must remain LTR and scroll horizontally when needed.
5. Preserve all note behavior:
   - General note.
   - Inline note creation from selected text.
   - Inline note viewing and editing.
   - Note indicators in the sidebar and progress page.
6. Refine previous/next lesson cards.
7. Keep all simulator and explainer logic untouched. If you change shared UI tokens, verify that explainer frames still look coherent.

### Phase 8 — Progress page (`ProgressPage`)

1. Turn the page into a dashboard:
   - Header with a clear progress summary and completion count.
   - A compact stat row for completed lessons, bookmarks, and notes.
   - Course progress list or section progress, depending on scope.
   - Tabs for completed, bookmarks, and notes.
2. On wide screens, consider a two-column layout:
   - Main column: progress and detail tabs.
   - Side column: typography settings and backup/restore.
   - On mobile, stack in a sensible order.
3. Keep the destructive “clear all data” flow with its confirmation state.
4. Keep import/export behavior and messages.
5. Use consistent empty states. Prefer existing `Callout`/`Card` patterns over adding a new primitive.
6. Keep the Persian date formatting and all functional behavior.

### Phase 9 — 404 and final polish

1. Refine the 404 page to match the new shell.
2. Audit all pages for:
   - consistent page gutters,
   - consistent section spacing,
   - consistent card radii and shadows,
   - consistent badge and meta sizing,
   - no leftover `text-[10px]` for meaningful text,
   - no leftover decorative gradients or blobs,
   - no `transition-all`,
   - no `ml-*`/`mr-*`/`pl-*`/`pr-*` in new code.
3. Check both light and dark themes in the source.
4. Check `360px`, `390px`, `768px`, `1024px`, `1280px`, and `1440px` behavior by reasoning about the classes.
5. Run the final verification.

---

## 5. Page-by-page acceptance criteria

### Home

- The first screen communicates what the platform is, who it is for, and where to start.
- There is one obvious primary action.
- The course grid is scannable in under 10 seconds.
- Course cards have equal visual weight and no action overload.
- The page does not look like a generic SaaS template.

### Course landing

- The course identity is clear immediately.
- The roadmap is reachable without scrolling through repeated generic content.
- Section states are clear: completed, available, coming soon.
- The page works for all six courses, not just Kafka.

### Lesson

- A reader can start reading within one screen.
- The title, description, meta, and actions do not compete.
- The article measure is comfortable.
- The TOC is useful but quiet.
- Code, tables, callouts, deep dives, diagrams, and explainers remain readable in both themes and on mobile.
- Notes, bookmarks, completion, and copy behavior still work.

### Progress

- The user can answer “how am I doing?” in one glance.
- Completed lessons, bookmarks, notes, typography, and backup are clearly grouped.
- Destructive actions are visually distinct and still require confirmation.

### Shell

- Header is usable at `360px` without squeezing or overflow.
- Sidebar is readable and navigable with keyboard.
- Footer is quiet and consistent.
- No route loses its active state or navigation context.

---

## 6. Accessibility checklist

- Body text contrast at least `4.5:1`; large text at least `3:1`.
- Do not use `text-slate-400` for meaningful body copy on white.
- Every interactive element has a visible `focus-visible` state.
- Icon-only buttons have `aria-label` and, where useful, `title`.
- Drawers, modals, tabs, accordions, and menus are keyboard reachable.
- Touch targets are at least `40px`; prefer `44px` on mobile.
- Do not rely on color alone for status. Pair it with text or an icon.
- Respect `prefers-reduced-motion` for every animation and transition.
- Keep `dir="ltr"` for code, CLI, diagrams, offsets, positions, and timestamps.
- Keep the skip link working.
- Keep heading order meaningful. Do not add decorative headings that pollute the TOC.

---

## 7. Responsive checklist

- `360px`: no horizontal overflow; header does not crowd; lesson actions wrap or scroll sensibly; code blocks scroll; TOC is an accordion.
- `390px`: same as above with slightly more breathing room.
- `768px`: course cards and lesson actions have a comfortable layout; sidebar drawer remains usable.
- `1024px`: desktop sidebar and header layout are stable.
- `1280px`: lesson TOC and article columns are balanced.
- `1440px`: shell max width feels intentional; reading measure does not become too wide.
- Long Persian titles wrap without clipping.
- Long Latin technical terms do not break the layout.

---

## 8. Motion rules

- Use motion to explain a state change, not to decorate.
- Prefer `150–220ms` ease-out transitions.
- Do not use infinite floating, pulsing, or gradient animations in the shell or page backgrounds.
- Do not animate layout properties when a transform or opacity would do.
- Every animated component must have a reduced-motion path.
- Remove `transition-all`; name the properties that actually change.

---

## 9. Definition of done

The task is complete only when all of the following are true:

- [ ] `npm run lint` passes.
- [ ] `npm run build` passes.
- [ ] `package.json` has no new dependencies.
- [ ] No new remote assets, fonts, images, or network calls.
- [ ] All existing routes still resolve.
- [ ] Lesson ids, slugs, section ids, course ids, and course slugs are unchanged.
- [ ] `STORE_VERSION` is unchanged.
- [ ] Bookmarks, completion, general notes, inline notes, import, and export still work.
- [ ] Lesson content files are unchanged unless a compile fix was strictly required.
- [ ] Simulator and explainer logic is unchanged.
- [ ] Persian copy is preserved; any microcopy changes are minimal and in Persian.
- [ ] Technical terms use `<Ltr>`.
- [ ] Persian digits are used in prose.
- [ ] New layout code uses logical utilities.
- [ ] Both light and dark themes are coherent.
- [ ] Reduced motion is respected.
- [ ] No horizontal overflow at `360px`.
- [ ] No meaningful text below `12px`; badges may be `11px`.
- [ ] No decorative fuchsia or rainbow gradient remains unless it has a semantic reason.
- [ ] No `text-[10px]` remains for meaningful content.
- [ ] No `transition-all` remains in touched files.
- [ ] No `href="#..."` in-page anchors were introduced.
- [ ] The final diff is focused; unrelated files are not reformatted.

---

## 10. Final response format

When finished, respond with:

1. **What changed** — a short summary of the design direction and the highest-impact fixes.
2. **Files changed** — grouped by foundation, shell, components, pages.
3. **Design decisions** — 5–8 bullets explaining the system choices, especially anything a reviewer might question.
4. **Verification** — the exact commands run and their results.
5. **Tradeoffs / follow-ups** — anything intentionally left out, and why.

Do not include screenshots. Do not claim visual verification you did not perform.

---

## 11. Quick forbidden list

- No new dependencies.
- No Google Fonts or remote assets.
- No new routes.
- No route renames.
- No id/slug changes.
- No store schema changes.
- No lesson reordering.
- No quizzes.
- No content rewrites.
- No browser automation.
- No `dist/` edits.
- No commits.
- No `href="#..."` anchors.
- No `ml-*`/`mr-*`/`pl-*`/`pr-*` in new code.
- No decorative animation loops.
- No `transition-all`.
- No 10px meaningful text.
- No glassmorphism on every card.
- No second design system.

If a proposed improvement conflicts with `AGENTS.md`, `AGENTS.md` wins. If it conflicts with product behavior or saved user data, do not do it.
