# AGENTS.md — interactive explainers

Some lessons embed a narrated walkthrough: the reader moves through a short
sequence of steps and one self-contained SVG changes with each step. This is the
preferred model for new interactive visuals — no open playground, no config
inputs.

Reference implementations: `ExplainerFrame.tsx` (the shared shell),
`ConfigInjectionExplainer.tsx` (newest, frame-based),
`SparseIndexExplainer.tsx` and `TimeIndexExplainer.tsx` (older, hand-rolled).
Copy the closest one instead of inventing a layout.

## Use ExplainerFrame

`ExplainerFrame` already renders the card, the eyebrow + `h3` title + «گام X از
Y» badge, the optional `context` strip, stage tabs, the «گام قبل / گام بعد / از
اول» controls (RTL-correct, disabled at the ends), the progress bar with
`role="progressbar"`, the `aria-live` caption panel, the `dir="ltr"` scrollable
SVG wrapper, the mobile drag hint and the `footnote`.

An explainer therefore supplies only:

- step state (`step`, `setStep`, reset),
- a `caption` for the current step,
- the SVG children,
- `title`, `figureLabel`, and optionally `context`, `stages`, `footnote`,
  `viewBox`, `minWidth`.

Pass the title as the question the explainer answers, e.g. «چرا آفست ۱۰۰۶ در
ایندکس نیست؟».

## Model

- Freeze one concrete scenario (one topic, one partition, a handful of records)
  and narrate it. No randomness, no user input, no network, no `localStorage`,
  no state that survives a reload.
- Make the picture a pure function of a step index: precompute snapshots at
  module scope (`buildSnapshots()`) or replay a declarative `STEPS` list into a
  state object (`buildState(stepIndex)`). Keep that logic outside the component
  so every step renders identically every time.
- One step = one event (one append, one roll, one index entry, one cleaner
  pass). Highlight exactly what that event changed and dim the rest.
- Keep the sequence finishable (roughly 8–15 steps). If the story has two
  phases, use `stages` («نوشتن» / «جست‌وجو») instead of one long sequence.

## Captions

- State the concrete values of this step, then the reason: «رکورد offset ۱۰۰۶
  در position ۶۴۰۰ نوشته شد (۱۴۰۰ بایت).»
- Persian digits for plain prose counts (step numbers, record counts); keep
  config keys, offsets, positions, timestamps and formulas in Latin script in
  `<Ltr>` or monospace spans. Convert a value consistently within one explainer.
- When a value does not change as the reader might expect (no new index entry,
  no deletion, an out-of-order timestamp not indexed), say why in that step.
- End with one or two sentences stating the general rule, not a summary table.

## Visual language

- Import `Mark`, `boxClass` and `edgeClass` from `./ExplainerFrame`; do not
  invent new color mappings. `idle` for neutral, `active` for the current item,
  `ok` for the answer or success, `warn` for a caveat (out-of-order timestamp,
  dirty segment), `bad` for discarded or deleted, `muted` for skipped.
- Show flow with thin dashed connectors (`edgeClass(active)`); the active
  connector is `primary` and thicker.
- Put the numbers that matter (`offset`, `position`, `timestamp`) in short
  `font-mono` labels inside the figure.
- No icons, gradients or decorative legend boxes: the caption explains.
- `boxClass`/`edgeClass` already carry dark-theme classes; any extra fill or
  stroke you add needs a `dark:` counterpart.

## Constraints

- Reuse `Button`, `Badge`, `Ltr` and `toPersianDigits`; no dependencies, no new
  UI primitives, no remote assets.
- Every animated property needs `motion-reduce:transition-none`; controls must
  be labelled and keyboard reachable.
- Works in both themes, fully offline after `npm run build`.
