import { neon, type NeonClient } from './neon'
import type {
  HighlightColor,
  InlineNote,
  NoteAnchor,
  TextHighlight,
  UserData,
} from '../store/useAppStore'

type Row = Record<string, unknown>

function requireClient(): NeonClient {
  if (!neon) {
    throw new Error('Neon client is not configured')
  }
  return neon
}

export function emptyUserData(): UserData {
  return {
    completedLessons: [],
    bookmarks: [],
    notes: {},
    inlineNotes: {},
    highlights: {},
  }
}

function toMillis(value: unknown, fallback: number): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const parsed = Date.parse(value)
    if (!Number.isNaN(parsed)) return parsed
  }
  return fallback
}

function asAnchor(value: unknown): NoteAnchor | null {
  if (!value || typeof value !== 'object') return null
  const anchor = value as Partial<NoteAnchor>
  if (typeof anchor.quote !== 'string' || anchor.quote.trim().length === 0) return null
  return {
    quote: anchor.quote,
    prefix: typeof anchor.prefix === 'string' ? anchor.prefix : '',
    suffix: typeof anchor.suffix === 'string' ? anchor.suffix : '',
    startOffset:
      typeof anchor.startOffset === 'number' ? anchor.startOffset : undefined,
  }
}

function asColor(value: unknown): HighlightColor {
  if (value === 'green' || value === 'blue' || value === 'pink') return value
  return 'yellow'
}

export async function loadRemoteData(userId: string): Promise<UserData> {
  const client = requireClient()

  const [progressRes, bookmarksRes, notesRes, inlineRes, highlightsRes] =
    await Promise.all([
      client.from('lesson_progress').select('lesson_id,completed').eq('user_id', userId),
      client.from('bookmarks').select('lesson_id').eq('user_id', userId),
      client.from('lesson_notes').select('lesson_id,body').eq('user_id', userId),
      client
        .from('inline_notes')
        .select('id,lesson_id,body,anchor,created_at,updated_at')
        .eq('user_id', userId),
      client
        .from('highlights')
        .select('id,lesson_id,anchor,color,created_at')
        .eq('user_id', userId),
    ])

  const firstError =
    progressRes.error ||
    bookmarksRes.error ||
    notesRes.error ||
    inlineRes.error ||
    highlightsRes.error
  if (firstError) throw firstError

  const completedLessons = ((progressRes.data ?? []) as Row[])
    .filter((row) => row.completed !== false)
    .map((row) => String(row.lesson_id))

  const bookmarks = ((bookmarksRes.data ?? []) as Row[]).map((row) =>
    String(row.lesson_id),
  )

  const notes: Record<string, string> = {}
  for (const row of (notesRes.data ?? []) as Row[]) {
    if (typeof row.body === 'string' && row.body.trim().length > 0) {
      notes[String(row.lesson_id)] = row.body
    }
  }

  const inlineNotes: Record<string, InlineNote[]> = {}
  for (const row of (inlineRes.data ?? []) as Row[]) {
    const anchor = asAnchor(row.anchor)
    if (!anchor) continue
    const lessonId = String(row.lesson_id)
    const createdAt = toMillis(row.created_at, Date.now())
    const note: InlineNote = {
      id: String(row.id),
      body: typeof row.body === 'string' ? row.body : '',
      anchor,
      createdAt,
      updatedAt: toMillis(row.updated_at, createdAt),
    }
    ;(inlineNotes[lessonId] ??= []).push(note)
  }

  const highlights: Record<string, TextHighlight[]> = {}
  for (const row of (highlightsRes.data ?? []) as Row[]) {
    const anchor = asAnchor(row.anchor)
    if (!anchor) continue
    const lessonId = String(row.lesson_id)
    ;(highlights[lessonId] ??= []).push({
      id: String(row.id),
      anchor,
      color: asColor(row.color),
      createdAt: toMillis(row.created_at, Date.now()),
    })
  }

  return { completedLessons, bookmarks, notes, inlineNotes, highlights }
}

interface FlatInlineNote {
  lessonId: string
  note: InlineNote
}

interface FlatHighlight {
  lessonId: string
  highlight: TextHighlight
}

function flattenInlineNotes(data: Record<string, InlineNote[]>): Map<string, FlatInlineNote> {
  const map = new Map<string, FlatInlineNote>()
  for (const [lessonId, list] of Object.entries(data)) {
    for (const note of list) map.set(note.id, { lessonId, note })
  }
  return map
}

function flattenHighlights(
  data: Record<string, TextHighlight[]>,
): Map<string, FlatHighlight> {
  const map = new Map<string, FlatHighlight>()
  for (const [lessonId, list] of Object.entries(data)) {
    for (const highlight of list) map.set(highlight.id, { lessonId, highlight })
  }
  return map
}

function anchorChanged(a: NoteAnchor, b: NoteAnchor): boolean {
  return (
    a.quote !== b.quote ||
    a.prefix !== b.prefix ||
    a.suffix !== b.suffix ||
    a.startOffset !== b.startOffset
  )
}

/**
 * Persists the difference between two snapshots to the Data API. Only changed
 * rows are written, so ordinary UI updates never hit the network.
 */
export async function pushDiff(
  prev: UserData,
  cur: UserData,
  userId: string,
): Promise<void> {
  const client = requireClient()
  const now = new Date().toISOString()
  const tasks: PromiseLike<unknown>[] = []

  const prevProgress = new Set(prev.completedLessons)
  const curProgress = new Set(cur.completedLessons)
  const progressAdded = cur.completedLessons.filter((id) => !prevProgress.has(id))
  const progressRemoved = prev.completedLessons.filter((id) => !curProgress.has(id))
  if (progressAdded.length > 0) {
    tasks.push(
      client.from('lesson_progress').upsert(
        progressAdded.map((lessonId) => ({
          user_id: userId,
          lesson_id: lessonId,
          completed: true,
          updated_at: now,
        })),
        { onConflict: 'user_id,lesson_id' },
      ),
    )
  }
  if (progressRemoved.length > 0) {
    tasks.push(
      client
        .from('lesson_progress')
        .delete()
        .eq('user_id', userId)
        .in('lesson_id', progressRemoved),
    )
  }

  const prevBookmarks = new Set(prev.bookmarks)
  const curBookmarks = new Set(cur.bookmarks)
  const bookmarksAdded = cur.bookmarks.filter((id) => !prevBookmarks.has(id))
  const bookmarksRemoved = prev.bookmarks.filter((id) => !curBookmarks.has(id))
  if (bookmarksAdded.length > 0) {
    tasks.push(
      client.from('bookmarks').upsert(
        bookmarksAdded.map((lessonId) => ({
          user_id: userId,
          lesson_id: lessonId,
        })),
        { onConflict: 'user_id,lesson_id' },
      ),
    )
  }
  if (bookmarksRemoved.length > 0) {
    tasks.push(
      client
        .from('bookmarks')
        .delete()
        .eq('user_id', userId)
        .in('lesson_id', bookmarksRemoved),
    )
  }

  const noteUpserts: Row[] = []
  const noteDeletes: string[] = []
  const noteKeys = new Set([...Object.keys(prev.notes), ...Object.keys(cur.notes)])
  for (const lessonId of noteKeys) {
    const before = prev.notes[lessonId]
    const after = cur.notes[lessonId]
    if (after && after !== before) {
      noteUpserts.push({
        user_id: userId,
        lesson_id: lessonId,
        body: after,
        updated_at: now,
      })
    } else if (!after && before) {
      noteDeletes.push(lessonId)
    }
  }
  if (noteUpserts.length > 0) {
    tasks.push(
      client
        .from('lesson_notes')
        .upsert(noteUpserts, { onConflict: 'user_id,lesson_id' }),
    )
  }
  if (noteDeletes.length > 0) {
    tasks.push(
      client
        .from('lesson_notes')
        .delete()
        .eq('user_id', userId)
        .in('lesson_id', noteDeletes),
    )
  }

  const prevInline = flattenInlineNotes(prev.inlineNotes)
  const curInline = flattenInlineNotes(cur.inlineNotes)
  const inlineUpserts: Row[] = []
  for (const [id, entry] of curInline) {
    const before = prevInline.get(id)
    if (
      !before ||
      before.note.body !== entry.note.body ||
      anchorChanged(before.note.anchor, entry.note.anchor)
    ) {
      inlineUpserts.push({
        id,
        user_id: userId,
        lesson_id: entry.lessonId,
        body: entry.note.body,
        anchor: entry.note.anchor,
        created_at: new Date(entry.note.createdAt).toISOString(),
        updated_at: new Date(entry.note.updatedAt).toISOString(),
      })
    }
  }
  if (inlineUpserts.length > 0) {
    tasks.push(client.from('inline_notes').upsert(inlineUpserts, { onConflict: 'id' }))
  }
  const inlineDeletes = [...prevInline.keys()].filter((id) => !curInline.has(id))
  if (inlineDeletes.length > 0) {
    tasks.push(client.from('inline_notes').delete().eq('user_id', userId).in('id', inlineDeletes))
  }

  const prevHighlights = flattenHighlights(prev.highlights)
  const curHighlights = flattenHighlights(cur.highlights)
  const highlightUpserts: Row[] = []
  for (const [id, entry] of curHighlights) {
    const before = prevHighlights.get(id)
    if (!before || before.highlight.color !== entry.highlight.color) {
      highlightUpserts.push({
        id,
        user_id: userId,
        lesson_id: entry.lessonId,
        anchor: entry.highlight.anchor,
        color: entry.highlight.color,
        created_at: new Date(entry.highlight.createdAt).toISOString(),
      })
    }
  }
  if (highlightUpserts.length > 0) {
    tasks.push(
      client.from('highlights').upsert(highlightUpserts, { onConflict: 'id' }),
    )
  }
  const highlightDeletes = [...prevHighlights.keys()].filter(
    (id) => !curHighlights.has(id),
  )
  if (highlightDeletes.length > 0) {
    tasks.push(
      client.from('highlights').delete().eq('user_id', userId).in('id', highlightDeletes),
    )
  }

  const results = (await Promise.all(tasks)) as Array<{ error: unknown }>
  const failed = results.find((result) => result?.error)
  if (failed) throw failed.error
}
