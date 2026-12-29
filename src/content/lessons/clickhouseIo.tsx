import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const diskStatus = `SELECT name,path,free_space,total_space,unreserved_space
FROM system.disks;`

export function ClickhouseIoContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        ساعت ده، گزارش هفتگی شروع می‌شود. هم‌زمان فرستنده‌ها دیرتر پاسخ می‌گیرند.
        روی دیسک هنوز نصف ظرفیت خالی است. آیا می‌شود دیسک مقصر باشد؟
      </p>

      <CodeBlock code={diskStatus} language="sql" />

      <p>
        فضای آزاد می‌گوید چقدر جا باقی مانده.{' '}
        <Ltr className="font-mono">{'unreserved_space'}</Ltr> رزروهای در جریان را
        هم در نظر می‌گیرد. هیچ‌کدام نمی‌گویند هر درخواست <Ltr>I/O</Ltr> چقدر
        منتظر می‌ماند. برای دیسک محلی، در صورت نصب بسته{' '}
        <Ltr className="font-mono">{'sysstat'}</Ltr>، چند بازه از{' '}
        <Ltr className="font-mono">{'iostat -xz 1'}</Ltr> را کنار زمان پاسخ
        ثبت‌ها ببینید. اولین گزارش ممکن است میانگین از زمان بوت باشد.
      </p>

      <p>
        اگر هنگام گزارش، زمان انتظار و صف نسبت به خط مبنا بالا می‌روند و با پایان
        آن افت می‌کنند، رقابت خواندن و نوشتن فرضیه خوبی است. یک بار گزارش را با
        هم‌زمانی کمتر تکرار کنید. دیسک بزرگ‌تر به‌تنهایی لزوماً زمان انتظار را کم
        نمی‌کند.
      </p>
    </>
  )
}
