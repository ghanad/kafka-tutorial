import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const buildCommand = `# نقطه، همان build context است
docker build -t shop-api:1.0 .

# حجم context را قبل از build ببینید
du -sh .

# فقط فایل‌های ردیابی‌شدهٔ git را بفرستید
git ls-files | wc -l`

const dockerignore = `.git
.gitignore
node_modules
dist
coverage
*.log
.env
.env.*
Dockerfile*
docker-compose*.yml
README.md`

const customContext = `# Dockerfile در مسیر دیگری است
docker build -f docker/Dockerfile.prod -t shop-api:1.0 .

# context را از یک زیرپوشه بگیرید
docker build -f Dockerfile -t shop-api:1.0 ./services/api

# context از یک مخزن git
docker build -t shop-api:1.0 https://github.com/example/shop.git#main`

export function DockerBuildContextContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        وقتی <Ltr>docker build .</Ltr> می‌نویسید، آن نقطه فقط «اینجا» نیست؛
        اعلام می‌کند چه پوشه‌ای به Builder فرستاده شود. این پوشه{' '}
        <Ltr>Build Context</Ltr> نام دارد و اندازه و محتوایش روی سرعت، امنیت و
        حتی صحت build اثر می‌گذارد.
      </p>

      <h2>Build Context چیست؟</h2>
      <p>
        <Ltr>Build Context</Ltr> مجموعهٔ فایل‌هایی است که Builder می‌تواند در
        دستورهای <Ltr>COPY</Ltr> و <Ltr>ADD</Ltr> ببیند. هر چیزی بیرون از این
        مجموعه قابل کپی نیست. در build کلاسیک، کل context به Daemon فرستاده
        می‌شود؛ حتی فایل‌هایی که هیچ‌وقت کپی نمی‌شوند.
      </p>
      <CodeBlock code={buildCommand} language="bash" filename="terminal" />
      <p>
        اگر پوشهٔ پروژه شامل <Ltr>node_modules</Ltr>، پوشهٔ <Ltr>.git</Ltr> یا
        فایل‌های لاگ بزرگ باشد، این حجم بی‌فایده منتقل می‌شود و build کندتر
        می‌شود.
      </p>

      <h2>فایل .dockerignore</h2>
      <p>
        <Ltr>.dockerignore</Ltr> مثل <Ltr>.gitignore</Ltr> است: فایل‌ها و
        پوشه‌هایی را که نباید وارد context شوند مشخص می‌کند. این فایل هم سرعت
        build را بالا می‌برد، هم از ورود دادهٔ حساس جلوگیری می‌کند و هم باعث
        می‌شود کش <Ltr>COPY</Ltr> با تغییر فایل‌های بی‌ربط نشکند.
      </p>
      <CodeBlock code={dockerignore} language="text" filename=".dockerignore" />
      <p>
        الگوها از <Ltr>!</Ltr> برای استثنا کردن هم پشتیبانی می‌کنند؛ مثلاً{' '}
        <Ltr>*.md</Ltr> را نادیده بگیرید و بعد <Ltr>!README.md</Ltr> را برگردانید.
      </p>

      <h2>Dockerfile در مسیر دیگر</h2>
      <p>
        با <Ltr>-f</Ltr> می‌توانید فایل Dockerfile را جدا از context انتخاب
        کنید. این کار برای نگه‌داری چند Dockerfile در یک پوشهٔ <Ltr>docker/</Ltr>{' '}
        رایج است. دقت کنید که context همچنان همان مسیر انتهایی است.
      </p>
      <CodeBlock code={customContext} language="bash" filename="terminal" />

      <Callout variant="warning" title="context بزرگ یعنی رمز لو می‌رود">
        اگر فایل <Ltr>.env</Ltr> یا کلید SSH داخل context باشد و یک{' '}
        <Ltr>COPY . .</Ltr> سهل‌انگارانه بزنید، آن فایل وارد ایمیج می‌شود. حتی
        اگر بعداً حذفش کنید، در لایهٔ قبلی باقی می‌ماند.
      </Callout>

      <DeepDive title="BuildKit با context چه می‌کند؟">
        <DeepDiveSection title="بارگذاری تنبل">
          <p>
            BuildKit به‌جای فرستادن یک‌جای کل context، فایل‌ها را بر اساس نیاز
            دستورهای Dockerfile درخواست می‌کند. این کار build را سریع‌تر می‌کند،
            اما <Ltr>.dockerignore</Ltr> همچنان مهم است؛ چون تعیین می‌کند چه
            فایل‌هایی اصلاً قابل درخواست نباشند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="context در CI">
          <p>
            در CI معمولاً context همان checkout مخزن است. اگر مخزن بزرگ باشد یا
            فایل‌های تولیدشده داخل آن باشد، بدون <Ltr>.dockerignore</Ltr> هر
            build هزینهٔ انتقال زیادی دارد. یک <Ltr>.dockerignore</Ltr> خوب
            بخشی از بهینه‌سازی pipeline است.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="context و امنیت">
          <p>
            هر فایلی که در context باشد، حتی اگر کپی نشود، در اصل به Builder
            رسیده است. در محیط‌های حساس، context را کوچک و کنترل‌شده نگه دارید و
            رمزها را با <Ltr>secret mount</Ltr> بدهید، نه با فایل داخل پوشه.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>نداشتن .dockerignore:</strong> انتقال <Ltr>.git</Ltr> و{' '}
          <Ltr>node_modules</Ltr> در هر build.
        </li>
        <li>
          <strong>استفاده از context ریشهٔ پروژه برای یک سرویس کوچک:</strong> کل
          مخزن فرستاده می‌شود.
        </li>
        <li>
          <strong>کپی کردن فایل‌های محلی مثل .env:</strong> ورود ناخواستهٔ رمز
          به ایمیج.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>Build Context</Ltr> همان پوشه‌ای است که به Builder می‌دهید و{' '}
        <Ltr>.dockerignore</Ltr> کنترل می‌کند چه چیزی داخلش باشد. context کوچک
        یعنی build سریع‌تر، کش پایدارتر و امنیت بیشتر. در درس بعد می‌بینیم همین
        ترتیب و محتوای context چگونه کش لایه‌ها را می‌سازد یا می‌شکند.
      </p>
    </>
  )
}
