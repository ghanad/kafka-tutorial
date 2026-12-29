import { Ltr } from '../../components/ui/Ltr'

export function ClickhouseTypesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        یکی از همکارها می‌خواهد برای کم کردن مصرف حافظه، کد پاسخ را <Ltr className="font-mono">{'UInt8'}</Ltr> بگذارد. اسمش ظاهراً مناسب است؛ کد منفی نداریم. اما هشت بیت بدون علامت فقط تا ۲۵۵ جا دارد. درست همان خطاهایی که دنبالشان هستیم از محدوده بیرون‌اند.
      </p>
      <p>
        <Ltr className="font-mono">{'UInt16'}</Ltr> برای کدهای <Ltr>HTTP</Ltr> جا دارد. برای مدت برحسب میلی‌ثانیه نیز <Ltr className="font-mono">{'UInt16'}</Ltr> بعد از حدود ۶۵ ثانیه تمام می‌شود. اگر پرداختی تا ۹۰ ثانیه منتظر بماند، مقدار واقعی را از دست می‌دهیم. برای همین <Ltr className="font-mono">{'UInt32'}</Ltr> گذاشتیم.
      </p>
      <p>
        در مقابل، <Ltr className="font-mono">{'request_id'}</Ltr> عددی برای محاسبه نیست. مقدار <Ltr className="font-mono">{'r-42'}</Ltr> بخشی از قراردادی است که تیم پشتیبانی می‌شناسد. اگر همه سرویس‌ها روزی <Ltr>UUID</Ltr> معتبر فرستادند نوع <Ltr className="font-mono">{'UUID'}</Ltr> ارزش بررسی دارد. تا آن زمان <Ltr className="font-mono">{'String'}</Ltr> را نگه می‌داریم. روی تبدیل نوع به‌عنوان اعتبارسنجی حساب نکنید؛ ورودی خارج از دامنه را پیش از تبدیل بررسی کنید.
      </p>
    </>
  )
}
