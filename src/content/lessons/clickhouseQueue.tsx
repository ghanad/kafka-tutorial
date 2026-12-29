import { Ltr } from '../../components/ui/Ltr'
import { ClickhouseQueueExplainer } from '../../components/simulators/ClickhouseQueueExplainer'

export function ClickhouseQueueContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        قرار است سرور را بیست دقیقه از مدار خارج کنیم. در این بیست دقیقه
        برنامه‌ها به تولید لاگ ادامه می‌دهند. سؤال اصلی این است: چه کسی تحویل
        گرفتن داده را بر عهده می‌گیرد؟
      </p>

      <p>
        در مسیر <Ltr className="font-mono">{'Vector → ClickHouse'}</Ltr>، بافر
        دیسکی روی فرستنده می‌تواند قطعی کوتاه را پوشش دهد. اگر دیسک همان میزبان
        از دست برود، نسخه محلی هم ممکن است برود. برای بازپخش مشترک، چند
        مصرف‌کننده مستقل یا قطعی طولانی، مسیر{' '}
        <Ltr className="font-mono">{'Vector → Kafka → ClickHouse'}</Ltr> ارزش
        بررسی پیدا می‌کند؛ به قیمت نگهداری یک کلاستر دیگر.
      </p>

      <ClickhouseQueueExplainer />

      <p>
        در گام‌های پایانی توضیح بالا می‌بینید که بعد از اتصال، اگر دقیقاً به
        اندازه نرخ ورودی مصرف کنیم، عقب‌ماندگی هرگز صفر نمی‌شود. ظرفیت اضافه و
        مدت نگهداری صف را برای همین دوره حساب کنید. حتی صف پایدار هم تلاش
        تکراری بعد از گم شدن تأیید را حذف نمی‌کند؛ روی بازپخش یک دسته و اثرش بر
        شمارنده‌ها آزمایش داشته باشید.
      </p>
    </>
  )
}
