import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const proposalFlow = `Vector → Kafka → consumer → logs_all → logs_local → minute summary
Grafana → distributed summary → one healthy replica per shard`

export function ClickhouseProposalContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        سی روز داده حدود ۶٫۴۸ ترابایت است. سهم مجاز هر ماشین ۵٫۶ ترابایت است.
        پس با یک شارد روی این نوع ماشین از سقف می‌گذریم. دو شارد متوازن با دو{' '}
        <Ltr>Replica</Ltr> برای هرکدام، چهار میزبان داده با حدود ۳٫۲۴ ترابایت
        خامِ فشرده روی هر میزبان می‌خواهد. این فقط حد اولیه بر اساس فضاست؛ تست اوج
        و شکست می‌تواند آن را تغییر دهد.
      </p>

      <CodeBlock code={proposalFlow} language="text" />

      <p>
        در این طرح فرض می‌کنیم <Ltr>Kafka</Ltr> پایدار با تکثیر و تأیید کافی از
        قبل داریم. مصرف‌کننده بعد از ثبت تأییدشده در مقصد، پیشرفت را ثبت می‌کند؛
        برای <Ltr>Distributed</Ltr> از تحویل پیش‌زمینه و سیاست تأیید مناسب
        استفاده می‌کنیم. هنگام تعمیر، اگر دو تأیید لازم باشد، داده در صف می‌ماند.
        برای تلاش مجدد، شناسه پایدار و مسیر تشخیص تکرار پیش از شمارش لازم‌اند.
      </p>

      <p>
        هش شناسه، ترتیب محلی سرویس و زمان، مرز ماهانه و <Ltr>TTL</Ltr> سی‌روزه
        را کنار سه <Ltr>Keeper</Ltr> مستقل انتخاب می‌کنیم. برای خلاصه هر شارد،
        مقصد تکثیرشده و <Ltr>View</Ltr> محلی داریم؛ دریافت <Ltr>Part</Ltr> از{' '}
        <Ltr>Replica</Ltr> ماشه <Ltr>View</Ltr> را دوباره فعال نمی‌کند. ظرفیت
        واقعی مصرف‌کننده در اوج هنوز باید سنجیده شود.
      </p>
    </>
  )
}
