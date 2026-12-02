import { Lock } from 'lucide-react'
import { useAuthGate } from '../../store/useAuthGate'
import { buttonClasses } from '../ui/buttonStyles'
import { GoogleIcon } from './GoogleIcon'

interface LoginPromptProps {
  message?: string
  className?: string
}

export function LoginPrompt({ message, className }: LoginPromptProps) {
  const requestLogin = useAuthGate((state) => state.requestLogin)
  const text =
    message ??
    'برای نوشتن یادداشت خصوصی، با حساب گوگل خود وارد شوید. یادداشت‌ها فقط برای شما قابل مشاهده است.'

  return (
    <div
      className={`rounded-control border border-dashed border-slate-300 bg-slate-50/60 p-4 text-center dark:border-slate-700 dark:bg-slate-900/40 ${className ?? ''}`}
    >
      <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm dark:bg-slate-800 dark:text-slate-300">
        <Lock className="h-4 w-4" aria-hidden="true" />
      </span>
      <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-400">{text}</p>
      <button
        type="button"
        onClick={() => requestLogin(text)}
        className={`${buttonClasses({ variant: 'outline', size: 'sm' })} mt-3 gap-2 border-slate-200 dark:border-slate-700`}
      >
        <GoogleIcon className="h-4 w-4" />
        ورود با گوگل
      </button>
    </div>
  )
}
