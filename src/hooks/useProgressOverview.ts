import { useMemo } from 'react'
import {
  findCourseForLesson,
  findLessonById,
  getCoursePublishedLessons,
  getLessonPath,
  publishedLessons,
} from '../content/courses'
import type { Course, LessonMeta } from '../content/courses'
import { useAppStore } from '../store/useAppStore'
import type { InlineNote } from '../store/useAppStore'
import {
  getCompletedLessonCount,
  getCourseProgress,
  getProgressPercent,
} from '../utils/progress'
import type { CourseProgress } from '../utils/progress'

export interface NotedLesson {
  lesson: LessonMeta
  note: string
  anchors: InlineNote[]
}

export interface ProgressOverview {
  completedLessons: string[]
  completedSet: Set<string>
  scopePublished: LessonMeta[]
  completed: LessonMeta[]
  bookmarkedLessons: LessonMeta[]
  notedLessons: NotedLesson[]
  courseProgress: CourseProgress | null
  progressPercent: number
  completedCount: number
}

export function getLessonHref(lesson: LessonMeta): string {
  const lessonCourse = findCourseForLesson(lesson)
  return lessonCourse ? getLessonPath(lessonCourse, lesson) : '/'
}

export function useProgressOverview(course?: Course): ProgressOverview {
  const completedLessons = useAppStore((state) => state.completedLessons)
  const bookmarks = useAppStore((state) => state.bookmarks)
  const notes = useAppStore((state) => state.notes)
  const inlineNotes = useAppStore((state) => state.inlineNotes)

  return useMemo(() => {
    const completedSet = new Set(completedLessons)
    const scopePublished = course ? getCoursePublishedLessons(course) : publishedLessons

    const completed = scopePublished.filter((lesson) => completedSet.has(lesson.id))

    const bookmarkedLessons = bookmarks
      .map((id) => findLessonById(id))
      .filter(
        (lesson): lesson is LessonMeta =>
          Boolean(lesson) && (!course || lesson?.courseId === course.id),
      )

    const notedLessons = scopePublished
      .map((lesson) => ({
        lesson,
        note: (notes[lesson.id] ?? '').trim(),
        anchors: inlineNotes[lesson.id] ?? [],
      }))
      .filter((item) => item.note.length > 0 || item.anchors.length > 0)

    const courseProgress = course ? getCourseProgress(course, completedLessons) : null

    return {
      completedLessons,
      completedSet,
      scopePublished,
      completed,
      bookmarkedLessons,
      notedLessons,
      courseProgress,
      progressPercent: courseProgress
        ? courseProgress.percent
        : getProgressPercent(completedLessons),
      completedCount: courseProgress
        ? courseProgress.completed
        : getCompletedLessonCount(completedLessons),
    }
  }, [bookmarks, completedLessons, course, inlineNotes, notes])
}
