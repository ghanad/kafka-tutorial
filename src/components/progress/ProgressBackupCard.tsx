import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import {
  Download,
  FileJson,
  GraduationCap,
  RotateCcw,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react'
import { Button } from '../ui/Button'
import { Callout } from '../ui/Callout'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { useAppStore } from '../../store/useAppStore'
import {
  backupFileName,
  buildExportJson,
  downloadTextFile,
  extractImportedState,
} from '../../utils/dataTransfer'

interface StatusMessage {
  type: 'success' | 'error'
  text: string
}

const dateFormatter = new Intl.DateTimeFormat('fa-IR', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})

const reportTimestamp = new Date()

export function ProgressBackupCard() {
  const importData = useAppStore((state) => state.importData)
  const resetAllData = useAppStore((state) => state.resetAllData)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<StatusMessage | null>(null)
  const [confirmWipe, setConfirmWipe] = useState(false)

  function showMessage(type: StatusMessage['type'], text: string) {
    setMessage({ type, text })
  }

  function handleExport() {
    try {
      downloadTextFile(backupFileName(), buildExportJson())
      showMessage('success', 'فایل پشتیبان ساخته و دانلود شد.')
    } catch {
      showMessage('error', 'ساخت فایل پشتیبان ناموفق بود. دوباره تلاش کنید.')
    }
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    try {
      const text = await file.text()
      const importedState = extractImportedState(text)
      importData(importedState)
      setConfirmWipe(false)
      showMessage('success', 'داده‌های پیشرفت با موفقیت وارد شد.')
    } catch (error) {
      showMessage(
        'error',
        error instanceof Error ? error.message : 'خواندن فایل ناموفق بود.',
      )
    }
  }

  function handleWipe() {
    resetAllData()
    setConfirmWipe(false)
    showMessage('success', 'همه داده‌های ذخیره‌شده پاک شد.')
  }

  return (
    <section aria-labelledby="backup-title">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800">
          <div>
            <CardTitle id="backup-title">پشتیبان‌گیری و بازیابی</CardTitle>
            <p className="mt-1 text-xs leading-6 text-slate-500 dark:text-slate-400">
              داده‌ها را به‌صورت یک فایل <span dir="ltr">JSON</span> دانلود کنید یا
              فایل قبلی را وارد کنید.
            </p>
          </div>
          <FileJson className="h-5 w-5 text-slate-400" aria-hidden="true" />
        </CardHeader>

        <CardContent className="p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              onClick={handleExport}
              startIcon={<Download className="h-4 w-4" aria-hidden="true" />}
            >
              گرفتن پشتیبان JSON
            </Button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={handleImport}
              aria-label="انتخاب فایل پشتیبان برای وارد کردن"
            />
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              startIcon={<Upload className="h-4 w-4" aria-hidden="true" />}
            >
              وارد کردن فایل پشتیبان
            </Button>

            {!confirmWipe ? (
              <Button
                variant="danger"
                onClick={() => setConfirmWipe(true)}
                startIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
              >
                پاک کردن همه داده‌ها
              </Button>
            ) : (
              <span className="flex flex-wrap items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/80 p-2 dark:border-rose-900/70 dark:bg-rose-950/40">
                <ShieldAlert
                  className="h-4 w-4 text-rose-600 dark:text-rose-400"
                  aria-hidden="true"
                />
                <span className="text-xs font-medium text-rose-800 dark:text-rose-200">
                  مطمئنید؟ این کار قابل بازگشت نیست.
                </span>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={handleWipe}
                  startIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  بله، پاک کن
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmWipe(false)}
                  startIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  انصراف
                </Button>
              </span>
            )}
          </div>

          {message && (
            <div className="mt-4">
              <Callout variant={message.type === 'success' ? 'tip' : 'danger'}>
                {message.text}
              </Callout>
            </div>
          )}

          <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-500">
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            آخرین به‌روزرسانی این گزارش: {dateFormatter.format(reportTimestamp)}
          </p>
        </CardContent>
      </Card>
    </section>
  )
}
