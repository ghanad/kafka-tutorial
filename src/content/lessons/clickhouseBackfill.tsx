import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const backfill = `INSERT INTO lab.counters (service,minute,errors)
SELECT service,toDateTime(toStartOfMinute(ts),'UTC'),
 countIf(status>=500) FROM lab.logs GROUP BY service,minute;
SELECT service,sum(errors) FROM lab.counters GROUP BY service;`

export function ClickhouseBackfillContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        برای پر کردن گذشته، وسوسه می‌شویم یک بار همه سطرها را به جدول خلاصه
        بفرستیم. اگر در این فاصله لاگ جدید آمده باشد، <Ltr>View</Ltr> سهم آن را
        قبلاً نوشته و با این کار دوباره می‌شماریم.
      </p>

      <p>
        در آزمایشگاه از زمان ساخت <Ltr>View</Ltr> ورودی دیگری نداشتیم و{' '}
        <Ltr className="font-mono">{'lab.counters'}</Ltr> خالی است. فقط در همین
        وضعیت، یک بار اجرا می‌کنیم:
      </p>

      <CodeBlock code={backfill} language="sql" />

      <p>
        برای <Ltr className="font-mono">{'pay'}</Ltr> هزار و برای{' '}
        <Ltr className="font-mono">{'cart'}</Ltr> صفر انتظار داریم. اگر نتیجه مبهم
        بود دستور را کورکورانه تکرار نمی‌کنیم.
      </p>

      <p>
        در سامانه زنده، راه ساده با توقف کوتاه این است که تحویل از صف را متوقف
        کنیم، نوشتن‌های در جریان را تمام کنیم، مقصد خالی و <Ltr>View</Ltr> را
        بسازیم، گذشته را پر و تطبیق دهیم و بعد تحویل را از سر بگیریم. برای این
        روش، صف باید کل زمان توقف را پوشش دهد.
      </p>
    </>
  )
}
