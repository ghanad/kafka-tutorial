import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check,
  Copy,
  FileText,
  Highlighter,
  LocateFixed,
  PencilLine,
  Trash2,
} from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import type { InlineNote, TextHighlight } from '../../store/useAppStore'
import { useAuth } from '../../hooks/useAuth'
import { copyTextToClipboard } from '../../utils/clipboard'
import { cn } from '../../utils/cn'
import { previewQuote } from '../../utils/inlineNoteAnchor'
import { toPersianDigits } from '../../utils/persianDigits'
import { LoginPrompt } from '../auth/LoginPrompt'
import { Badge } from '../ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { getHighlightColorOption } from '../notes/highlightColors'

interface LessonNotesProps {
  lessonId: string
  className?: string
  onOpenInlineNote?: (noteId: string) => void
  onOpenHighlight?: (highlightId: string) => void
}

const NO_INLINE_NOTES: InlineNote[] = []
const NO_HIGHLIGHTS: TextHighlight[] = []

export const LessonNotes = forwardRef<HTMLTextAreaElement, LessonNotesProps>(
  function LessonNotes({ lessonId, className, onOpenInlineNote, onOpenHighlight }, ref) {
    const savedNote = useAppStore((state) => state.notes[lessonId] ?? '')
    const inlineNotes = useAppStore((state) => state.inlineNotes[lessonId] ?? NO_INLINE_NOTES)
    const highlights = useAppStore((state) => state.highlights[lessonId] ?? NO_HIGHLIGHTS)
    const setLessonNote = useAppStore((state) => state.setLessonNote)
    const deleteLessonNote = useAppStore((state) => state.deleteLessonNote)
    const deleteInlineNote = useAppStore((state) => state.deleteInlineNote)
    const deleteHighlight = useAppStore((state) => state.deleteHighlight)
    const { isSignedIn } = useAuth()

    const [value, setValue] = useState(savedNote)
    const [isCopied, setIsCopied] = useState(false)
    const [isSaved, setIsSaved] = useState(true)
    const valueRef = useRef(value)
    const savedRef = useRef(savedNote)
    const copyTimerRef = useRef<number | undefined>(undefined)

    const sortedInlineNotes = useMemo(
      () => [...inlineNotes].sort((a, b) => b.createdAt - a.createdAt),
      [inlineNotes],
    )

    const sortedHighlights = useMemo(
      () => [...highlights].sort((a, b) => b.createdAt - a.createdAt),
      [highlights],
    )

    // Sync state when lessonId changes
    useEffect(() => {
      setValue(savedNote)
      valueRef.current = savedNote
      savedRef.current = savedNote
      setIsSaved(true)
    }, [lessonId, savedNote])

    const flushPendingNote = useCallback(() => {
      const text = valueRef.current
      if (text === savedRef.current) return
      savedRef.current = text
      setLessonNote(lessonId, text)
    }, [lessonId, setLessonNote])

    // Persist the last keystrokes even when the reader navigates away mid-debounce.
    useEffect(() => {
      return () => flushPendingNote()
    }, [flushPendingNote])

    useEffect(() => {
      return () => {
        if (copyTimerRef.current !== undefined) window.clearTimeout(copyTimerRef.current)
      }
    }, [])

    // Auto-save debounced
    useEffect(() => {
      if (value === savedNote) {
        setIsSaved(true)
        return
      }

      setIsSaved(false)
      const timer = setTimeout(() => {
        savedRef.current = value
        setLessonNote(lessonId, value)
        setIsSaved(true)
      }, 400)

      return () => clearTimeout(timer)
    }, [value, lessonId, savedNote, setLessonNote])

    async function handleCopy() {
      if (!value.trim()) return
      try {
        await copyTextToClipboard(value)
        setIsCopied(true)
        if (copyTimerRef.current !== undefined) window.clearTimeout(copyTimerRef.current)
        copyTimerRef.current = window.setTimeout(() => setIsCopied(false), 2000)
      } catch {
        setIsCopied(false)
      }
    }

    function handleDelete() {
      if (window.confirm('آیا مطمئن هستید که می‌خواهید یادداشت این درس را حذف کنید؟')) {
        deleteLessonNote(lessonId)
        valueRef.current = ''
        savedRef.current = ''
        setValue('')
        setIsSaved(true)
      }
    }

    function handleDeleteInline(noteId: string) {
      if (window.confirm('این یادداشت حذف شود؟')) {
        deleteInlineNote(lessonId, noteId)
      }
    }

    function handleDeleteHighlight(highlightId: string) {
      deleteHighlight(lessonId, highlightId)
    }

    const hasContent = value.trim().length > 0
    const hasInlineNotes = sortedInlineNotes.length > 0
    const hasHighlights = sortedHighlights.length > 0

    return (
      <Card
        id="lesson-notes"
        className={cn(
          'scroll-mt-24 border-dashed shadow-none backdrop-blur-none dark:bg-transparent',
          className,
        )}
      >
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-slate-500 dark:text-slate-500" aria-hidden="true" />
            <CardTitle className="text-sm font-bold text-slate-700 dark:text-slate-200">
              یادداشت‌های من
            </CardTitle>
            {hasInlineNotes && (
              <Badge variant="warning" size="sm">
                {toPersianDigits(sortedInlineNotes.length)} روی متن
              </Badge>
            )}
            {hasHighlights && (
              <Badge variant="primary" size="sm">
                {toPersianDigits(sortedHighlights.length)} هایلایت
              </Badge>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-500">
            انتخاب متن برای هایلایت یا یادداشت درون‌خطی
          </p>
        </CardHeader>

        <CardContent className="space-y-3 px-4 pb-4 sm:px-5 sm:pb-5">
          {hasHighlights && (
            <section aria-labelledby="text-highlights-title" className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Highlighter
                    className="h-3.5 w-3.5 text-sky-500 dark:text-sky-400"
                    aria-hidden="true"
                  />
                  <h4
                    id="text-highlights-title"
                    className="text-xs font-bold text-slate-700 dark:text-slate-200"
                  >
                    هایلایت‌های متن
                  </h4>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-500">
                  برای تغییر رنگ، متن را دوباره انتخاب کنید.
                </span>
              </div>

              <ul className="space-y-2">
                {sortedHighlights.map((highlight) => {
                  const color = getHighlightColorOption(highlight.color)
                  return (
                    <li
                      key={highlight.id}
                      className="rounded-control border border-slate-200/80 bg-slate-50/60 p-2.5 dark:border-slate-800 dark:bg-slate-900/40"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenHighlight?.(highlight.id)}
                        className="flex w-full items-start gap-2 text-start"
                        title="نمایش این هایلایت در متن درس"
                        aria-label={`نمایش هایلایت متن «${previewQuote(highlight.anchor.quote, 80)}» در متن درس`}
                      >
                        <span
                          className={cn(
                            'mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full',
                            color.dot,
                          )}
                          aria-hidden="true"
                        />
                        <span
                          dir="auto"
                          className="line-clamp-2 text-xs leading-6 text-slate-600 dark:text-slate-300"
                        >
                          «{previewQuote(highlight.anchor.quote, 160)}»
                        </span>
                      </button>

                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenHighlight?.(highlight.id)}
                          className="inline-flex min-h-6 items-center gap-1 rounded-control px-1.5 py-1 text-xs font-medium text-sky-700 transition-colors duration-150 ease-soft motion-reduce:transition-none hover:bg-sky-50 hover:text-sky-900 dark:text-sky-300 dark:hover:bg-sky-950/40 dark:hover:text-sky-100"
                        >
                          <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                          نمایش در متن
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteHighlight(highlight.id)}
                          className="inline-flex min-h-6 items-center gap-1 rounded-control px-1.5 py-1 text-xs font-medium text-slate-500 transition-colors duration-150 ease-soft motion-reduce:transition-none hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                          aria-label="حذف این هایلایت"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          حذف
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}

          {hasInlineNotes && (
            <section aria-labelledby="inline-notes-title" className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <PencilLine
                    className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400"
                    aria-hidden="true"
                  />
                  <h4
                    id="inline-notes-title"
                    className="text-xs font-bold text-slate-700 dark:text-slate-200"
                  >
                    یادداشت‌های روی متن
                  </h4>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-500">
                  روی نشانگر زرد کنار متن کلیک کنید.
                </span>
              </div>

              <ul className="space-y-2">
                {sortedInlineNotes.map((note) => (
                  <li
                    key={note.id}
                    className="rounded-control border border-amber-200/70 bg-amber-50/40 p-2.5 dark:border-amber-900/40 dark:bg-amber-950/15"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenInlineNote?.(note.id)}
                      className="block w-full text-start"
                      title="نمایش این یادداشت در متن درس"
                      aria-label={`نمایش یادداشت متن «${previewQuote(note.anchor.quote, 80)}» در متن درس`}
                    >
                      <span
                        dir="auto"
                        className="line-clamp-2 text-xs leading-6 text-amber-900/80 dark:text-amber-200/80"
                      >
                        «{previewQuote(note.anchor.quote, 160)}»
                      </span>
                    </button>

                    <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700 dark:text-slate-200">
                      {note.body}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenInlineNote?.(note.id)}
                        className="inline-flex min-h-6 items-center gap-1 rounded-control px-1.5 py-1 text-xs font-medium text-amber-700 transition-colors duration-150 ease-soft motion-reduce:transition-none hover:bg-amber-100/60 hover:text-amber-900 dark:text-amber-300 dark:hover:bg-amber-900/30 dark:hover:text-amber-100"
                      >
                        <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                        نمایش در متن
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteInline(note.id)}
                        className="inline-flex min-h-6 items-center gap-1 rounded-control px-1.5 py-1 text-xs font-medium text-slate-500 transition-colors duration-150 ease-soft motion-reduce:transition-none hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                        aria-label="حذف این یادداشت"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        حذف
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {isSignedIn ? (
            <section aria-label="یادداشت کلی این درس">
              <textarea
                ref={ref}
                id="lesson-note-textarea"
                value={value}
                onChange={(e) => {
                  valueRef.current = e.target.value
                  setValue(e.target.value)
                }}
                placeholder="نکات مهم، پرسش‌ها یا خلاصه شخصی خود از این درس را اینجا بنویسید..."
                rows={3}
                aria-label="یادداشت کلی برای این درس"
                className={cn(
                  'w-full resize-y rounded-control border border-slate-200 bg-slate-50/50 p-3 text-start text-sm leading-relaxed text-slate-800 transition-colors duration-150 ease-soft motion-reduce:transition-none',
                  'placeholder:text-slate-400 focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20',
                  'dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-primary-500 dark:focus:bg-slate-900',
                )}
              />

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-500">
                <span className="flex items-center gap-1.5">
                  {hasContent && isSaved ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                      <span className="text-emerald-600 dark:text-emerald-400">ذخیره شد</span>
                    </>
                  ) : hasContent && !isSaved ? (
                    <span>در حال ذخیره...</span>
                  ) : (
                    <span>ذخیره خودکار هم‌زمان با تایپ فعال است.</span>
                  )}
                </span>

                <div className="flex items-center gap-2">
                  {hasContent && <span>{toPersianDigits(value.length)} کاراکتر</span>}
                  {hasContent && (
                    <>
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex min-h-6 items-center gap-1 rounded-control px-1.5 py-1 text-xs font-medium text-slate-500 transition-colors duration-150 ease-soft motion-reduce:transition-none hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                      >
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {isCopied ? 'کپی شد' : 'کپی'}
                      </button>
                      <button
                        type="button"
                        onClick={handleDelete}
                        className="inline-flex min-h-6 items-center gap-1 rounded-control px-1.5 py-1 text-xs font-medium text-slate-500 transition-colors duration-150 ease-soft motion-reduce:transition-none hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        حذف
                      </button>
                    </>
                  )}
                </div>
              </div>
            </section>
          ) : (
            <LoginPrompt message="برای نوشتن یادداشت خصوصی این درس، با حساب گوگل خود وارد شوید. یادداشت‌ها فقط برای شما قابل مشاهده است." />
          )}
        </CardContent>
      </Card>
    )
  },
)
