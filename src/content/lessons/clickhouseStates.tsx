import { Ltr } from '../../components/ui/Ltr'
import { ClickhouseStatesExplainer } from '../../components/simulators/ClickhouseStatesExplainer'

export function ClickhouseStatesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        دقیقه اول فقط یک پرداخت داشتیم که هزار میلی‌ثانیه طول کشید. دقیقه بعد ۹۹
        پرداخت صد میلی‌ثانیه‌ای رسید. اگر میانگین دو نقطه نمودار را بگیریم به
        ۵۵۰ می‌رسیم؛ در حالی که از دید صد مشتری، میانگین ۱۰۹ است.
      </p>

      <ClickhouseStatesExplainer />

      <p>
        برای این گزارش کافی است در هر دقیقه جمع مدت و تعداد را حفظ کنیم. موقع
        خواندن، مجموع مدت‌ها را بر مجموع تعدادها تقسیم می‌کنیم. اما برای{' '}
        <Ltr>P99</Ltr>، داشتن صدک هر دقیقه و تعداد آن دقیقه هم برای بازیابی توزیع
        کافی نیست.
      </p>

      <p>
        اینجاست که{' '}
        <Ltr className="font-mono">{'AggregatingMergeTree'}</Ltr> معنا پیدا
        می‌کند. به‌جای نتیجه نهایی، وضعیت قابل ترکیب تابع را نگه می‌داریم. مثلاً{' '}
        <Ltr className="font-mono">
          {'quantileTDigestState(0.99)(duration_ms)'}
        </Ltr>{' '}
        خلاصه تقریبی توزیع را می‌سازد و{' '}
        <Ltr className="font-mono">
          {'quantileTDigestMerge(0.99)(state)'}
        </Ltr>{' '}
        آن وضعیت‌ها را برای گزارش نهایی ترکیب می‌کند. اگر تنها شمارش می‌خواهیم،
        پیچیدگی این مسیر ضرورتی ندارد.
      </p>
    </>
  )
}
