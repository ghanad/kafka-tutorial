# AGENTS.md — course and section model

Types live in `src/content/courses/types.ts`; read it before editing metadata.

## Shape

- One file per course: `src/content/courses/<course>.ts`, exporting
  `<course>Course: Course` (for example `kafkaCourse`, `dockerCourse`).
- Sections are declared as a `CourseSectionInput[]` constant at the top of the
  file. Lessons there are `LessonMetaInput`, so they have no `courseId`.
- At the bottom of the file, map the input to attach the course id, following
  the existing pattern exactly:

  ```ts
  sections: input.map((section) => ({
    ...section,
    lessons: section.lessons.map((lesson) => ({ ...lesson, courseId: 'kafka' })),
  })),
  ```

- `Course` fields: `id`, `slug`, `title`, `shortTitle`, `description`,
  `longDescription`, `level`, `icon`, `sections`.
- `icon` is a key resolved by `getCourseIcon` in
  `src/components/ui/courseIcons.ts`. Add the mapping there for a new key.
- `level` is Persian prose, for example «از صفر تا تولید», «از پایه تا عملیات»,
  «از پایه تا سیستمی».
- Register the course in the `courses` array in `src/content/courses/index.ts`.
  `allSections`, `allLessons`, `publishedLessons` and the lookup helpers derive
  from that array, so no other file needs editing.

## Ids and status

- Lesson ids, lesson slugs and section ids are globally unique across courses.
- Prefix new ids and slugs with the course (`k8s-`, `docker-`, `redis-`, `cil-`,
  `linux-`). Existing Kafka ids have no prefix and must never be renamed:
  `localStorage` progress, bookmarks, highlights and notes are keyed by them.
- Each lesson's `sectionId` must equal its parent section's `id`.
- Order matters: array order is the sidebar order, and lesson order inside a
  section is the reading order.
- `status: 'published'` means the lesson has a content component registered in
  `src/content/lessons/index.ts` and counts toward progress. `status: 'planned'`
  is metadata only; the UI shows it as «به‌زودی».

## Progress

- Per course: `getCourseProgress`; global: `getProgressPercent`; both in
  `src/utils/progress.ts`.
- Never hard-code the Kafka course in shared UI. Iterate `courses` /
  `getCoursePublishedLessons` so every course behaves the same.
