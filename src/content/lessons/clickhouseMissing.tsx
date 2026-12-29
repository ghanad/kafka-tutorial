import { Ltr } from '../../components/ui/Ltr'

export function ClickhouseMissingContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        نسخه جدید <Ltr className="font-mono">{'pay'}</Ltr> گاهی قبل از اندازه‌گیری زمان، پاسخ را می‌بندد. فرستنده برای مدت نامعلوم صفر می‌گذارد. صبح بعد میانگین بهتر شده، در حالی که هیچ درخواستی سریع‌تر نشده است.
      </p>
      <p>
        فرض کنید از دو پرداخت فقط مدت یکی را داریم: ۲۰۰ میلی‌ثانیه. با صفر، میانگین ۱۰۰ می‌شود. با <Ltr className="font-mono">{'Nullable(UInt32)'}</Ltr> و مقدار <Ltr className="font-mono">{'NULL'}</Ltr>، تابع <Ltr className="font-mono">{'avg'}</Ltr> فقط مقدار معلوم را در نظر می‌گیرد. حالا میانگین ۲۰۰ است، ولی فقط درباره نصف درخواست‌ها حرف می‌زند. کنار آن نسبت <Ltr className="font-mono">{'count(duration_ms)'}</Ltr> به <Ltr className="font-mono">{'count()'}</Ltr> را هم لازم داریم.
      </p>
      <p>
        <Ltr>Nullable</Ltr> برای تشخیص نبودن مقدار، اطلاعات اضافه نگه می‌دارد و پردازش آن هزینه دارد. اگر نبودن مدت طبق قرارداد نامعتبر است، می‌توان آن رکورد را برای بررسی جدا کرد. در نمونه ما مدت همیشه موجود است. انتخاب بین این دو به این برمی‌گردد که آیا درخواست بدون مدت هم باید در شمار خطاها دیده شود یا نه.
      </p>
    </>
  )
}
