import { Check, RotateCcw } from 'lucide-react'
import { useTypography } from '../../hooks/useTypography'
import type { FontFamily, FontSize, LineHeight } from '../../store/useAppStore'
import { cn } from '../../utils/cn'
import { toPersianDigits } from '../../utils/persianDigits'
import { Button } from './Button'
import { Ltr } from './Ltr'

interface FontOption {
  id: FontFamily
  title: string
  subtitle: string
  fontClass: string
}

const fontFamilies: FontOption[] = [
  {
    id: 'vazirmatn',
    title: 'وزیرمتن',
    subtitle: 'قلم استاندارد و مدرن وب فارسی',
    fontClass: 'font-family-vazirmatn',
  },
  {
    id: 'vazirmatn-ui',
    title: 'وزیرمتن رابط کاربری',
    subtitle: 'بهینه‌شده برای نمایشگرها',
    fontClass: 'font-family-vazirmatn-ui',
  },
  {
    id: 'system',
    title: 'سیستمی (تاهوما)',
    subtitle: 'قلم پیش‌فرض سیستم‌عامل',
    fontClass: 'font-family-system',
  },
  {
    id: 'serif',
    title: 'کتابی و سنتی',
    subtitle: 'قلم نسخ برای خواندن طولانی',
    fontClass: 'font-family-serif',
  },
]

interface SizeOption {
  id: FontSize
  label: string
  pixel: number
  specimen: string
}

const fontSizes: SizeOption[] = [
  { id: 'sm', label: 'کوچک', pixel: 14, specimen: 'text-[15px]' },
  { id: 'md', label: 'متوسط', pixel: 16, specimen: 'text-[18px]' },
  { id: 'lg', label: 'بزرگ', pixel: 18, specimen: 'text-[21px]' },
  { id: 'xl', label: 'خیلی بزرگ', pixel: 20, specimen: 'text-[24px]' },
]

interface LineHeightOption {
  id: LineHeight
  label: string
  gap: string
}

const lineHeights: LineHeightOption[] = [
  { id: 'compact', label: 'فشرده', gap: 'gap-[3px]' },
  { id: 'normal', label: 'استاندارد', gap: 'gap-[6px]' },
  { id: 'relaxed', label: 'باز', gap: 'gap-[10px]' },
]

const chipClass =
  'rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700'

interface SectionHeadingProps {
  id: string
  title: string
  hint?: string
}

function SectionHeading({ id, title, hint }: SectionHeadingProps) {
  return (
    <div className="mb-2.5 flex items-baseline justify-between gap-2">
      <h3 id={id} className="text-[13px] font-extrabold text-slate-900 dark:text-white">
        {title}
      </h3>
      {hint && (
        <span className="text-[11px] text-slate-400 dark:text-slate-500">{hint}</span>
      )}
    </div>
  )
}

interface TypographyPreviewProps {
  className?: string
}

export function TypographyPreview({ className }: TypographyPreviewProps) {
  const { fontSize, fontFamily, lineHeight } = useTypography()
  const font = fontFamilies.find((item) => item.id === fontFamily) ?? fontFamilies[0]
  const size = fontSizes.find((item) => item.id === fontSize) ?? fontSizes[1]
  const spacing = lineHeights.find((item) => item.id === lineHeight) ?? lineHeights[1]

  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900',
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 bg-slate-50/80 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/40">
        <span className="me-auto text-[11px] font-bold text-slate-500 dark:text-slate-400">
          پیش‌نمایش زنده
        </span>
        <span className={chipClass}>{font.title}</span>
        <span className={chipClass}>{toPersianDigits(size.pixel)}px</span>
        <span className={chipClass}>{spacing.label}</span>
      </div>
      <div className={cn('p-4', font.fontClass)}>
        <p className="text-[length:var(--font-size-h3)] font-extrabold leading-snug text-slate-900 dark:text-white">
          جریان رویدادها در کافکا
        </p>
        <p className="lesson-prose mt-2 !space-y-0 text-slate-700 dark:text-slate-300">
          هر پیام در یک <Ltr>partition</Ltr> ذخیره می‌شود و مصرف‌کننده‌ها با نگه‌داشتن{' '}
          <Ltr>offset</Ltr> می‌توانند از هر نقطه خواندن را ادامه دهند.
        </p>
      </div>
    </div>
  )
}

interface FontSettingsPanelProps {
  className?: string
  showPreview?: boolean
}

export function FontSettingsPanel({
  className,
  showPreview = true,
}: FontSettingsPanelProps) {
  const {
    fontSize,
    fontFamily,
    lineHeight,
    setFontSize,
    setFontFamily,
    setLineHeight,
    resetFontSettings,
  } = useTypography()

  const isDefault =
    fontSize === 'md' && fontFamily === 'vazirmatn' && lineHeight === 'normal'

  return (
    <div className={cn('space-y-6', className)}>
      <section aria-labelledby="font-size-title">
        <SectionHeading id="font-size-title" title="اندازه متن" hint="۱۴ تا ۲۰ پیکسل" />
        <div
          role="radiogroup"
          aria-labelledby="font-size-title"
          className="grid grid-cols-4 gap-2"
        >
          {fontSizes.map((size) => {
            const active = fontSize === size.id
            return (
              <button
                key={size.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setFontSize(size.id)}
                className={cn(
                  'group relative flex h-[78px] flex-col items-center justify-center gap-1 rounded-control border px-1 transition-all duration-150 ease-soft motion-reduce:transition-none',
                  active
                    ? 'border-primary-500 bg-primary-50 shadow-sm ring-1 ring-primary-500/30 dark:border-primary-400 dark:bg-primary-950/60 dark:ring-primary-400/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 dark:hover:bg-slate-800/60',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'font-extrabold leading-none',
                    size.specimen,
                    active
                      ? 'text-primary-700 dark:text-primary-200'
                      : 'text-slate-900 dark:text-white',
                  )}
                >
                  Aa
                </span>
                <span
                  className={cn(
                    'mt-0.5 text-[11px] font-bold',
                    active
                      ? 'text-primary-700 dark:text-primary-200'
                      : 'text-slate-600 dark:text-slate-300',
                  )}
                >
                  {size.label}
                </span>
                <span className="text-[10px] tabular-nums text-slate-400 dark:text-slate-500">
                  {toPersianDigits(size.pixel)}px
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="font-family-title">
        <SectionHeading id="font-family-title" title="نوع قلم" hint="۴ خانواده" />
        <div
          role="radiogroup"
          aria-labelledby="font-family-title"
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
        >
          {fontFamilies.map((font) => {
            const active = fontFamily === font.id
            return (
              <button
                key={font.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setFontFamily(font.id)}
                className={cn(
                  'group relative flex flex-col gap-2 rounded-control border p-3 text-start transition-all duration-150 ease-soft motion-reduce:transition-none',
                  active
                    ? 'border-primary-500 bg-primary-50/70 shadow-sm ring-1 ring-primary-500/30 dark:border-primary-400 dark:bg-primary-950/50 dark:ring-primary-400/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 dark:hover:bg-slate-800/60',
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'text-2xl leading-none',
                      font.fontClass,
                      active
                        ? 'text-primary-700 dark:text-primary-200'
                        : 'text-slate-900 dark:text-white',
                    )}
                  >
                    آب
                  </span>
                  <span
                    className={cn(
                      'flex h-5 w-5 items-center justify-center rounded-full border transition-colors',
                      active
                        ? 'border-primary-600 bg-primary-600 text-white dark:border-primary-500 dark:bg-primary-500 dark:text-slate-950'
                        : 'border-slate-200 bg-white text-transparent dark:border-slate-700 dark:bg-slate-900',
                    )}
                  >
                    <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                  </span>
                </div>
                <div className="min-w-0">
                  <span
                    className={cn(
                      'block text-[13px] font-bold',
                      font.fontClass,
                      active
                        ? 'text-primary-800 dark:text-primary-100'
                        : 'text-slate-900 dark:text-white',
                    )}
                  >
                    {font.title}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-5 text-slate-500 dark:text-slate-400">
                    {font.subtitle}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="line-height-title">
        <SectionHeading id="line-height-title" title="فاصله خطوط" hint="ارتفاع سطر" />
        <div
          role="radiogroup"
          aria-labelledby="line-height-title"
          className="grid grid-cols-3 gap-2"
        >
          {lineHeights.map((item) => {
            const active = lineHeight === item.id
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setLineHeight(item.id)}
                className={cn(
                  'flex flex-col items-center gap-2 rounded-control border px-2 py-3 transition-all duration-150 ease-soft motion-reduce:transition-none',
                  active
                    ? 'border-primary-500 bg-primary-50 shadow-sm ring-1 ring-primary-500/30 dark:border-primary-400 dark:bg-primary-950/60 dark:ring-primary-400/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 dark:hover:bg-slate-800/60',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn('flex h-10 w-full flex-col justify-center', item.gap)}
                >
                  <span
                    className={cn(
                      'h-[3px] w-full rounded-full',
                      active ? 'bg-primary-500' : 'bg-slate-300 dark:bg-slate-600',
                    )}
                  />
                  <span
                    className={cn(
                      'h-[3px] w-[86%] rounded-full',
                      active ? 'bg-primary-400' : 'bg-slate-300 dark:bg-slate-600',
                    )}
                  />
                  <span
                    className={cn(
                      'h-[3px] w-[94%] rounded-full',
                      active ? 'bg-primary-500' : 'bg-slate-300 dark:bg-slate-600',
                    )}
                  />
                </span>
                <span
                  className={cn(
                    'text-[11px] font-bold',
                    active
                      ? 'text-primary-700 dark:text-primary-200'
                      : 'text-slate-600 dark:text-slate-300',
                  )}
                >
                  {item.label}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {showPreview && <TypographyPreview />}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-800">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
          ذخیره خودکار در این مرورگر
        </span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isDefault}
          onClick={resetFontSettings}
          startIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          بازنشانی
        </Button>
      </div>
    </div>
  )
}
