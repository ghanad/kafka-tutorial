import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const saveLoad = `# ذخیرهٔ ایمیج در یک فایل tar
docker save -o nginx-1.27.tar nginx:1.27

# بارگذاری روی ماشین دیگر
docker load -i nginx-1.27.tar

# بررسی ایمیج بارگذاری‌شده
docker images nginx`

const exportImport = `# export فقط فایل‌سیستم یک کانتینر را می‌دهد
docker export web -o web-fs.tar

# import آن را به‌عنوان یک ایمیج جدید وارد می‌کند
docker import web-fs.tar mycompany/web-from-fs:1.0`

export function DockerSaveLoadContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        در شبکه‌های بسته یا محیط‌های بدون دسترسی به Registry، باید ایمیج را
        دستی منتقل کنید. Docker دو جفت دستور برای این کار دارد که شبیه به هم
        به‌نظر می‌رسند اما چیزهای متفاوتی منتقل می‌کنند. در این درس تفاوتشان را
        روشن می‌کنیم.
      </p>

      <h2>save و load: انتقال ایمیج</h2>
      <CodeBlock code={saveLoad} language="bash" filename="terminal" />
      <p>
        <Ltr>docker save</Ltr> ایمیج کامل را با همهٔ لایه‌ها، تگ‌ها و متادیتا در
        یک فایل <Ltr>tar</Ltr> ذخیره می‌کند. <Ltr>docker load</Ltr> همان ایمیج
        را دقیقاً بازمی‌گرداند. برای انتقال به محیط بسته، این جفت درست است.
      </p>

      <h2>export و import: انتقال فایل‌سیستم کانتینر</h2>
      <CodeBlock code={exportImport} language="bash" filename="terminal" />
      <p>
        <Ltr>docker export</Ltr> فقط فایل‌سیستم یک کانتینر را در یک لایهٔ تخت
        ذخیره می‌کند. هیچ تاریخچه‌ای از لایه‌ها یا متادیتای ایمیج منتقل نمی‌شود.
        <Ltr>docker import</Ltr> از آن یک ایمیج تک‌لایه می‌سازد. نتیجه کوچک‌تر
        است اما تاریخچه و کش لایه‌ها را از دست می‌دهید.
      </p>

      <h2>مقایسه</h2>
      <table>
        <thead>
          <tr>
            <th>معیار</th>
            <th><Ltr>save/load</Ltr></th>
            <th><Ltr>export/import</Ltr></th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>ورودی</td>
            <td>ایمیج</td>
            <td>کانتینر</td>
          </tr>
          <tr>
            <td>لایه‌ها</td>
            <td>حفظ می‌شوند</td>
            <td>به یک لایه تخت می‌شوند</td>
          </tr>
          <tr>
            <td>تگ و متادیتا</td>
            <td>حفظ می‌شود</td>
            <td>از دست می‌رود</td>
          </tr>
          <tr>
            <td>کاربرد اصلی</td>
            <td>انتقال ایمیج به شبکه بسته</td>
            <td>بیرون کشیدن فایل‌سیستم</td>
          </tr>
        </tbody>
      </table>

      <Callout variant="tip" title="برای انتقال، save/load">
        اگر هدف انتقال یک ایمیج قابل اجرا به محیطی بدون Registry است، همیشه{' '}
        <Ltr>save/load</Ltr> را انتخاب کنید. <Ltr>export/import</Ltr> برای
        انتقال ایمیج مناسب نیست.
      </Callout>

      <Callout variant="warning" title="فایل tar را فشرده کنید">
        فایل‌های <Ltr>save</Ltr> می‌توانند بزرگ باشند. قبل از انتقال، با{' '}
        <Ltr>gzip</Ltr> یا <Ltr>zstd</Ltr> فشرده‌شان کنید تا انتقال سریع‌تر
        شود.
      </Callout>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>save/load</Ltr> ایمیج کامل را منتقل می‌کند و برای محیط بسته انتخاب
        درست است. <Ltr>export/import</Ltr> فقط فایل‌سیستم کانتینر را منتقل
        می‌کند و تاریخچه را از دست می‌دهد. در درس بعد مدیریت فضای دیسک را
        می‌بینیم.
      </p>
    </>
  )
}
