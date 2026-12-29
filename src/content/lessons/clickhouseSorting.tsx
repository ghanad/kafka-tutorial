import { Ltr } from '../../components/ui/Ltr'
import { ClickhouseSortingExplainer } from '../../components/simulators/ClickhouseSortingExplainer'

export function ClickhouseSortingContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        بیشتر وقت‌ها مسئول شیفت اول <Ltr className="font-mono">{'pay'}</Ltr> را انتخاب می‌کند و بعد روی پنج دقیقه آخر زوم می‌کند. با <Ltr className="font-mono">{'ORDER BY (service, ts)'}</Ltr> پرداخت‌ها کنار هم هستند و بازه زمانی مورد نظر داخل آن‌ها پیوسته است.
      </p>
      <p>
        اما تیم شبکه سؤال دیگری می‌پرسد: در یک دقیقه مشخص، برای همه سرویس‌ها چه اتفاقی افتاد؟ حالا باید آن دقیقه را در بخش‌های مختلف پیدا کنیم. با <Ltr className="font-mono">{'(ts, service)'}</Ltr> این بار همه رویدادهای آن دقیقه کنار هم می‌افتند.
      </p>
      <ClickhouseSortingExplainer />
      <p>
        در گام‌های توضیح، Granuleهای حاوی جواب را در دو چیدمان مقایسه کنید. مدل بهترین حالت برای حذف گروه‌های بی‌ربط را نشان می‌دهد؛ ایندکس واقعی ممکن است بیشتر بخواند.
      </p>
      <p>
        برای جدول اصلی، الگوی پرتکرار شیفت را ترجیح می‌دهیم. اسم <Ltr className="font-mono">{'PRIMARY KEY'}</Ltr> ممکن است گمراه‌کننده باشد: این کلید در <Ltr>MergeTree</Ltr> یکتایی را تضمین نمی‌کند. اگر جدا تعریف نشود، کلید مرتب‌سازی نقش کلید اولیه را هم دارد. می‌توان پیشوند کوتاه‌تری را برای ایندکس انتخاب کرد.
      </p>
    </>
  )
}
