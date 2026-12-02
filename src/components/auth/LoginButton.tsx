import { useEffect, useRef, useState } from 'react'
import { LogOut } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { cn } from '../../utils/cn'
import { buttonClasses } from '../ui/buttonStyles'
import { GoogleIcon } from './GoogleIcon'

export function LoginButton() {
  const { user, isSignedIn, isPending, configured, signInWithGoogle, signOut } =
    useAuth()
  const [busy, setBusy] = useState(false)
  const detailsRef = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    if (!isSignedIn) return
    function handlePointerDown(event: PointerEvent) {
      const details = detailsRef.current
      if (details?.open && !details.contains(event.target as Node)) {
        details.open = false
      }
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [isSignedIn])

  if (!configured) return null

  async function handleSignIn() {
    setBusy(true)
    try {
      await signInWithGoogle()
    } catch (error) {
      console.error('Sign in failed', error)
      setBusy(false)
    }
  }

  if (isPending) {
    return (
      <span
        className="h-9 w-9 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800"
        aria-hidden="true"
      />
    )
  }

  if (!isSignedIn) {
    return (
      <button
        type="button"
        onClick={handleSignIn}
        disabled={busy}
        title="ورود با حساب گوگل"
        className={cn(
          buttonClasses({ variant: 'outline', size: 'sm' }),
          'gap-2 border-slate-200 dark:border-slate-800',
        )}
      >
        <GoogleIcon className="h-4 w-4" />
        <span className="hidden sm:inline">{busy ? 'در حال انتقال…' : 'ورود'}</span>
      </button>
    )
  }

  const name = user?.name || user?.email || 'کاربر'
  const initial = name.trim().charAt(0).toUpperCase()

  return (
    <details ref={detailsRef} className="relative">
      <summary
        className="flex h-9 w-9 cursor-pointer list-none items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 [&::-webkit-details-marker]:hidden"
        aria-label="حساب کاربری"
        title={name}
      >
        {user?.image ? (
          <img src={user.image} alt="" className="h-full w-full object-cover" />
        ) : (
          <span>{initial}</span>
        )}
      </summary>
      <div className="absolute end-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-card border border-slate-200 bg-white shadow-popover dark:border-slate-700 dark:bg-slate-900">
        <div className="border-b border-slate-100 px-3 py-2.5 dark:border-slate-800">
          <p className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">
            {user?.name || 'کاربر'}
          </p>
          {user?.email && (
            <p dir="ltr" className="truncate text-xs text-slate-500 dark:text-slate-400">
              {user.email}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            if (detailsRef.current) detailsRef.current.open = false
            void signOut()
          }}
          className="flex w-full items-center gap-2 px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-300 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          خروج از حساب
        </button>
      </div>
    </details>
  )
}
