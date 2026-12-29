import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const backupXml = `<clickhouse>
  <storage_configuration><disks><backups>
    <type>local</type><path>/srv/ch-backups/</path>
  </backups></disks></storage_configuration>
  <backups><allowed_disk>backups</allowed_disk></backups>
</clickhouse>`

const backupSql = `BACKUP TABLE lab.logs TO Disk('backups','shift-01.zip');
SELECT id,status,error FROM system.backups ORDER BY start_time DESC LIMIT 3;`

export function ClickhouseCopiesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        برای تمرین، یک دیسک بکاپ به نام{' '}
        <Ltr className="font-mono">{'backups'}</Ltr> روی سرور تعریف می‌کنیم. فرض
        این مثال این است که مسیر از قبل روی فضای جداگانه <Ltr>Mount</Ltr> شده،
        کاربر سرویس اجازه نوشتن دارد و نام دیسک تکراری نیست. نمونه فایل{' '}
        <Ltr className="font-mono">
          {'/etc/clickhouse-server/config.d/lab-backup.xml'}
        </Ltr>
        :
      </p>

      <CodeBlock code={backupXml} language="xml" />

      <p>
        پس از بارگذاری تنظیمات و بررسی{' '}
        <Ltr className="font-mono">{'system.disks'}</Ltr>، برای نمونه تک‌گره یک نام
        تازه انتخاب می‌کنیم:
      </p>

      <CodeBlock code={backupSql} language="sql" />

      <p>
        موفقیت این دستور فقط درباره همان جدول روی همین سرور است. در کلاستر از
        پوشش تمام شاردها مطمئن شوید. برای بازیابی کامل، تعریف <Ltr>View</Ltr>ها،
        دسترسی‌ها و تنظیمات را هم با حفاظت مناسب نگه دارید. اگر حساب سرور بتواند
        همه نسخه‌ها را پاک کند، مسیر جدا به‌تنهایی کافی نیست؛ نسخه‌ای با دسترسی حذف
        مستقل لازم داریم.
      </p>
    </>
  )
}
