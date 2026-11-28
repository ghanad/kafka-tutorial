import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const buildxBasics = `# ساخت یک builder جدید با پشتیبانی چندمعماری
docker buildx create --name multiarch --use

# بررسی builder فعال
docker buildx ls

# build معمولی با buildx
docker buildx build -t shop-api:1.0 .`

const multiArch = `# ساخت هم‌زمان برای amd64 و arm64 و push به registry
docker buildx build \\
  --platform linux/amd64,linux/arm64 \\
  -t registry.example.com/shop-api:1.0 \\
  --push .`

const outputs = `# ذخیرهٔ خروجی به‌صورت فایل‌های محلی
docker buildx build --output type=local,dest=./out .

# ساخت یک ایمیج OCI بدون بارگذاری در Docker محلی
docker buildx build --output type=oci,dest=shop-api.tar .

# بارگذاری در Docker محلی (فقط یک معماری)
docker buildx build --load -t shop-api:1.0 .`

const inspectManifest = `# دیدن manifest چندمعماری
docker buildx imagetools inspect registry.example.com/shop-api:1.0`

export function DockerBuildxContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        اگر روی لپ‌تاپ Apple Silicon کار می‌کنید و سرور <Ltr>amd64</Ltr> است، یک
        ایمیج تک‌معماری کافی نیست. <Ltr>buildx</Ltr> ابزار رسمی Docker برای
        ساخت ایمیج چندمعماری و خروجی‌های متنوع است. در این درس آن را عملی
        می‌بینیم.
      </p>

      <h2>buildx چیست؟</h2>
      <p>
        <Ltr>buildx</Ltr> یک CLI روی <Ltr>BuildKit</Ltr> است که builderهای
        مستقل و قابلیت ساخت چندمعماری را اضافه می‌کند. با آن می‌توانید یک
        builder بسازید، انتخاب کنید و build را روی آن اجرا کنید.
      </p>
      <CodeBlock code={buildxBasics} language="bash" filename="terminal" />

      <h2>ساخت چندمعماری</h2>
      <p>
        با <Ltr>--platform</Ltr> می‌توانید چند معماری را در یک دستور بسازید.
        نتیجه به‌صورت یک manifest چندمعماری در registry ذخیره می‌شود و هر کلاینت
        نسخهٔ مناسب خودش را می‌گیرد.
      </p>
      <CodeBlock code={multiArch} language="bash" filename="terminal" />
      <p>
        برای چندمعماری معمولاً باید خروجی را <Ltr>--push</Ltr> کنید؛ چون Docker
        محلی نمی‌تواند چند ایمیج با یک تگ را هم‌زمان نگه دارد.
      </p>

      <h2>نقش QEMU</h2>
      <p>
        اگر معماری میزبان با معماری هدف فرق کند، BuildKit از <Ltr>QEMU</Ltr>{' '}
        برای اجرای دستورهای معماری دیگر استفاده می‌کند. این کار راحت است اما
        کندتر از build بومی است. برای buildهای سنگین، runner بومی هر معماری
        بهتر است.
      </p>

      <h2>خروجی‌های مختلف</h2>
      <p>
        <Ltr>buildx</Ltr> فقط ایمیج نمی‌سازد؛ می‌تواند خروجی محلی، آرشیو{' '}
        <Ltr>OCI</Ltr> یا نتیجهٔ تست تولید کند.
      </p>
      <CodeBlock code={outputs} language="bash" filename="terminal" />

      <h2>بررسی manifest</h2>
      <CodeBlock code={inspectManifest} language="bash" filename="terminal" />
      <p>
        خروجی این دستور نشان می‌دهد manifest شامل کدام معماری‌هاست و هر کدام چه
        Digest دارند. این ابزار برای بررسی انتشار چندمعماری ضروری است.
      </p>

      <Callout variant="warning" title="--load و چندمعماری با هم نمی‌سازند">
        <Ltr>--load</Ltr> فقط یک ایمیج را در Docker محلی بارگذاری می‌کند. برای
        چندمعماری از <Ltr>--push</Ltr> یا خروجی <Ltr>oci</Ltr> استفاده کنید.
      </Callout>

      <DeepDive title="manifest list و provenance">
        <DeepDiveSection title="manifest list چیست؟">
          <p>
            یک تگ مثل <Ltr>shop-api:1.0</Ltr> می‌تواند به یک manifest list اشاره
            کند که برای هر معماری یک manifest جدا دارد. کلاینت بر اساس معماری
            خودش manifest درست را انتخاب می‌کند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="provenance و SBOM">
          <p>
            BuildKit می‌تواند همراه ایمیج، اطلاعات provenance (چه کسی، چه زمانی،
            از چه منبعی) و SBOM تولید کند. این داده‌ها برای زنجیرهٔ تأمین و
            بازرسی امنیتی مهم‌اند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="کش چندمعماری">
          <p>
            می‌توانید builder را با <Ltr>--driver docker-container</Ltr> بسازید
            تا کش مستقل داشته باشد. کش بین معماری‌ها مشترک نیست، اما می‌توان آن
            را در registry ذخیره و بین اجراها بازاستفاده کرد.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>build بدون builder مناسب:</strong> بعضی قابلیت‌ها در دسترس
          نیستند.
        </li>
        <li>
          <strong>استفاده از --load برای چندمعماری:</strong> فقط یک معماری
          بارگذاری می‌شود.
        </li>
        <li>
          <strong>تکیه بر QEMU برای build سنگین:</strong> زمان build چند برابر
          می‌شود.
        </li>
        <li>
          <strong>فراموش کردن push manifest:</strong> کاربران نسخهٔ درست را
          نمی‌گیرند.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>buildx</Ltr> ساخت چندمعماری، خروجی متنوع و بررسی manifest را ممکن
        می‌کند. برای انتشار ایمیج‌های قابل استفاده روی سرور و لپ‌تاپ، این ابزار
        استاندارد امروز است. در درس بعد استراتژی تگ‌گذاری و نسخه‌بندی را کامل
        می‌کنیم.
      </p>
    </>
  )
}
