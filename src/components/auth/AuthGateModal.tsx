import { useEffect, useState } from 'react'
import { Lock, X } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useAuthGate } from '../../store/useAuthGate'
import { buttonClasses } from '../ui/buttonStyles'
import { GoogleIcon } from './GoogleIcon'

export function AuthGateModal() {
  const { open, reason, close } = useAuthGate()
  const { signInWithGoogle, configured } = useAuth()
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, close])

  if (!open || !configured) return null

  async function handleSignIn() {
    setBusy(true)
    try {
      await signInWithGoogle()
    } catch (error) {
      console.error('Sign in failed', error)
      setBusy(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-gate-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className="relative w-full max-w-sm rounded-card border border-slate-200 bg-white p-6 text-center shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <button
          type="button"
          onClick={close}
          aria-label="بستن"
          className="absolute end-3 top-3 rounded-control p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary-600 dark:bg-primary-950/60 dark:text-primary-300">
          <Lock className="h-6 w-6" aria-hidden="true" />
        </span>

        <h2
          id="auth-gate-title"
          className="mt-4 text-lg font-extrabold text-slate-900 dark:text-white"
        >
          برای نوشتن یادداشت وارد شوید
        </h2>
        <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-400">
          {reason ||
            'یادداشت‌ها و هایلایت‌های شما خصوصی هستند و فقط با حساب خودتان ذخیره می‌شوند.'}
        </p>

        <button
          type="button"
          onClick={handleSignIn}
          disabled={busy}
          className={`${buttonClasses({ variant: 'primary', size: 'md' })} mt-5 w-full gap-2`}
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white">
            <GoogleIcon className="h-4 w-4" />
          </span>
          {busy ? 'در حال انتقال به گوگل…' : 'ورود با گوگل'}
        </button>

        <p className="mt-3 text-xs text-slate-500 dark:text-slate-500">
          برای مطالعه درس‌ها نیازی به ورود نیست.
        </p>
      </div>
    </div>
  )
}
