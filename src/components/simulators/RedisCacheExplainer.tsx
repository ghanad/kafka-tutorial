import { useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Ltr } from '../ui/Ltr'
import { toPersianDigits } from '../../utils/persianDigits'

const STEPS = [
  { active: 'app', caption: 'کاربر محصول ۴۲ را درخواست می‌کند. برنامه ابتدا کش را بررسی می‌کند؛ دیتابیس هنوز خوانده نشده است.', request: 'GET product:42', cache: 'empty' },
  { active: 'redis', caption: 'برنامه دستور GET product:42 را به Redis می‌فرستد. این کلید هنوز در کش وجود ندارد.', request: 'GET product:42', cache: 'empty' },
  { active: 'redis', caption: 'Redis پاسخ nil می‌دهد: این یک cache miss است. برنامه باید داده را از منبع اصلی بخواند.', request: 'nil (miss)', cache: 'empty' },
  { active: 'database', caption: 'برنامه محصول ۴۲ را از دیتابیس می‌خواند. در این مثال دیتابیس منبع اصلی داده است.', request: 'SELECT product:42', cache: 'empty' },
  { active: 'app', caption: 'دیتابیس اطلاعات محصول را به برنامه برمی‌گرداند. برنامه می‌تواند پاسخ را به کاربر بدهد و برای درخواست‌های بعدی کش کند.', request: 'product:42', cache: 'empty' },
  { active: 'redis', caption: 'برنامه با SET product:42 … EX 60 نتیجه را برای ۶۰ ثانیه در Redis ذخیره می‌کند. زمان انقضا احتمال ماندن طولانی داده قدیمی را کاهش می‌دهد.', request: 'SET product:42 EX 60', cache: 'product:42' },
  { active: 'app', caption: 'کاربر دیگری همان محصول را پیش از انقضا درخواست می‌کند. برنامه دوباره ابتدا Redis را بررسی می‌کند.', request: 'GET product:42', cache: 'product:42' },
  { active: 'redis', caption: 'Redis مقدار product:42 را برمی‌گرداند: این بار cache hit است و برنامه برای این درخواست به دیتابیس مراجعه نمی‌کند. اگر داده اصلی تغییر کند، برنامه باید درباره بی‌اعتبارسازی کش تصمیم بگیرد.', request: 'product:42 (hit)', cache: 'product:42' },
] as const

export function RedisCacheExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = STEPS[step]
  const nodes = [
    { id: 'app', label: 'Application', x: 20 },
    { id: 'redis', label: 'Redis cache', x: 250 },
    { id: 'database', label: 'Database', x: 480 },
  ]

  return (
    <div className="my-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="m-0 text-xs font-bold text-primary-700 dark:text-primary-300">توضیح تعاملی گام‌به‌گام</p>
          <h3 className="mb-0 mt-1">کش چگونه درخواست تکراری را پاسخ می‌دهد؟</h3>
        </div>
        <Badge variant="primary">گام {toPersianDigits(step + 1)} از {toPersianDigits(STEPS.length)}</Badge>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" startIcon={<ChevronRight size={16} />} disabled={step === 0} onClick={() => setStep(step - 1)}>گام قبل</Button>
        <Button size="sm" startIcon={<ChevronLeft size={16} />} disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)}>گام بعد</Button>
        <Button size="sm" variant="secondary" startIcon={<RotateCcw size={16} />} onClick={() => setStep(0)}>از اول</Button>
      </div>
      <div className="mt-4 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700" role="progressbar" aria-label="پیشرفت توضیح کش" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1}>
        <div className="h-full rounded-full bg-primary-500 transition-[width] motion-reduce:transition-none" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
      </div>
      <div className="mt-4 border-s-4 border-s-primary-500 bg-primary-50 p-3 dark:bg-primary-950/40" aria-live="polite">
        <p className="m-0 text-sm leading-7">{snapshot.caption}</p>
      </div>
      <div dir="ltr" className="mt-4 overflow-x-auto">
        <svg viewBox="0 0 680 170" role="img" aria-label="مسیر درخواست محصول میان برنامه، کش Redis و دیتابیس" className="h-auto w-full min-w-[620px]">
          <path d="M200 65 H250 M430 65 H480" fill="none" strokeDasharray="5 4" className="stroke-slate-400 dark:stroke-slate-500" />
          {nodes.map((node) => (
            <g key={node.id}>
              <rect x={node.x} y="35" width="180" height="60" rx="8" strokeWidth="2" className={snapshot.active === node.id ? 'fill-primary-50 stroke-primary-500 dark:fill-primary-950 dark:stroke-primary-400' : 'fill-slate-50 stroke-slate-300 dark:fill-slate-800 dark:stroke-slate-600'} />
              <text x={node.x + 90} y="70" textAnchor="middle" className="fill-slate-800 font-mono text-sm dark:fill-slate-100">{node.label}</text>
            </g>
          ))}
          <text x="340" y="125" textAnchor="middle" className="fill-slate-700 font-mono text-sm dark:fill-slate-300">{snapshot.request}</text>
          <text x="340" y="150" textAnchor="middle" className="fill-slate-500 font-mono text-xs dark:fill-slate-400">cache: {snapshot.cache}</text>
        </svg>
      </div>
      <p className="mt-1 text-xs text-slate-500 sm:hidden">برای دیدن نمودار، آن را افقی بکشید.</p>
      <p className="mb-0 mt-3 text-xs leading-6 text-slate-500 dark:text-slate-400">این سناریو یک الگوی ساده <Ltr>cache-aside</Ltr> است؛ تصمیم خواندن دیتابیس و ذخیره در کش بر عهده برنامه است.</p>
    </div>
  )
}
