import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { CSSProperties, RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Check, PencilLine, Trash2 } from 'lucide-react'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useAuth } from '../../hooks/useAuth'
import { useAppStore } from '../../store/useAppStore'
import { useAuthGate } from '../../store/useAuthGate'
import type {
  HighlightColor,
  InlineNote,
  NoteAnchor,
  TextHighlight,
} from '../../store/useAppStore'
import { cn } from '../../utils/cn'
import {
  createNoteAnchor,
  findAnchorRange,
  getRangeAnchorRect,
  isSameAnchor,
  measureNoteHighlights,
  previewQuote,
} from '../../utils/inlineNoteAnchor'
import type { NoteHighlight } from '../../utils/inlineNoteAnchor'
import {
  HIGHLIGHT_COLOR_OPTIONS,
  HIGHLIGHT_RECT_ACTIVE_CLASSES,
  HIGHLIGHT_RECT_CLASSES,
} from './highlightColors'
import { InlineNoteComposer } from './InlineNoteComposer'
import type { InlineNoteSaveStatus } from './InlineNoteComposer'

export interface InlineNotesLayerHandle {
  openNote: (noteId: string) => void
  openHighlight: (highlightId: string) => void
}

interface InlineNotesLayerProps {
  lessonId: string
  contentRef: RefObject<HTMLDivElement>
}

interface DraftSelection {
  anchor: NoteAnchor
  rect: DOMRect
  existingNoteId: string | null
  existingHighlightId: string | null
}

interface EditorState {
  noteId: string | null
  anchor: NoteAnchor
  rect: DOMRect | null
}

const NO_INLINE_NOTES: InlineNote[] = []
const NO_HIGHLIGHTS: TextHighlight[] = []
const TOOLBAR_WIDTH = 300
const TOOLBAR_HEIGHT = 44
const TOOLBAR_MARGIN = 8

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max))
}

function getToolbarStyle(rect: DOMRect): CSSProperties {
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight
  const above = rect.top - TOOLBAR_HEIGHT - TOOLBAR_MARGIN
  const below = rect.bottom + TOOLBAR_MARGIN
  const top =
    above >= TOOLBAR_MARGIN
      ? above
      : Math.min(below, viewportHeight - TOOLBAR_HEIGHT - TOOLBAR_MARGIN)

  return {
    top,
    left: clamp(
      rect.left + rect.width / 2 - TOOLBAR_WIDTH / 2,
      TOOLBAR_MARGIN,
      viewportWidth - TOOLBAR_WIDTH - TOOLBAR_MARGIN,
    ),
  }
}

function getComposerStyle(
  rect: DOMRect | null,
  isDesktop: boolean,
  keyboardInset: number,
): CSSProperties {
  if (!isDesktop) {
    const visibleHeight = Math.max(220, window.innerHeight - keyboardInset)
    return {
      left: 12,
      right: 12,
      bottom: 12 + keyboardInset,
      maxHeight: Math.max(
        220,
        Math.min(visibleHeight - 24, Math.round(window.innerHeight * 0.62)),
      ),
    }
  }

  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight

  if (!rect || rect.bottom < 32 || rect.top > viewportHeight - 32) {
    return {
      left: '50%',
      top: '50%',
      transform: 'translate(-50%, -50%)',
      width: 'min(22rem, calc(100vw - 2rem))',
      maxHeight: '70vh',
    }
  }

  const width = Math.min(360, viewportWidth - 24)
  const left = clamp(
    rect.left + rect.width / 2 - width / 2,
    12,
    viewportWidth - width - 12,
  )
  const spaceAbove = Math.max(0, rect.top - 16)
  const spaceBelow = Math.max(0, viewportHeight - rect.bottom - 16)

  if (spaceAbove < 220 && spaceBelow < 220) {
    return {
      left: '50%',
      top: '50%',
      transform: 'translate(-50%, -50%)',
      width,
      maxHeight: '70vh',
    }
  }

  if (spaceAbove >= 280 || spaceAbove >= spaceBelow) {
    return {
      left,
      width,
      bottom: Math.max(12, viewportHeight - rect.top + 10),
      maxHeight: Math.max(180, Math.min(spaceAbove - 10, 420)),
    }
  }

  return {
    left,
    width,
    top: Math.min(rect.bottom + 10, viewportHeight - 120),
    maxHeight: Math.max(180, Math.min(spaceBelow - 10, 420)),
  }
}

function areHighlightsEqual(a: NoteHighlight[], b: NoteHighlight[]): boolean {
  if (a.length !== b.length) return false

  for (let i = 0; i < a.length; i += 1) {
    const left = a[i]
    const right = b[i]
    if (left.id !== right.id || left.rects.length !== right.rects.length) return false

    for (let j = 0; j < left.rects.length; j += 1) {
      const rectA = left.rects[j]
      const rectB = right.rects[j]
      if (
        Math.abs(rectA.top - rectB.top) > 0.5 ||
        Math.abs(rectA.left - rectB.left) > 0.5 ||
        Math.abs(rectA.width - rectB.width) > 0.5 ||
        Math.abs(rectA.height - rectB.height) > 0.5
      ) {
        return false
      }
    }

    if ((left.marker === null) !== (right.marker === null)) return false
    if (left.marker && right.marker) {
      if (
        Math.abs(left.marker.top - right.marker.top) > 0.5 ||
        Math.abs(left.marker.left - right.marker.left) > 0.5
      ) {
        return false
      }
    }
  }

  return true
}

export const InlineNotesLayer = forwardRef<InlineNotesLayerHandle, InlineNotesLayerProps>(
  function InlineNotesLayer({ lessonId, contentRef }, ref) {
    const notes = useAppStore((state) => state.inlineNotes[lessonId] ?? NO_INLINE_NOTES)
    const highlights = useAppStore((state) => state.highlights[lessonId] ?? NO_HIGHLIGHTS)
    const addInlineNote = useAppStore((state) => state.addInlineNote)
    const updateInlineNote = useAppStore((state) => state.updateInlineNote)
    const deleteInlineNote = useAppStore((state) => state.deleteInlineNote)
    const addHighlight = useAppStore((state) => state.addHighlight)
    const setHighlightColor = useAppStore((state) => state.setHighlightColor)
    const deleteHighlight = useAppStore((state) => state.deleteHighlight)
    const isDesktop = useMediaQuery('(min-width: 768px)')
    const isCoarsePointer = useMediaQuery('(pointer: coarse)')
    // On phones the browser draws its own selection callout right next to the
    // selected text, so an anchored toolbar ends up hidden underneath it.
    // A fixed bottom bar keeps the actions reachable and out of the way.
    const useBottomToolbar = !isDesktop || isCoarsePointer
    const { isSignedIn } = useAuth()
    const requestLogin = useAuthGate((state) => state.requestLogin)

    const [draft, setDraft] = useState<DraftSelection | null>(null)
    const [editor, setEditor] = useState<EditorState | null>(null)
    const [body, setBody] = useState('')
    const [saveStatus, setSaveStatus] = useState<InlineNoteSaveStatus>('idle')
    const [noteHighlights, setNoteHighlights] = useState<NoteHighlight[]>([])
    const [textHighlights, setTextHighlights] = useState<NoteHighlight[]>([])
    const [flashNoteId, setFlashNoteId] = useState<string | null>(null)
    const [flashHighlightId, setFlashHighlightId] = useState<string | null>(null)
    const [keyboardInset, setKeyboardInset] = useState(0)
    const [, setViewportTick] = useState(0)

    const toolbarRef = useRef<HTMLDivElement>(null)
    const composerRef = useRef<HTMLDivElement>(null)
    const editorRef = useRef<EditorState | null>(null)
    const bodyRef = useRef('')
    const savedBodyRef = useRef('')
    const notesRef = useRef(notes)
    const highlightsRef = useRef(highlights)
    const flashTimerRef = useRef(0)
    const highlightFlashTimerRef = useRef(0)
    const returnFocusRef = useRef<HTMLElement | null>(null)
    const draftScrollYRef = useRef(0)

    useEffect(() => {
      notesRef.current = notes
    }, [notes])

    useEffect(() => {
      highlightsRef.current = highlights
    }, [highlights])

    const getCurrentNotes = useCallback(
      () => useAppStore.getState().inlineNotes[lessonId] ?? NO_INLINE_NOTES,
      [lessonId],
    )

    const notesById = useMemo(
      () => new Map(notes.map((note) => [note.id, note])),
      [notes],
    )

    const highlightsById = useMemo(
      () => new Map(highlights.map((highlight) => [highlight.id, highlight])),
      [highlights],
    )

    // Resolve anchors to highlight rectangles whenever notes, highlights or
    // layout change.
    useEffect(() => {
      const container = contentRef.current
      if (!container || (notes.length === 0 && highlights.length === 0)) {
        setNoteHighlights([])
        setTextHighlights([])
        return
      }

      let timer = 0
      let disposed = false

      const measure = () => {
        if (disposed) return
        const node = contentRef.current
        if (!node) return

        const origin = node.parentElement ?? node
        const nextNotes = measureNoteHighlights(node, origin, notesRef.current)
        const nextTextHighlights = measureNoteHighlights(
          node,
          origin,
          highlightsRef.current,
        )
        setNoteHighlights((previous) =>
          areHighlightsEqual(previous, nextNotes) ? previous : nextNotes,
        )
        setTextHighlights((previous) =>
          areHighlightsEqual(previous, nextTextHighlights)
            ? previous
            : nextTextHighlights,
        )
      }

      const schedule = (delay = 90) => {
        window.clearTimeout(timer)
        timer = window.setTimeout(measure, delay)
      }

      const frame = window.requestAnimationFrame(measure)

      const resizeObserver = new ResizeObserver(() => schedule(60))
      resizeObserver.observe(container)

      const mutationObserver = new MutationObserver(() => schedule(140))
      mutationObserver.observe(container, {
        childList: true,
        subtree: true,
        characterData: true,
      })

      const handleResize = () => schedule(60)
      window.addEventListener('resize', handleResize)

      // Typography settings live on <html>; re-measure after they change.
      const settingsObserver = new MutationObserver(() => schedule(60))
      settingsObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-font-size', 'data-font-family', 'data-line-height', 'class'],
      })

      if (document.fonts) {
        document.fonts.ready.then(measure).catch(() => undefined)
      }

      return () => {
        disposed = true
        window.cancelAnimationFrame(frame)
        window.clearTimeout(timer)
        resizeObserver.disconnect()
        mutationObserver.disconnect()
        settingsObserver.disconnect()
        window.removeEventListener('resize', handleResize)
      }
    }, [contentRef, lessonId, notes, highlights])

    // Turn a finished text selection into a floating "add note" affordance.
    useEffect(() => {
      let timer = 0
      let pointerDown = false

      const updateDraft = () => {
        if (editorRef.current) return

        const root = contentRef.current
        const selection = window.getSelection()
        if (!root || !selection || selection.rangeCount === 0 || selection.isCollapsed) {
          return
        }

        const range = selection.getRangeAt(0)
        const anchor = createNoteAnchor(root, range)
        if (!anchor) return

        const rect = getRangeAnchorRect(range)
        if (!rect) return

        const existingNote = notesRef.current.find((note) =>
          isSameAnchor(note.anchor, anchor),
        )
        const existingHighlight = highlightsRef.current.find((highlight) =>
          isSameAnchor(highlight.anchor, anchor),
        )

        setDraft({
          anchor,
          rect,
          existingNoteId: existingNote?.id ?? null,
          existingHighlightId: existingHighlight?.id ?? null,
        })
      }

      const scheduleUpdate = () => {
        window.clearTimeout(timer)
        timer = window.setTimeout(() => {
          if (pointerDown) return
          updateDraft()
        }, 160)
      }

      const handlePointerDown = () => {
        pointerDown = true
      }

      const handlePointerUp = () => {
        pointerDown = false
        scheduleUpdate()
      }

      const handlePointerCancel = () => {
        pointerDown = false
      }

      document.addEventListener('selectionchange', scheduleUpdate)
      document.addEventListener('pointerdown', handlePointerDown, true)
      document.addEventListener('pointerup', handlePointerUp, true)
      document.addEventListener('pointercancel', handlePointerCancel, true)

      return () => {
        document.removeEventListener('selectionchange', scheduleUpdate)
        document.removeEventListener('pointerdown', handlePointerDown, true)
        document.removeEventListener('pointerup', handlePointerUp, true)
        document.removeEventListener('pointercancel', handlePointerCancel, true)
        window.clearTimeout(timer)
      }
    }, [contentRef, lessonId])

    const persistDraftBody = useCallback(
      (keepEditing: boolean) => {
        const current = editorRef.current
        const text = bodyRef.current.trim()
        if (!current || text.length === 0 || text === savedBodyRef.current) return

        if (current.noteId) {
          updateInlineNote(lessonId, current.noteId, text)
        } else {
          const newNoteId = addInlineNote(lessonId, current.anchor, text)
          if (newNoteId && keepEditing) {
            const next = { ...current, noteId: newNoteId }
            editorRef.current = next
            setEditor(next)
          }
        }

        savedBodyRef.current = text
      },
      [addInlineNote, lessonId, updateInlineNote],
    )

    const closeEditor = useCallback(
      (restoreFocus = false) => {
        persistDraftBody(false)
        editorRef.current = null
        setEditor(null)
        bodyRef.current = ''
        setBody('')
        savedBodyRef.current = ''
        setSaveStatus('idle')

        const target = returnFocusRef.current
        returnFocusRef.current = null
        if (restoreFocus && target?.isConnected) {
          window.requestAnimationFrame(() => target.focus({ preventScroll: true }))
        }
      },
      [persistDraftBody],
    )

    // Flush pending text when the layer disappears or the lesson changes.
    useEffect(() => {
      return () => persistDraftBody(false)
    }, [persistDraftBody])

    useEffect(() => {
      setDraft(null)
      editorRef.current = null
      setEditor(null)
      bodyRef.current = ''
      setBody('')
      savedBodyRef.current = ''
      setSaveStatus('idle')
      setNoteHighlights([])
      setTextHighlights([])
    }, [lessonId])

    // Debounced autosave, so closing the popover never loses a note.
    useEffect(() => {
      if (!editor) return

      const text = body.trim()
      if (text.length === 0) {
        setSaveStatus(editor.noteId ? 'empty' : 'idle')
        return
      }
      if (text === savedBodyRef.current) {
        setSaveStatus('saved')
        return
      }

      setSaveStatus('saving')
      const timer = window.setTimeout(() => {
        persistDraftBody(true)
        setSaveStatus('saved')
      }, 450)

      return () => window.clearTimeout(timer)
    }, [body, editor, persistDraftBody])

    // Dismiss the floating toolbar when the page scrolls away from the selection.
    useEffect(() => {
      if (!draft) return

      draftScrollYRef.current = window.scrollY
      // Touch selection handles can nudge the page by a few pixels, which
      // would otherwise dismiss the bottom bar the moment it appears.
      const threshold = useBottomToolbar ? 16 : 0
      const handleScroll = () => {
        if (Math.abs(window.scrollY - draftScrollYRef.current) > threshold) {
          setDraft(null)
        }
      }
      window.addEventListener('scroll', handleScroll, { passive: true })
      return () => window.removeEventListener('scroll', handleScroll)
    }, [draft, useBottomToolbar])

    useEffect(() => {
      function handlePointerDown(event: PointerEvent) {
        const target = event.target as Node | null
        if (!target) return
        if (toolbarRef.current?.contains(target)) return
        if (composerRef.current?.contains(target)) return

        setDraft(null)
        if (editorRef.current) closeEditor()
      }

      function handleKeyDown(event: KeyboardEvent) {
        if (event.key !== 'Escape' || event.defaultPrevented) return
        if (editorRef.current) closeEditor(true)
        else setDraft(null)
      }

      document.addEventListener('pointerdown', handlePointerDown)
      document.addEventListener('keydown', handleKeyDown)
      return () => {
        document.removeEventListener('pointerdown', handlePointerDown)
        document.removeEventListener('keydown', handleKeyDown)
      }
    }, [closeEditor])

    useEffect(() => {
      return () => {
        window.clearTimeout(flashTimerRef.current)
        window.clearTimeout(highlightFlashTimerRef.current)
      }
    }, [])

    // Recompute the anchored composer position on window resize/rotation.
    useEffect(() => {
      if (!editor) return
      const handleResize = () => setViewportTick((tick) => tick + 1)
      window.addEventListener('resize', handleResize)
      return () => window.removeEventListener('resize', handleResize)
    }, [editor])

    // Keep the mobile composer above the on-screen keyboard (iOS keeps the
    // layout viewport at full height, so window.innerHeight alone is not enough).
    useEffect(() => {
      const viewport = window.visualViewport
      if (!viewport) return

      let frame = 0
      const update = () => {
        frame = 0
        const inset = Math.max(0, window.innerHeight - (viewport.height + viewport.offsetTop))
        setKeyboardInset((current) =>
          Math.abs(current - inset) < 1 ? current : Math.round(inset),
        )
      }
      const schedule = () => {
        if (!frame) frame = window.requestAnimationFrame(update)
      }

      schedule()
      viewport.addEventListener('resize', schedule)
      viewport.addEventListener('scroll', schedule)
      return () => {
        viewport.removeEventListener('resize', schedule)
        viewport.removeEventListener('scroll', schedule)
        if (frame) window.cancelAnimationFrame(frame)
      }
    }, [])

    const openEditor = useCallback(
      (next: EditorState, initialBody: string) => {
        const active = document.activeElement
        returnFocusRef.current =
          active instanceof HTMLElement && active !== document.body ? active : null

        // Defensive flush in case another note is switched without closing.
        persistDraftBody(false)

        editorRef.current = next
        setEditor(next)
        bodyRef.current = initialBody
        setBody(initialBody)
        savedBodyRef.current = initialBody.trim()
        setSaveStatus('idle')
        setDraft(null)
        window.getSelection()?.removeAllRanges()
      },
      [persistDraftBody],
    )

    const openNote = useCallback(
      (noteId: string) => {
        const note = getCurrentNotes().find((item) => item.id === noteId)
        const root = contentRef.current
        if (!note || !root) return

        const range = findAnchorRange(root, note.anchor)
        let rect: DOMRect | null = null

        if (range) {
          const anchorRect = getRangeAnchorRect(range)
          if (anchorRect) {
            const rootElement = document.documentElement
            const previousScrollBehavior = rootElement.style.scrollBehavior
            rootElement.style.scrollBehavior = 'auto'
            window.scrollBy(
              0,
              anchorRect.top + anchorRect.height / 2 - window.innerHeight / 2,
            )
            rootElement.style.scrollBehavior = previousScrollBehavior
            rect = getRangeAnchorRect(range)
          }
        }

        openEditor({ noteId: note.id, anchor: note.anchor, rect }, note.body)

        window.clearTimeout(flashTimerRef.current)
        setFlashNoteId(note.id)
        flashTimerRef.current = window.setTimeout(() => setFlashNoteId(null), 1800)
      },
      [contentRef, getCurrentNotes, openEditor],
    )

    const scrollAnchorIntoView = useCallback(
      (anchor: NoteAnchor) => {
        const root = contentRef.current
        if (!root) return

        const range = findAnchorRange(root, anchor)
        if (!range) return

        const anchorRect = getRangeAnchorRect(range)
        if (!anchorRect) return

        const rootElement = document.documentElement
        const previousScrollBehavior = rootElement.style.scrollBehavior
        rootElement.style.scrollBehavior = 'auto'
        window.scrollBy(
          0,
          anchorRect.top + anchorRect.height / 2 - window.innerHeight / 2,
        )
        rootElement.style.scrollBehavior = previousScrollBehavior
      },
      [contentRef],
    )

    const openHighlight = useCallback(
      (highlightId: string) => {
        const highlight = highlightsRef.current.find((item) => item.id === highlightId)
        if (!highlight) return

        scrollAnchorIntoView(highlight.anchor)

        window.clearTimeout(highlightFlashTimerRef.current)
        setFlashHighlightId(highlight.id)
        highlightFlashTimerRef.current = window.setTimeout(
          () => setFlashHighlightId(null),
          1800,
        )
      },
      [scrollAnchorIntoView],
    )

    useImperativeHandle(ref, () => ({ openNote, openHighlight }), [openNote, openHighlight])

    function startEditing() {
      if (!draft) return
      if (!isSignedIn) {
        requestLogin('برای نوشتن یادداشت روی متن انتخاب‌شده، با حساب گوگل وارد شوید.')
        setDraft(null)
        window.getSelection()?.removeAllRanges()
        return
      }

      const existing = draft.existingNoteId
        ? getCurrentNotes().find((note) => note.id === draft.existingNoteId)
        : undefined

      openEditor(
        { noteId: existing?.id ?? null, anchor: draft.anchor, rect: draft.rect },
        existing?.body ?? '',
      )
    }

    function applyHighlight(color: HighlightColor) {
      if (!draft) return
      if (!isSignedIn) {
        requestLogin('برای هایلایت کردن متن، با حساب گوگل وارد شوید.')
        setDraft(null)
        window.getSelection()?.removeAllRanges()
        return
      }

      if (draft.existingHighlightId) {
        setHighlightColor(lessonId, draft.existingHighlightId, color)
        window.clearTimeout(highlightFlashTimerRef.current)
        setFlashHighlightId(draft.existingHighlightId)
        highlightFlashTimerRef.current = window.setTimeout(
          () => setFlashHighlightId(null),
          1200,
        )
      } else {
        const id = addHighlight(lessonId, draft.anchor, color)
        if (id) {
          window.clearTimeout(highlightFlashTimerRef.current)
          setFlashHighlightId(id)
          highlightFlashTimerRef.current = window.setTimeout(
            () => setFlashHighlightId(null),
            1200,
          )
        }
      }

      setDraft(null)
      window.getSelection()?.removeAllRanges()
    }

    function removeDraftHighlight() {
      if (!draft?.existingHighlightId) return
      deleteHighlight(lessonId, draft.existingHighlightId)
      setDraft(null)
      window.getSelection()?.removeAllRanges()
    }

    function handleBodyChange(value: string) {
      bodyRef.current = value
      setBody(value)
    }

    function handleSave() {
      closeEditor(true)
    }

    function handleDelete() {
      const current = editorRef.current
      if (!current?.noteId) return
      if (!window.confirm('این یادداشت حذف شود؟')) return

      deleteInlineNote(lessonId, current.noteId)
      savedBodyRef.current = bodyRef.current.trim()
      closeEditor(true)
    }

    const editingId = editor?.noteId ?? null
    const draftHighlightColor = draft?.existingHighlightId
      ? highlightsById.get(draft.existingHighlightId)?.color
      : undefined

    return (
      <>
        <div
          className="pointer-events-none absolute inset-0 z-[9] mix-blend-multiply dark:mix-blend-screen"
          aria-hidden="true"
        >
          {textHighlights.map((highlight) => {
            const color = highlightsById.get(highlight.id)?.color ?? 'yellow'
            const isActive = highlight.id === flashHighlightId
            return (
              <span key={highlight.id}>
                {highlight.rects.map((rect, index) => (
                  <span
                    key={`${highlight.id}-${index}`}
                    className={cn(
                      'absolute rounded-[4px] transition-colors',
                      isActive
                        ? HIGHLIGHT_RECT_ACTIVE_CLASSES[color]
                        : HIGHLIGHT_RECT_CLASSES[color],
                    )}
                    style={{
                      top: rect.top - 1,
                      left: rect.left,
                      width: rect.width,
                      height: rect.height + 2,
                    }}
                  />
                ))}
              </span>
            )
          })}
        </div>

        <div
          className="pointer-events-none absolute inset-0 z-10 mix-blend-multiply dark:mix-blend-screen"
          aria-hidden="true"
        >
          {noteHighlights.map((highlight) => {
            const isActive = highlight.id === flashNoteId || highlight.id === editingId
            return (
              <span key={highlight.id}>
                {highlight.rects.map((rect, index) => (
                  <span
                    key={`${highlight.id}-${index}`}
                    className={cn(
                      'absolute rounded-[4px] transition-colors',
                      isActive
                        ? 'bg-amber-300 dark:bg-amber-800'
                        : 'bg-amber-200 dark:bg-amber-900',
                    )}
                    style={{
                      top: rect.top - 1,
                      left: rect.left,
                      width: rect.width,
                      height: rect.height + 2,
                    }}
                  />
                ))}
              </span>
            )
          })}
        </div>

        <div className="pointer-events-none absolute inset-0 z-20">
          {noteHighlights.map((highlight) => {
            if (!highlight.marker) return null
            const note = notesById.get(highlight.id)
            if (!note) return null

            return (
              <button
                key={highlight.id}
                type="button"
                onClick={() => openNote(highlight.id)}
                style={{ top: highlight.marker.top, left: highlight.marker.left }}
                className="group pointer-events-auto absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-1"
                aria-label={`ویرایش یادداشت: ${previewQuote(note.body, 60)}`}
                title={`یادداشت: ${previewQuote(note.body, 80)}`}
              >
                <span className="flex h-4 w-4 items-center justify-center rounded-full border border-amber-300 bg-amber-100 text-amber-700 shadow-sm transition-colors group-hover:bg-amber-200 group-hover:text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300 dark:group-hover:bg-amber-900">
                  <PencilLine className="h-2.5 w-2.5" aria-hidden="true" />
                </span>
              </button>
            )
          })}
        </div>

        {draft &&
          createPortal(
            <div
              ref={toolbarRef}
              role="toolbar"
              aria-label="هایلایت و یادداشت روی متن انتخاب‌شده"
              style={useBottomToolbar ? undefined : getToolbarStyle(draft.rect)}
              className={cn(
                'fixed z-[70] flex items-center rounded-2xl border border-slate-200/90 bg-white/95 shadow-soft backdrop-blur dark:border-slate-700 dark:bg-slate-900/95',
                useBottomToolbar
                  ? 'inset-x-3 bottom-[calc(env(safe-area-inset-bottom,0px)+0.75rem)] justify-center gap-1.5 p-1.5'
                  : 'gap-1 p-1',
              )}
            >
              <button
                type="button"
                onClick={startEditing}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-xl bg-amber-100 font-bold text-amber-800 transition-colors hover:bg-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:bg-amber-950 dark:text-amber-200 dark:hover:bg-amber-900',
                  useBottomToolbar ? 'h-9 px-2.5 text-xs' : 'h-8 px-2.5 text-xs',
                )}
              >
                <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                {draft.existingNoteId ? 'ویرایش یادداشت' : 'یادداشت'}
              </button>

              <span
                className={cn(
                  'mx-0.5 w-px bg-slate-200 dark:bg-slate-700',
                  useBottomToolbar ? 'h-7' : 'h-6',
                )}
                aria-hidden="true"
              />

              <div
                className={cn(
                  'flex items-center',
                  useBottomToolbar ? 'gap-1.5' : 'gap-1',
                )}
                role="group"
                aria-label="رنگ هایلایت"
              >
                {HIGHLIGHT_COLOR_OPTIONS.map((option) => {
                  const isActive = draftHighlightColor === option.id
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => applyHighlight(option.id)}
                      aria-label={`هایلایت ${option.label}`}
                      aria-pressed={isActive}
                      title={`هایلایت ${option.label}`}
                      className={cn(
                        'flex items-center justify-center rounded-full border border-black/10 text-slate-700 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:border-white/15',
                        useBottomToolbar ? 'h-8 w-8' : 'h-7 w-7',
                        option.swatch,
                        isActive && 'ring-2 ring-slate-500 dark:ring-slate-300',
                      )}
                    >
                      {isActive && (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  )
                })}
              </div>

              {draft.existingHighlightId && (
                <button
                  type="button"
                  onClick={removeDraftHighlight}
                  aria-label="حذف هایلایت"
                  title="حذف هایلایت"
                  className={cn(
                    'ms-0.5 flex items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400',
                    useBottomToolbar ? 'h-8 w-8' : 'h-7 w-7',
                  )}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>,
            document.body,
          )}

        {editor &&
          createPortal(
            <div
              ref={composerRef}
              role="dialog"
              aria-modal="false"
              aria-label={editor.noteId ? 'ویرایش یادداشت روی متن' : 'یادداشت جدید روی متن'}
              style={getComposerStyle(editor.rect, isDesktop, keyboardInset)}
              className="fixed z-[70] overflow-y-auto rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            >
              <InlineNoteComposer
                quote={editor.anchor.quote}
                value={body}
                status={saveStatus}
                isExisting={editor.noteId !== null}
                onChange={handleBodyChange}
                onSave={handleSave}
                onClose={() => closeEditor(true)}
                onDelete={handleDelete}
              />
            </div>,
            document.body,
          )}
      </>
    )
  },
)
