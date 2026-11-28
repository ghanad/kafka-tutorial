import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const driverInfo = `# درایور فعال و فضای مصرفی
docker info | grep -i "storage driver"
docker system df -v

# لایه‌های یک ایمیج
docker history nginx:1.27`

const overlayLayout = `# ساختار پوشهٔ overlay2 روی میزبان (نمونه)
/var/lib/docker/overlay2/
  <layer-id>/
    diff/     # فایل‌های همان لایه
    link      # شناسهٔ کوتاه لایه
    lower     # لایه‌های زیرین
    work/     # پوشهٔ کاری overlay
    merged/   # نمای نهایی برای کانتینر`

export function DockerStorageDriversContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        تا اینجا از لایه‌ها و Volume حرف زدیم، اما Docker این لایه‌ها را چطور روی
        دیسک کنار هم می‌گذارد؟ این کار با <Ltr>Storage Driver</Ltr> انجام
        می‌شود. در این درس می‌بینیم <Ltr>overlay2</Ltr> چطور یک فایل‌سیستم
        یکپارچه از چند لایه می‌سازد و چه اثری بر کارایی و فضای دیسک دارد.
      </p>

      <h2>Storage Driver چیست؟</h2>
      <p>
        <Ltr>Storage Driver</Ltr> مسئول مدیریت لایه‌های ایمیج و لایهٔ قابل نوشتن
        کانتینر است. در بیشتر نصب‌های امروزی لینوکس، درایور پیش‌فرض{' '}
        <Ltr>overlay2</Ltr> است. این درایور بر پایهٔ <Ltr>OverlayFS</Ltr> هستهٔ
        لینوکس کار می‌کند.
      </p>
      <CodeBlock code={driverInfo} language="bash" filename="terminal" />

      <h2>overlay2 چطور کار می‌کند؟</h2>
      <p>
        <Ltr>overlay2</Ltr> چند پوشهٔ <Ltr>lowerdir</Ltr> (لایه‌های فقط‌خواندنی)
        و یک <Ltr>upperdir</Ltr> (لایهٔ قابل نوشتن) را روی هم سوار می‌کند و یک
        نمای واحد به نام <Ltr>merged</Ltr> به کانتینر می‌دهد. کانتینر فقط{' '}
        <Ltr>merged</Ltr> را می‌بیند.
      </p>
      <CodeBlock code={overlayLayout} language="text" filename="ساختار overlay2" />

      <h2>Copy-up</h2>
      <p>
        وقتی کانتینر فایلی را تغییر می‌دهد که از لایهٔ پایین آمده، <Ltr>overlay2</Ltr>{' '}
        اول یک کپی از آن فایل را به لایهٔ بالایی می‌آورد و بعد تغییر را اعمال
        می‌کند. این رفتار همان <Ltr>Copy-on-Write</Ltr> است. برای فایل‌های کوچک
        سریع است، اما نوشتن زیاد روی لایهٔ قابل نوشتن کند و پرهزینه می‌شود.
      </p>
      <Callout variant="info" title="چرا نوشتن در Volume سریع‌تر است؟">
        <Ltr>Volume</Ltr> مستقیم روی فایل‌سیستم میزبان mount می‌شود و از لایهٔ
        overlay و copy-up عبور نمی‌کند. برای پایگاه‌داده و فایل‌های پرنوشت، این
        تفاوت محسوس است.
      </Callout>

      <h2>محدودیت‌ها</h2>
      <ul>
        <li>
          <strong>حذف فایل فضای لایهٔ پایین را آزاد نمی‌کند:</strong> فقط یک
          نشانهٔ حذف ثبت می‌شود.
        </li>
        <li>
          <strong>تعداد زیاد لایه:</strong> هر لایه سربار کوچکی دارد؛ لایه‌های
          بی‌شمار build را کند می‌کنند.
        </li>
        <li>
          <strong>نوشتن تصادفی در لایهٔ قابل نوشتن:</strong> کندتر از نوشتن مستقیم
          روی دیسک.
        </li>
      </ul>

      <h2>درایورهای دیگر</h2>
      <table>
        <thead>
          <tr>
            <th>درایور</th>
            <th>وضعیت</th>
            <th>نکته</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>overlay2</Ltr></td>
            <td>پیش‌فرض</td>
            <td>سریع و پایدار روی بیشتر فایل‌سیستم‌ها</td>
          </tr>
          <tr>
            <td><Ltr>btrfs</Ltr></td>
            <td>پشتیبانی‌شده</td>
            <td>نیازمند فایل‌سیستم btrfs</td>
          </tr>
          <tr>
            <td><Ltr>zfs</Ltr></td>
            <td>پشتیبانی‌شده</td>
            <td>مناسب سیستم‌هایی که zfs دارند</td>
          </tr>
          <tr>
            <td><Ltr>vfs</Ltr></td>
            <td>آخرین راه‌حل</td>
            <td>بدون اشتراک لایه؛ کند و پرحجم</td>
          </tr>
        </tbody>
      </table>

      <DeepDive title="lowerdir، upperdir و رفتار حذف در overlay2">
        <DeepDiveSection title="whiteout">
          <p>
            وقتی فایلی از لایهٔ پایین حذف می‌شود، <Ltr>overlay2</Ltr> یک فایل
            ویژهٔ <Ltr>whiteout</Ltr> در لایهٔ بالایی می‌سازد. این فایل به overlay
            می‌گوید فایل پایین را نشان نده. خود فایل اصلی در لایهٔ پایین دست‌نخورده
            می‌ماند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="اشتراک لایه بین کانتینرها">
          <p>
            چند کانتینر از یک ایمیج، لایه‌های پایین را مشترک استفاده می‌کنند و
            هرکدام فقط لایهٔ قابل نوشتن جدا دارند. به همین دلیل اجرای ده کانتینر
            از یک ایمیج به‌اندازهٔ ده کپی کامل فضا نمی‌گیرد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="انتخاب درایور">
          <p>
            در بیشتر موارد درایور پیش‌فرض را تغییر ندهید. تغییر درایور روی یک
            سیستم در حال استفاده می‌تواند ایمیج‌ها و کانتینرها را از دسترس خارج
            کند و نیاز به پاک‌سازی و بازسازی دارد.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>تغییر درایور بدون برنامه:</strong> از دست رفتن ایمیج‌های محلی.
        </li>
        <li>
          <strong>نوشتن دادهٔ پایدار در لایهٔ overlay:</strong> کندی و ناپایداری.
        </li>
        <li>
          <strong>ساخت لایه‌های بی‌شمار:</strong> کند شدن build و pull.
        </li>
        <li>
          <strong>انتظار آزاد شدن فضا با حذف فایل در لایهٔ بعدی:</strong> فضای
          ایمیج کوچک نمی‌شود.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>overlay2</Ltr> لایه‌ها را با <Ltr>OverlayFS</Ltr> روی هم سوار می‌کند
        و با <Ltr>Copy-on-Write</Ltr> تغییرها را جدا نگه می‌دارد. این طراحی
        اشتراک فضا و راه‌اندازی سریع می‌دهد، اما برای دادهٔ پرنوشت باید از{' '}
        <Ltr>Volume</Ltr> استفاده کرد.
      </p>
    </>
  )
}
