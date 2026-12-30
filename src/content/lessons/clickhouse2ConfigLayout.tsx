import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const directoryTree = `/etc/clickhouse-server/
  config.xml
  users.xml
  config.d/
  users.d/
/var/lib/clickhouse/
  data/
  metadata/
  store/
/var/log/clickhouse-server/
  clickhouse-server.log
  clickhouse-server.err.log`

const localConfig = `<clickhouse>
  <path>/data/clickhouse/</path>
  <listen_host>10.0.0.15</listen_host>
  <max_server_memory_usage>24000000000</max_server_memory_usage>
</clickhouse>`

export function Clickhouse2ConfigLayoutContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        بعد از نصب، تیم باید بداند هر چیزی کجاست. <Ltr>ClickHouse</Ltr> سه مسیر
        مهم دارد: مسیر تنظیمات، مسیر داده و مسیر لاگ. مسیر تنظیمات معمولاً در{' '}
        <Ltr>/etc/clickhouse-server</Ltr> است. درون آن دو فایل اصلی داریم:{' '}
        <Ltr>config.xml</Ltr> برای تنظیمات سرور مانند پورت‌ها، مسیرها، تنظیمات
        شبکه و <Ltr>cluster</Ltr> ها، و <Ltr>users.xml</Ltr> برای تعریف
        کاربران، پروفایل‌ها و محدودیت‌ها.
      </p>

      <p>
        در کنار این‌ها پوشه‌هایی به نام <Ltr>config.d</Ltr> و <Ltr>users.d</Ltr>{' '}
        وجود دارد که فایل‌های اضافه از آن‌جا خوانده می‌شوند. این مکانیزم بسیار
        مهم است، چون به شما اجازه می‌دهد فایل اصلی را دست نزنید و تغییرات خود را
        در یک فایل جدا نگه دارید. نگهداری و ارتقا با همین روش ساده می‌شود.
      </p>

      <p>
        فایل اصلی با فایل‌های داخل <Ltr>config.d</Ltr> ترکیب می‌شود؛ به همین
        دلیل تغییرات محیط تولید را هم در همین پوشه‌ها می‌گذاریم.
      </p>

      <h2>مسیر داده و لاگ</h2>

      <p>
        مسیر داده معمولاً در <Ltr>/var/lib/clickhouse</Ltr> است. درون آن پوشه‌ای
        به نام <Ltr>data</Ltr> وجود دارد که برای هر جدول زیرپوشه دارد و داخل هر
        کدام، فایل‌هایی برای هر ستون و فایل‌های متادیتا دیده می‌شود. پوشه‌ای به
        نام <Ltr>metadata</Ltr> فایل‌های تعریف جدول و دیتابیس را نگه می‌دارد و
        پوشه‌ای به نام <Ltr>store</Ltr> هم ساختار فیزیکی جدول‌ها. نگاه کردن به
        این پوشه برای درک اینکه چرا نوشتن دسته‌ای است و چرا{' '}
        <Ltr>merge</Ltr> اتفاق می‌افتد بسیار آموزنده است؛ وقتی برای اولین بار
        فایل‌ها را به تفکیک ستون می‌بینید، ذخیره‌سازی ستونی دیگر یک مفهوم انتزاعی
        نیست.
      </p>

      <p>
        مسیر لاگ هم معمولاً در <Ltr>/var/log/clickhouse-server</Ltr> است. این‌جا
        چند لاگ داریم: <Ltr>clickhouse-server.log</Ltr> برای رویدادهای کلی،{' '}
        <Ltr>clickhouse-server.err.log</Ltr> برای خطاها و لاگ‌هایی برای{' '}
        <Ltr>query</Ltr> ها. حجم این‌ها را باید کنترل کرد، چون اگر لاگ چرخشی
        نداشته باشد سرور دیسک را پر می‌کند. تنظیمات مربوط به اندازه و تعداد فایل
        چرخشی در فایل تنظیمات وجود دارد.
      </p>

      <CodeBlock code={directoryTree} language="text" filename="layout" />

      <h2>تغییرات محیط تولید</h2>

      <p>
        در محیط تولید، تیم بانک سه تغییر کوچک در فایل تنظیمات خودشان گذاشت. اول،
        مسیر داده را به دیسک جداگانه منتقل کردند. دوم، <Ltr>listen_host</Ltr> را
        مشخص کردند تا سرویس فقط روی <Ltr>IP</Ltr> داخلی شبکه گوش بدهد. سوم،
        تنظیمات مربوط به <Ltr>max_server_memory_usage</Ltr> را دستی محدود کردند
        تا <Ltr>ClickHouse</Ltr> با سرویس‌های دیگر روی همان سرور رقابت
        غیرقابل‌پیش‌بینی نکند. هر سه تغییر در فایل‌های جداگانه در{' '}
        <Ltr>config.d</Ltr> و <Ltr>users.d</Ltr> نوشته شد، نه در فایل اصلی.
      </p>

      <CodeBlock
        code={localConfig}
        language="xml"
        filename="config.d/99-local.xml"
      />

      <p>
        یک توصیه‌ی ساده: قبل از هر تغییری، از فایل‌های تنظیمات نسخه‌ی پشتیبان
        بگیرید و تغییرات را در همین <Ltr>config.d</Ltr> نگه دارید. در فصل هشتم
        که به بهینه‌سازی و عیب‌یابی می‌رسیم، همین نظم باعث می‌شود بتوانید تغییر
        یک پارامتر را به یک رفتار مشخص نسبت دهید.
      </p>
    </>
  )
}
