import { Ltr } from '../../components/ui/Ltr'
import { ClickhouseKeeperExplainer } from '../../components/simulators/ClickhouseKeeperExplainer'

export function ClickhouseKeeperContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        وقتی دو نسخه داریم، از کجا بفهمند چه قطعه‌ای ایجاد شده و چه کاری هنوز
        مانده؟ در چیدمان ما <Ltr>ClickHouse</Ltr> <Ltr>Keeper</Ltr> اطلاعات
        هماهنگی مثل سوابق عملیات <Ltr>Replication</Ltr> را نگه می‌دارد. خود
        پیام‌های پرداخت از <Ltr>Keeper</Ltr> عبور نمی‌کنند؛ <Ltr>Replica</Ltr>ها
        داده را از مسیرهای خودشان می‌گیرند.
      </p>

      <p>
        برای اینکه دو طرف یک قطعی شبکه تصمیم‌های متناقض نگیرند، ثبت تغییر در گروه{' '}
        <Ltr>Keeper</Ltr> به اکثریت رأی‌دهنده‌ها نیاز دارد. در گروه سه‌تایی، دو
        عضو متصل کافی‌اند. گروه دوتایی هم دو رأی لازم دارد، پس خرابی یک عضو را
        تحمل نمی‌کند.
      </p>

      <ClickhouseKeeperExplainer />

      <p>
        همان‌طور که در گام‌های بالا دیدید، سه فرایند روی یک میزبان با خرابی همان
        میزبان همگی ناپدید می‌شوند. محل استقرار را بر اساس خرابی مشترک انتخاب
        می‌کنیم. با از دست رفتن اکثریت، نوشتن هماهنگ‌شده می‌تواند متوقف شود، در
        حالی که خواندن داده محلی موجود هنوز ممکن است. اکثریت <Ltr>Keeper</Ltr>{' '}
        با تعداد کپی‌های تأییدکننده یک <Ltr>INSERT</Ltr> فرق دارد.
      </p>
    </>
  )
}
