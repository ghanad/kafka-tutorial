import { Ltr } from '../../components/ui/Ltr'

export function ClickhouseTiersContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        از تاریخچه داشبورد می‌فهمیم بیشتر سؤال‌ها درباره ۴۸ ساعت گذشته‌اند. لاگ
        هفته سوم فقط موقع پیگیری شکایت باز می‌شود. نگهداری همه روزها روی یک نوع
        دیسک ساده است، ولی حالا سادگی قیمت پیدا کرده.
      </p>

      <p>
        در <Ltr>Storage Policy</Ltr>، یک <Ltr>Disk</Ltr> مقصد ذخیره‌سازی است و{' '}
        <Ltr>Volume</Ltr> یک یا چند <Ltr>Disk</Ltr> را گروه می‌کند. می‌توانیم{' '}
        <Ltr>Volume</Ltr> سریع را <Ltr className="font-mono">{'hot'}</Ltr> و مقصد
        کندتر را <Ltr className="font-mono">{'cold'}</Ltr> بنامیم. بعد از تعریف
        سیاست روی سرور و اتصالش به جدول، عبارتی مثل{' '}
        <Ltr className="font-mono">
          {"TTL toDateTime(ts) + INTERVAL 7 DAY TO VOLUME 'cold'"}
        </Ltr>{' '}
        هدف جابه‌جایی را بیان می‌کند. این تکه به‌تنهایی <Ltr>Volume</Ltr> نمی‌سازد.
      </p>

      <p>
        جابه‌جایی در سطح <Ltr>Part</Ltr> اتفاق می‌افتد. وجود ردیف‌های تازه داخل
        قطعه می‌تواند کوچ آن را عقب بیندازد. قبل از انتخاب هفت روز، یک شکایت
        واقعی را روی داده سرد بازسازی کنید. اگر پشتیبانی برای دیدن یک درخواست
        چند دقیقه منتظر بماند، شاید صرفه‌جویی ارزشش را نداشته باشد.
      </p>
    </>
  )
}
