import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const createReplicatedTable = `CREATE TABLE lab.logs_local AS lab.logs
ENGINE=ReplicatedMergeTree('/clickhouse/tables/{shard}/lab/logs_local','{replica}')
PARTITION BY toYYYYMM(ts) ORDER BY (service,ts);`

export function ClickhousePathsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        روی ماشین دوم هم <Ltr className="font-mono">{'lab.logs'}</Ltr> را ساخته‌ایم
        ولی خالی است. اسم یکسان هیچ ارتباطی بین دو جدول عادی برقرار نمی‌کند. برای
        تمرین طراحی، فرض کنید اعضای <Ltr>Keeper</Ltr>، تنظیم اتصال سرورها و
        ماکروها را از قبل آماده کرده‌ایم. این الگو برای{' '}
        <strong>جدول جدید</strong> است، نه تبدیل خودکار نمونه قبلی.
      </p>

      <CodeBlock code={createReplicatedTable} language="sql" />

      <p>
        در دو ماشین یک شارد، <Ltr className="font-mono">{'{shard}'}</Ltr> مثلاً{' '}
        <Ltr className="font-mono">{'01'}</Ltr> است و{' '}
        <Ltr className="font-mono">{'{replica}'}</Ltr> به‌ترتیب{' '}
        <Ltr className="font-mono">{'a'}</Ltr> و <Ltr className="font-mono">{'b'}</Ltr>.
        پس مسیر مشترک است ولی هویت اعضا فرق دارد. شارد دیگر باید مسیر متفاوتی
        بگیرد. تعریف ستون‌های منبع روی هر میزبان لازم است.
      </p>

      <p>
        با یک درج آزمایشی روی یک عضو و خواندن از دیگری، ارتباط را بررسی می‌کنیم.{' '}
        <Ltr className="font-mono">{'ON CLUSTER'}</Ltr> راه توزیع دستور ساخت بین
        اعضای کلاستر تعریف‌شده است؛ مسئول کپی شدن سطرها موتور{' '}
        <Ltr>Replicated</Ltr> است، نه خود این عبارت.
      </p>
    </>
  )
}
