import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const latestTable = `CREATE TABLE lab.latest (
 request_id String, rev UInt64, state String
) ENGINE=ReplacingMergeTree(rev) ORDER BY request_id;
INSERT INTO lab.latest VALUES ('r-7',2,'done'),('r-7',1,'waiting');
SELECT * FROM lab.latest FINAL WHERE request_id='r-7';`

export function ClickhouseReplaceContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        در کنار تاریخچه، تیم پشتیبانی یک نمای دیگر می‌خواهد: آخرین وضعیت هر درخواست پرداخت. برای این نمای جدا، نگه داشتن نسخه جدیدتر معنا دارد.
      </p>
      <CodeBlock code={latestTable} language="sql" />
      <p>
        پاسخ <Ltr className="font-mono">{'done'}</Ltr> است، هرچند <Ltr className="font-mono">{'waiting'}</Ltr> دیرتر نوشته شده. فرض کرده‌ایم شماره نسخه را منبع معتبر تعیین می‌کند و برای هر درخواست صعودی است. ردیف‌هایی با کلید مرتب‌سازی یکسان، نسخه‌های رقیب هستند. اگر <Ltr className="font-mono">{'rev'}</Ltr> را هم داخل <Ltr className="font-mono">{'ORDER BY'}</Ltr> بگذاریم، دو کلید متفاوت ساخته‌ایم!
      </p>
      <p>
        بدون <Ltr className="font-mono">{'FINAL'}</Ltr> ممکن است قبل از <Ltr>Merge</Ltr> هر دو ردیف دیده شوند. <Ltr className="font-mono">{'FINAL'}</Ltr> قاعده انتخاب را هنگام خواندن اعمال می‌کند و هزینه دارد. اگر روی این جدول پارتیشن گذاشتیم، نسخه‌های یک درخواست باید برای ادغام پس‌زمینه در همان پارتیشن بمانند.
      </p>
    </>
  )
}
