import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const lagSql = `SELECT table,is_readonly,is_session_expired,
 queue_size,absolute_delay,active_replicas,total_replicas
FROM system.replicas WHERE database='lab';`

export function ClickhouseLagContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        یک نفر ۱۰۰۰ خطا می‌بیند و نفر دوم ۹۶۰. قبل از دست زدن به{' '}
        <Ltr>Replication</Ltr> مطمئن می‌شویم هر دو گزارش بازه ثابت <Ltr>UTC</Ltr>،
        فیلتر برابر و داده یک شارد را می‌خوانند. زمان نسبی «پنج دقیقه اخیر» برای
        این مقایسه مناسب نیست.
      </p>

      <CodeBlock code={lagSql} language="sql" />

      <p>
        روی نصب تک‌گره با <Ltr>MergeTree</Ltr> عادی نتیجه خالی است. روی اعضای{' '}
        <Ltr>Replicated</Ltr>، عقب‌ماندگی رو به رشد را کنار وضعیت نشست{' '}
        <Ltr>Keeper</Ltr> می‌گذاریم. برای یک کار گیرکرده سراغ{' '}
        <Ltr className="font-mono">{'last_exception'}</Ltr> و{' '}
        <Ltr className="font-mono">{'num_tries'}</Ltr> در{' '}
        <Ltr className="font-mono">{'system.replication_queue'}</Ltr> می‌رویم. خطای
        دریافت قطعه از همتا مسیر بررسی متفاوتی با قطع نشست هماهنگی دارد.
      </p>

      <p>
        اگر ظرفیت کافی داریم، خواندن حساس به تازگی را موقتاً به عضو سالم می‌فرستیم.
        صرف کوچک شدن صف کافی نیست؛ همان بازه ثابت و رویداد شاهد را بعد از بازیابی
        دوباره مقایسه می‌کنیم. حذف دستی صف می‌تواند صورت مسئله را پاک کند.
      </p>
    </>
  )
}
