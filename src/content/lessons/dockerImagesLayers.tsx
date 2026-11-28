import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const inspectImage = `# فهرست ایمیج‌های محلی
docker images

# جزئیات یک ایمیج، از جمله Digest و لایه‌ها
docker inspect nginx:1.27 --format '{{json .RootFS.Layers}}'

# تاریخچهٔ لایه‌ها و دستورهایی که ساخته‌اند
docker history nginx:1.27`

const tagVsDigest = `# دو تگ مختلف می‌توانند به یک ایمیج اشاره کنند
docker pull nginx:1.27
docker pull nginx:latest

# Digest یک شناسهٔ تغییرناپذیر است
docker pull nginx@sha256:0d17b565c37bcbd895e9d92315a05c1c3c9a29f762b011a10c54a66cd53c9b31`

export function DockerImagesLayersContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        ایمیج فقط یک فایل فشرده نیست؛ مجموعه‌ای از لایه‌های فقط‌خواندنی است که با
        هم یک فایل‌سیستم می‌سازند. فهمیدن لایه‌ها کلید فهم کش، اندازهٔ ایمیج و
        امنیت است. در این درس ایمیج، Tag و Digest را از هم جدا می‌کنیم.
      </p>

      <h2>ایمیج چیست؟</h2>
      <p>
        ایمیج یک بستهٔ فقط‌خواندنی است که فایل‌سیستم و پیکربندی لازم برای اجرای
        یک برنامه را دارد. هر دستور در <Ltr>Dockerfile</Ltr> که فایل‌سیستم را
        تغییر دهد، یک لایهٔ جدید می‌سازد. لایه‌ها روی هم سوار می‌شوند و در نهایت
        فایل‌سیستم نهایی را می‌سازند.
      </p>

      <h2>Layer چیست؟</h2>
      <p>
        هر لایه فقط تفاوت با لایهٔ قبلی را نگه می‌دارد. اگر دو ایمیج از یک{' '}
        <Ltr>Base Image</Ltr> مشترک ساخته شوند، لایه‌های پایه بین آن‌ها مشترک
        می‌مانند و فقط یک بار روی دیسک ذخیره می‌شوند. این ویژگی هم فضا ذخیره
        می‌کند و هم دانلود را سریع‌تر می‌کند.
      </p>
      <CodeBlock code={inspectImage} language="bash" filename="terminal" />
      <p>
        <Ltr>docker history</Ltr> نشان می‌دهد هر لایه با چه دستوری ساخته شده و
        چقدر فضا گرفته است. این ابزار برای پیدا کردن لایه‌های سنگین یا دستورهای
        ناخواسته بسیار مفید است.
      </p>

      <h2>Tag و Digest</h2>
      <p>
        <Ltr>Tag</Ltr> یک برچسب خوانا برای انسان است، مثل <Ltr>nginx:1.27</Ltr>{' '}
        یا <Ltr>nginx:latest</Ltr>. اما تگ تغییرپذیر است: نگه‌دارندهٔ ایمیج
        می‌تواند همان تگ را به ایمیج دیگری منتقل کند. <Ltr>Digest</Ltr> یک
        شناسهٔ رمزنگاری‌شده و تغییرناپذیر است که دقیقاً به یک نسخهٔ مشخص اشاره
        می‌کند.
      </p>
      <CodeBlock code={tagVsDigest} language="bash" filename="terminal" />
      <p>
        برای محیط تولید، پین کردن به Digest مطمئن‌ترین راه است، چون تضمین می‌کند
        همان بایتی را اجرا می‌کنید که تست کرده‌اید. تگ برای خوانایی خوب است، اما
        تنها به آن تکیه نکنید.
      </p>

      <Callout variant="warning" title="latest یک تگ است، نه یک نسخه">
        <Ltr>latest</Ltr> به معنی «جدیدترین» نیست و تضمینی برای پایداری ندارد.
        حتی می‌تواند به نسخهٔ قدیمی اشاره کند. برای تولید از تگ نسخه‌دار یا
        Digest استفاده کنید.
      </Callout>

      <h2>جمع‌بندی</h2>
      <p>
        ایمیج مجموعه‌ای از لایه‌های فقط‌خواندنی است که فضا را به اشتراک
        می‌گذارند. <Ltr>Tag</Ltr> برای خوانایی و <Ltr>Digest</Ltr> برای
        تغییرناپذیری است. در درس بعد می‌بینیم این ایمیج‌ها از کجا می‌آیند و
        Registry چه نقشی دارد.
      </p>
    </>
  )
}
