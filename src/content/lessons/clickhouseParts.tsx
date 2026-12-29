import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const inspectParts = `SELECT name, rows, bytes_on_disk
FROM system.parts
WHERE database='lab' AND table='logs' AND active;`

export function ClickhousePartsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        بعد از ورود نمونه، دنبال فایلی به اسم{' '}
        <Ltr className="font-mono">{'logs'}</Ltr> می‌گردیم. در عوض با مجموعه‌ای
        از قطعه‌ها طرفیم. در خانواده <Ltr>MergeTree</Ltr> به هر قطعه مستقل داده
        یک <Ltr>Part</Ltr> می‌گویند. داخل هر <Ltr>Part</Ltr>، ردیف‌ها به ترتیب
        کلید جدول مرتب شده‌اند.
      </p>

      <CodeBlock code={inspectParts} language="sql" />

      <p>
        ممکن است یک سطر ببینید یا چند سطر. بلوک‌بندی ورودی و کارهای پس‌زمینه روی
        تعداد اثر دارند. چیزی که برای نمونه دست‌نخورده انتظار داریم جمع{' '}
        <Ltr className="font-mono">{'rows'}</Ltr> برابر صد هزار است.
      </p>

      <p>
        فرض کنید بعداً لاگ ساعت ۹:۰۲ برسد. لازم نیست سرور قطعه قبلی را باز کند و
        وسط آن جا بسازد. قطعه تازه‌ای می‌نویسد که خودش مرتب است. بنابراین دو قطعه
        می‌توانند بازه زمانی مشترک داشته باشند. وقتی سراغ ساعت ۹:۰۲ می‌رویم،
        نمی‌توانیم صرفاً جدیدترین قطعه را بخوانیم.
      </p>
    </>
  )
}
