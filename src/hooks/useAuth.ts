import { useCallback } from 'react'
import { neon } from '../lib/neon'

export interface AuthUser {
  id: string
  email?: string
  name?: string
  image?: string | null
}

const signedOutSession = {
  data: null,
  isPending: false,
  error: null,
} as const

export function useAuth() {
  // `neon` is a module-level constant, so this branch never changes for the
  // lifetime of the app and the hook order stays stable.
  const session = neon ? neon.auth.useSession() : signedOutSession
  const user = (session.data?.user ?? null) as AuthUser | null

  const signInWithGoogle = useCallback(async () => {
    if (!neon) return
    await neon.auth.signIn.social({
      provider: 'google',
      callbackURL: window.location.href,
    })
  }, [])

  const signOut = useCallback(async () => {
    if (!neon) return
    await neon.auth.signOut()
  }, [])

  return {
    user,
    isSignedIn: Boolean(user),
    isPending: session.isPending,
    configured: Boolean(neon),
    signInWithGoogle,
    signOut,
  }
}
