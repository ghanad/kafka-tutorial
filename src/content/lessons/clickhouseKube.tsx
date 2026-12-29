import { Ltr } from '../../components/ui/Ltr'

export function ClickhouseKubeContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        تیم پلتفرم می‌خواهد ماشین‌ها را به <Ltr>Kubernetes</Ltr> منتقل کند. در
        مانور خروج یک <Ltr>Worker</Ltr>، هر دو <Ltr>Replica</Ltr> شارد پرداخت با
        هم قطع می‌شوند. <Ltr>Scheduler</Ltr> آن‌ها را کنار هم گذاشته بوده. تعداد{' '}
        <Ltr>Pod</Ltr> سالم پیش از حادثه چیزی درباره استقلال محل خرابی نمی‌گفت.
      </p>

      <p>
        برای هر عضو هویت پایدار و <Ltr>Volume</Ltr> مناسب می‌خواهیم. با قواعد
        پراکندگی یا <Ltr>Anti-affinity</Ltr>، اعضای هم‌شارد را روی میزبان‌های جدا
        می‌گذاریم و محدوده اتصال مجدد دیسک را با <Ltr>Zone</Ltr> آن تطبیق
        می‌دهیم. اگر <Ltr>Volume</Ltr> محلی است، ساخت <Ltr>Pod</Ltr> روی میزبان
        دیگر داده را با خودش نمی‌آورد.
      </p>

      <p>
        <Ltr>Operator</Ltr> می‌تواند وضعیت مطلوب کلاستر را به منابع و تنظیمات
        تبدیل کند. قبل از سپردن تغییرات به آن، روی محیط موقت ببینید حذف یک عضو
        چه اثری روی <Ltr>PVC</Ltr> دارد و ارتقا با چه ترتیبی انجام می‌شود.{' '}
        <Ltr>PodDisruptionBudget</Ltr> به برخی توقف‌های داوطلبانه کمک می‌کند، نه
        قطع برق. برای <Ltr>Keeper</Ltr> هم اکثریت را در سناریوی از دست رفتن یک{' '}
        <Ltr>Zone</Ltr> بررسی کنید.
      </p>
    </>
  )
}
