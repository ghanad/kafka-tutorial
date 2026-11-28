import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const inspectOwnership = `# کاربر داخل کانتینر
docker run --rm alpine id

# مالکیت فایل‌ها روی میزبان (UID و GID عددی)
ls -ln ./data

# مالکیت داخل کانتینر
docker run --rm -v "$(pwd)/data:/data" alpine ls -ln /data`

const runAsUser = `# اجرای کانتینر با UID و GID کاربر میزبان
docker run --rm \\
  --user "$(id -u):$(id -g)" \\
  -v "$(pwd)/data:/data" \\
  alpine sh -c 'touch /data/ok && ls -ln /data'`

const fixOwnership = `# تغییر مالکیت داده برای کاربر برنامه
docker run --rm -v app-data:/data alpine chown -R 1000:1000 /data

# بررسی نتیجه
docker run --rm -v app-data:/data alpine ls -ln /data`

export function DockerPermissionsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        یکی از آزاردهنده‌ترین خطاهای Docker، <Ltr>Permission Denied</Ltr> روی
        فایل‌های Volume یا Bind Mount است. ریشهٔ آن معمولاً ساده است: کاربر داخل
        کانتینر با کاربر روی میزبان یکی نیست. در این درس می‌بینیم این اختلاف
        چطور به وجود می‌آید و چطور درست حل می‌شود.
      </p>

      <h2>ریشهٔ مشکل: UID و GID</h2>
      <p>
        لینوکس فایل‌ها را با شناسهٔ عددی کاربر (<Ltr>UID</Ltr>) و گروه (
        <Ltr>GID</Ltr>) می‌شناسد، نه با نام. اگر کانتینر با کاربر{' '}
        <Ltr>root</Ltr> (یعنی <Ltr>UID 0</Ltr>) اجرا شود و فایلی روی{' '}
        <Ltr>Bind Mount</Ltr> بسازد، آن فایل روی میزبان هم مالک{' '}
        <Ltr>root</Ltr> می‌گیرد. کاربر عادی میزبان بعداً نمی‌تواند آن را تغییر
        دهد.
      </p>
      <CodeBlock code={inspectOwnership} language="bash" filename="terminal" />
      <p>
        خروجی <Ltr>ls -ln</Ltr> ستون‌های عددی را نشان می‌دهد. اگر UID داخل
        کانتینر با UID میزبان یکی نباشد، دسترسی نوشتن از بین می‌رود.
      </p>

      <h2>راه‌حل اول: اجرا با کاربر میزبان</h2>
      <p>
        در توسعهٔ محلی ساده‌ترین راه این است که کانتینر را با همان{' '}
        <Ltr>UID</Ltr> و <Ltr>GID</Ltr> کاربر میزبان اجرا کنید. آن‌وقت فایل‌های
        ساخته‌شده مالک درست دارند.
      </p>
      <CodeBlock code={runAsUser} language="bash" filename="terminal" />
      <Callout variant="tip" title="در Dockerfile هم USER تعریف کنید">
        بهتر است ایمیج از قبل کاربر غیر root داشته باشد و با{' '}
        <Ltr>USER app</Ltr> اجرا شود. این هم امن‌تر است و هم مالکیت فایل‌ها را
        قابل پیش‌بینی‌تر می‌کند.
      </Callout>

      <h2>راه‌حل دوم: اصلاح مالکیت داده</h2>
      <p>
        برای Volume نام‌دار، اگر داده از قبل با مالکیت اشتباه ساخته شده، می‌توانید
        یک کانتینر موقت اجرا کنید و مالکیت را تغییر دهید. این کار را یک بار، در
        زمان راه‌اندازی یا migration انجام دهید.
      </p>
      <CodeBlock code={fixOwnership} language="bash" filename="terminal" />

      <h2>جدول تصمیم</h2>
      <table>
        <thead>
          <tr>
            <th>سناریو</th>
            <th>راه‌حل</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>توسعهٔ محلی با Bind Mount</td>
            <td>اجرا با <Ltr>--user $(id -u):$(id -g)</Ltr></td>
          </tr>
          <tr>
            <td>ایمیج تولیدی</td>
            <td>تعریف <Ltr>USER</Ltr> غیر root در Dockerfile</td>
          </tr>
          <tr>
            <td>Volume با مالکیت اشتباه</td>
            <td>اصلاح یک‌باره با <Ltr>chown</Ltr></td>
          </tr>
          <tr>
            <td>جداسازی کامل کاربران</td>
            <td><Ltr>userns-remap</Ltr> یا Rootless Docker</td>
          </tr>
        </tbody>
      </table>

      <DeepDive title="userns-remap، Rootless و مالکیت Volume">
        <DeepDiveSection title="userns-remap">
          <p>
            با فعال کردن <Ltr>userns-remap</Ltr>، کاربر <Ltr>root</Ltr> داخل
            کانتینر به یک کاربر بی‌اختیار روی میزبان نگاشت می‌شود. این کار ریسک
            امنیتی را کم می‌کند، اما UIDهای فایل‌ها را هم تغییر می‌دهد و باید
            در پشتیبان‌گیری و مالکیت داده لحاظ شود.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="Rootless Docker">
          <p>
            در حالت Rootless، کل Daemon با کاربر عادی اجرا می‌شود. این امن‌ترین
            حالت برای توسعه است، اما بعضی قابلیت‌های شبکه و mount محدود می‌شوند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="مقداردهی اولیهٔ Volume">
          <p>
            وقتی یک Volume خالی به مسیری متصل می‌شود که در ایمیج فایل دارد،
            Docker محتوای آن مسیر را با مالکیت همان ایمیج داخل Volume کپی
            می‌کند. اگر ایمیج با کاربر درست ساخته شده باشد، مالکیت اولیه هم درست
            خواهد بود.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>chmod 777:</strong> حل موقت که امنیت را خراب می‌کند.
        </li>
        <li>
          <strong>اجرای همه‌چیز با root:</strong> فایل‌های مالک root روی میزبان.
        </li>
        <li>
          <strong>نادیده گرفتن GID:</strong> نوشتن مشترک گروهی از کار می‌افتد.
        </li>
        <li>
          <strong>تغییر مالکیت در هر بار اجرا:</strong> کندی و ریسک روی دادهٔ
          بزرگ.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        خطای دسترسی از اختلاف <Ltr>UID/GID</Ltr> می‌آید. با اجرای کانتینر
        به‌عنوان کاربر میزبان، تعریف <Ltr>USER</Ltr> در ایمیج و اصلاح یک‌بارهٔ
        مالکیت Volume، مشکل را ریشه‌ای حل کنید؛ نه با <Ltr>chmod 777</Ltr>.
      </p>
    </>
  )
}
