import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const createSample = `CREATE DATABASE lab;
CREATE TABLE lab.logs (
 ts DateTime64(3,'UTC'),
 service LowCardinality(String),
 status UInt16,
 duration_ms UInt32,
 request_id String,
 message String,
 ingested_at DateTime64(3,'UTC') DEFAULT now64(3)
) ENGINE=MergeTree ORDER BY (service,ts);

INSERT INTO lab.logs (ts,service,status,duration_ms,request_id,message)
SELECT now64(3)-toIntervalSecond(number%3600),
 if(number%2=0,'pay','cart'),
 if(number%100=0,504,200),
 if(number%100=0,5000,100),
 concat('r-',toString(number)), 'demo'
FROM numbers(100000);

SELECT service,count(),countIf(status>=500)
FROM lab.logs GROUP BY service;`

export function ClickhouseSampleContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        هنوز نمی‌خواهیم لاگ واقعی مشتری را وارد محیط تست کنیم. با{' '}
        <Ltr className="font-mono">{'numbers'}</Ltr> صد هزار شماره از صفر
        می‌گیریم و از روی هر شماره یک رویداد می‌سازیم. بلوک‌های <Ltr>SQL</Ltr>{' '}
        دوره را در{' '}
        <Ltr className="font-mono">{'clickhouse-client --password'}</Ltr> اجرا
        کنید. این نمونه را فقط یک بار روی محیط خالی بسازید.
      </p>

      <CodeBlock code={createSample} language="sql" />

      <p>
        هر سرویس پنجاه هزار سطر دارد. هر مضرب صد زوج است، پس همه هزار خطا برای{' '}
        <Ltr className="font-mono">{'pay'}</Ltr> است و{' '}
        <Ltr className="font-mono">{'cart'}</Ltr> خطایی ندارد. سهم خطا برای پرداخت
        دو درصد است، نه یک درصدی که از کل جدول می‌گیریم. فعلاً همین جواب معلوم،
        معیار کنترل آزمایش‌هاست. زمان ورود در این نمونه ساختگی است.
      </p>
    </>
  )
}
