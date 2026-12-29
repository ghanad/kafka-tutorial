import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const createView = `CREATE MATERIALIZED VIEW lab.to_minutes TO lab.counters AS
SELECT service, toDateTime(toStartOfMinute(ts),'UTC') AS minute,
 countIf(status>=500) AS errors
FROM lab.logs GROUP BY service,minute;`

export function ClickhouseMvContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        هر بار داشبورد باز می‌شود دوباره خطاهای هر دقیقه را از روی ردیف‌های خام
        می‌شماریم. جدول <Ltr className="font-mono">{'lab.counters'}</Ltr> فصل
        هشتم را برای همین کار کنار گذاشته بودیم. بیایید شمارش بخش جدید را موقع
        ورود انجام بدهیم.
      </p>

      <CodeBlock code={createView} language="sql" />

      <p>
        این نوع <Ltr>Materialized View</Ltr> افزایشی، شبیه یک ماشه روی بلوک‌های
        ورودی است. اگر یک دقیقه در دو بلوک بیاید، دو سهم جدا به مقصد می‌رسد.
        همان خواندن با{' '}
        <Ltr className="font-mono">{'sum(errors)'}</Ltr> سهم‌ها را کنار هم
        می‌گذارد.
      </p>

      <p>
        روی نمونه فعلی هنوز اتفاقی در مقصد نیفتاده. صد هزار سطر قبل از ساخت{' '}
        <Ltr>View</Ltr> وارد شده‌اند. این <Ltr>View</Ltr> جدول را از اول مرور
        نمی‌کند. حذف بعدی در مبدأ یا ادغام <Ltr>Part</Ltr>ها هم به‌طور خودکار
        شمارنده قبلی را پس نمی‌گیرد. برای داشبورد، منبع حقیقت و روش اصلاح خلاصه
        را از قبل مشخص می‌کنیم.
      </p>
    </>
  )
}
