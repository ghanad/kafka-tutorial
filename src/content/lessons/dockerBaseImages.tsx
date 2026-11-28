import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const baseExamples = `# ایمیج کامل: همهٔ ابزارها هست، اما بزرگ است
FROM debian:12

# Alpine: کوچک، مبتنی بر musl
FROM alpine:3.20

# slim: همان توزیع، بدون بسته‌های اضافه
FROM python:3.12-slim

# distroless: فقط runtime زبان، بدون شل و پکیج‌منیجر
FROM gcr.io/distroless/python3-debian12

# scratch: خالی؛ فقط باینری استاتیک
FROM scratch`

const alpineExample = `FROM alpine:3.20

# apk پکیج‌منیجر Alpine است
RUN apk add --no-cache ca-certificates curl

CMD ["sh"]`

export function DockerBaseImagesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        انتخاب <Ltr>Base Image</Ltr> یکی از مهم‌ترین تصمیم‌های Dockerfile است. این
        انتخاب اندازهٔ ایمیج، سطح حمله، سازگاری کتابخانه‌ها و حتی سرعت build را
        تعیین می‌کند. در این درس چهار خانوادهٔ رایج را با مزایا و معایبشان
        مقایسه می‌کنیم.
      </p>

      <h2>چهار خانوادهٔ اصلی</h2>
      <table>
        <thead>
          <tr>
            <th>خانواده</th>
            <th>مزیت</th>
            <th>هزینه</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>alpine</Ltr></td>
            <td>بسیار کوچک، مناسب باینری‌های استاتیک</td>
            <td><Ltr>musl</Ltr> به‌جای <Ltr>glibc</Ltr>، ابزار کم</td>
          </tr>
          <tr>
            <td><Ltr>slim</Ltr></td>
            <td>سازگاری کامل با توزیع، حجم کمتر از نسخهٔ کامل</td>
            <td>بزرگ‌تر از Alpine</td>
          </tr>
          <tr>
            <td><Ltr>distroless</Ltr></td>
            <td>سطح حملهٔ کم، بدون شل و پکیج‌منیجر</td>
            <td>دیباگ سخت‌تر، محدود به زبان‌های پشتیبانی‌شده</td>
          </tr>
          <tr>
            <td><Ltr>scratch</Ltr></td>
            <td>کوچک‌ترین حالت ممکن</td>
            <td>هیچ چیزی ندارد؛ فقط باینری استاتیک</td>
          </tr>
        </tbody>
      </table>
      <CodeBlock code={baseExamples} language="docker" filename="Dockerfile" />

      <h2>Alpine و تفاوت musl</h2>
      <p>
        Alpine یک توزیع مینیمال با <Ltr>musl libc</Ltr> است، نه <Ltr>glibc</Ltr>.
        بیشتر برنامه‌ها کار می‌کنند، اما بعضی کتابخانه‌های باینری که به{' '}
        <Ltr>glibc</Ltr> وابسته‌اند روی Alpine اجرا نمی‌شوند. اگر برنامه‌تان
        باینری از پیش کامپایل‌شده دارد، این تفاوت را جدی بگیرید.
      </p>
      <CodeBlock code={alpineExample} language="docker" filename="Dockerfile" />
      <p>
        Alpine با <Ltr>apk</Ltr> مدیریت می‌شود و بسته‌هایش کوچک‌اند. اما چون
        جامعهٔ کوچک‌تری دارد، ممکن است بعضی بسته‌ها یا نسخه‌ها دیرتر به‌روز شوند.
      </p>

      <h2>Slim: سازگاری با حجم کمتر</h2>
      <p>
        ایمیج‌های <Ltr>slim</Ltr> همان توزیع اصلی‌اند اما بسته‌های اضافه مثل
        مستندات و ابزارهای توسعه حذف شده‌اند. برای Python و Node گزینهٔ متعادلی
        هستند: سازگاری کامل با <Ltr>glibc</Ltr> و حجم کمتر از نسخهٔ کامل.
      </p>

      <h2>Distroless: فقط چیزی که لازم است</h2>
      <p>
        ایمیج‌های <Ltr>distroless</Ltr> شل، پکیج‌منیجر و ابزارهای عمومی ندارند و
        فقط runtime زبان و کتابخانه‌های لازم را دارند. این یعنی مهاجم حتی اگر
        وارد کانتینر شود، ابزار کمی برای استفاده دارد. در عوض دیباگ سخت‌تر
        می‌شود و باید از ابزارهای بیرونی مثل <Ltr>docker debug</Ltr> استفاده
        کنید.
      </p>

      <h2>Scratch: نقطهٔ صفر</h2>
      <p>
        <Ltr>scratch</Ltr> یک ایمیج کاملاً خالی است. فقط برای باینری‌های استاتیک
        (مثلاً Go با <Ltr>CGO_ENABLED=0</Ltr>) یا برنامه‌هایی که همهٔ وابستگی‌ها
        را با خود دارند مناسب است. هیچ شل، هیچ CA certificate و هیچ timezone
        پیش‌فرضی وجود ندارد.
      </p>

      <Callout variant="warning" title="کوچک‌تر همیشه امن‌تر نیست">
        Alpine کوچک است، اما اگر مجبور شوید برای سازگاری بسته‌های زیادی نصب کنید
        یا نسخهٔ قدیمی نگه دارید، ممکن است سطح حمله از یک ایمیج{' '}
        <Ltr>slim</Ltr> به‌روز بیشتر شود. معیار نهایی ترکیب اندازه، سازگاری و
        سرعت وصله‌پذیری است.
      </Callout>

      <DeepDive title="glibc، musl و پیامدهای عملی">
        <DeepDiveSection title="تفاوت کتابخانهٔ C">
          <p>
            <Ltr>glibc</Ltr> کتابخانهٔ استاندارد بیشتر توزیع‌هاست و{' '}
            <Ltr>musl</Ltr> پیاده‌سازی سبک‌تری است. باینری‌هایی که به‌صورت داینامیک
            به <Ltr>glibc</Ltr> لینک شده‌اند روی Alpine اجرا نمی‌شوند. راه‌حل:
            باینری استاتیک بسازید یا از ایمیج <Ltr>slim</Ltr> استفاده کنید.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="DNS و رفتارهای ظریف">
          <p>
            تفاوت‌های <Ltr>musl</Ltr> و <Ltr>glibc</Ltr> فقط در لینک نیست؛ در
            رفتار resolver و بعضی توابع هم دیده می‌شود. اگر برنامه‌ای دارید که
            به رفتار خاص <Ltr>glibc</Ltr> وابسته است، Alpine می‌تواند دردسر
            بسازد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="سطح حمله">
          <p>
            هر بستهٔ اضافه یک سطح حملهٔ جدید است. <Ltr>distroless</Ltr> و{' '}
            <Ltr>scratch</Ltr> کمترین سطح را دارند، اما دیباگ و نگه‌داری سخت‌تری
            می‌خواهند. انتخاب باید بر اساس تیم و محیط عملیاتی باشد، نه فقط عدد
            حجم.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>معیار انتخاب</h2>
      <ul>
        <li>
          <strong>زبان و وابستگی‌ها:</strong> باینری استاتیک یا وابسته به{' '}
          <Ltr>glibc</Ltr>؟
        </li>
        <li>
          <strong>نیاز به دیباگ:</strong> اگر تیم به شل و ابزار نیاز دارد،{' '}
          <Ltr>distroless</Ltr> را با ابزارهای بیرونی جبران کنید.
        </li>
        <li>
          <strong>سرعت وصله:</strong> ایمیج پایه‌ای انتخاب کنید که به‌روزرسانی
          امنیتی منظم دارد.
        </li>
        <li>
          <strong>اندازه:</strong> کوچک‌تر بهتر است، اما نه به قیمت سازگاری یا
          نگه‌داری.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>alpine</Ltr> برای کوچکی، <Ltr>slim</Ltr> برای سازگاری،{' '}
        <Ltr>distroless</Ltr> برای امنیت و <Ltr>scratch</Ltr> برای باینری‌های
        کاملاً استاتیک مناسب‌اند. انتخاب پایه را آگاهانه و بر اساس نیاز واقعی
        انجام دهید. در درس بعد تفاوت <Ltr>ARG</Ltr> و <Ltr>ENV</Ltr> را عمیق‌تر
        بررسی می‌کنیم.
      </p>
    </>
  )
}
