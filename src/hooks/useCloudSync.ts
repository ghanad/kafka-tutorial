import { useEffect, useRef } from 'react'
import { emptyUserData, loadRemoteData, pushDiff } from '../lib/cloudSync'
import { useAppStore, type AppStore, type InlineNote, type TextHighlight, type UserData } from '../store/useAppStore'
import { useAuth } from './useAuth'

function selectUserData(state: AppStore): UserData {
  return {
    completedLessons: state.completedLessons,
    bookmarks: state.bookmarks,
    notes: state.notes,
    inlineNotes: state.inlineNotes,
    highlights: state.highlights,
  }
}

function mergeById<T extends { id: string }>(
  local: Record<string, T[]>,
  remote: Record<string, T[]>,
): Record<string, T[]> {
  const merged: Record<string, T[]> = {}
  for (const [lessonId, list] of Object.entries(local)) {
    merged[lessonId] = [...list]
  }
  for (const [lessonId, list] of Object.entries(remote)) {
    const byId = new Map((merged[lessonId] ?? []).map((item) => [item.id, item]))
    for (const item of list) byId.set(item.id, item)
    merged[lessonId] = [...byId.values()]
  }
  return merged
}

function mergeUserData(local: UserData, remote: UserData): UserData {
  return {
    completedLessons: Array.from(
      new Set([...local.completedLessons, ...remote.completedLessons]),
    ),
    bookmarks: Array.from(new Set([...local.bookmarks, ...remote.bookmarks])),
    notes: { ...local.notes, ...remote.notes },
    inlineNotes: mergeById<InlineNote>(local.inlineNotes, remote.inlineNotes),
    highlights: mergeById<TextHighlight>(local.highlights, remote.highlights),
  }
}

/**
 * Loads the signed-in user's private data from Neon and mirrors every local
 * change back to the database. Signed-out visitors keep a clean store.
 */
export function useCloudSync() {
  const { user, isPending } = useAuth()
  const userId = user?.id ?? null
  const hydratedForRef = useRef<string | null>(null)
  const syncedRef = useRef<UserData | null>(null)
  const timerRef = useRef<number | undefined>(undefined)
  const inFlightRef = useRef(false)

  useEffect(() => {
    if (isPending) return

    if (!userId) {
      if (hydratedForRef.current !== null) {
        useAppStore.getState().clearUserData()
        hydratedForRef.current = null
        syncedRef.current = null
      }
      return
    }

    let cancelled = false
    hydratedForRef.current = null

    void (async () => {
      try {
        const remote = await loadRemoteData(userId)
        if (cancelled) return

        const local = selectUserData(useAppStore.getState())
        const merged = mergeUserData(local, remote)

        useAppStore.getState().replaceUserData(merged)
        await pushDiff(emptyUserData(), merged, userId)
        if (cancelled) return

        syncedRef.current = merged
        hydratedForRef.current = userId

        // Pick up anything the reader changed while the initial sync ran.
        const current = selectUserData(useAppStore.getState())
        await pushDiff(merged, current, userId)
        if (!cancelled) syncedRef.current = current
      } catch (error) {
        console.error('Cloud sync: failed to load user data', error)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [userId, isPending])

  useEffect(() => {
    if (!userId) return

    let disposed = false

    const run = async () => {
      if (disposed || hydratedForRef.current !== userId) return
      if (inFlightRef.current) {
        schedule()
        return
      }

      const current = selectUserData(useAppStore.getState())
      const previous = syncedRef.current ?? emptyUserData()
      inFlightRef.current = true
      try {
        await pushDiff(previous, current, userId)
        syncedRef.current = current
      } catch (error) {
        console.error('Cloud sync: failed to save user data', error)
      } finally {
        inFlightRef.current = false
      }
    }

    const schedule = () => {
      window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => void run(), 700)
    }

    const unsubscribe = useAppStore.subscribe(schedule)
    return () => {
      disposed = true
      unsubscribe()
      window.clearTimeout(timerRef.current)
    }
  }, [userId])
}
