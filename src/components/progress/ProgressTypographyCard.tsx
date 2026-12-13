import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { FontSettingsPanel } from '../ui/FontSettingsPanel'
import { TypographyMark } from '../ui/TypographyMark'

export function ProgressTypographyCard() {
  return (
    <section aria-labelledby="typography-settings-title">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800">
          <div>
            <CardTitle id="typography-settings-title">شخصی‌سازی قلم و خوانایی</CardTitle>
            <p className="mt-1 text-xs leading-6 text-slate-500 dark:text-slate-400">
              اندازه قلم، نوع فونت و فاصله خطوط متن درس‌ها را مطابق سلیقه خود تنظیم کنید.
            </p>
          </div>
          <TypographyMark className="h-5 w-5 text-slate-400" />
        </CardHeader>
        <CardContent className="p-5">
          <FontSettingsPanel />
        </CardContent>
      </Card>
    </section>
  )
}
