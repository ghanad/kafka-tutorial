import { Ltr } from '../../components/ui/Ltr'
import { ClickhouseRecoveryExplainer } from '../../components/simulators/ClickhouseRecoveryExplainer'

export function ClickhouseObjectivesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        ساعت ۱۱:۲۰ اشتباهی پارتیشن همین ماه را حذف کرده‌ایم. دستور روی جدول{' '}
        <Ltr>Replicated</Ltr> اجرا شده و هر دو عضو با موفقیت حذف را انجام داده‌اند.
        این بار نقطه قوت <Ltr>Replication</Ltr> دقیقاً همان چیزی است که به ضررمان
        تمام شد.
      </p>

      <p>
        دو سؤال از تیم می‌پرسیم. اول، اگر مجبور شویم به گذشته برگردیم، گم شدن چند
        دقیقه لاگ قابل قبول است؟ این حد را <Ltr>RPO</Ltr> می‌نامیم. دوم، تا چه
        زمانی باید گزارش‌ها دوباره قابل استفاده باشند؟ این مهلت <Ltr>RTO</Ltr> است
        و زمان تشخیص، تصمیم‌گیری و بررسی نتیجه را هم می‌بلعد.
      </p>

      <ClickhouseRecoveryExplainer />

      <p>
        در گام‌های توضیح تعاملی، نقطه بازیابی سالم را عقب می‌بریم: اگر فقط بکاپ
        دیشب را داشته باشیم، بازگردانی خیلی سریع هم جای داده صبح را پُر نمی‌کند. اگر
        صف مستقل هنوز همه رخدادهای بعد از بکاپ را دارد، می‌توان این فاصله را با
        بازپخش پوشاند؛ به شرط اینکه بدانیم کدام رخدادها قبلاً داخل بکاپ بوده‌اند.
      </p>
    </>
  )
}
