import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const syntaxLine = `# syntax=docker/dockerfile:1

FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
COPY . .
RUN npm run build`

const cacheMounts = `# npm
RUN --mount=type=cache,target=/root/.npm npm ci

# pip
RUN --mount=type=cache,target=/root/.cache/pip pip install -r requirements.txt

# Go
RUN --mount=type=cache,target=/go/pkg/mod go mod download

# apt
RUN --mount=type=cache,target=/var/cache/apt \\
    --mount=type=cache,target=/var/lib/apt \\
    apt-get update && apt-get install -y curl`

const secretMount = `# ساخت با یک فایل رمز
docker build --secret id=npmrc,src=$HOME/.npmrc -t shop-api:1.0 .

# در Dockerfile
RUN --mount=type=secret,id=npmrc \\
    npm ci --userconfig=/run/secrets/npmrc`

const sshMount = `# استفاده از کلید SSH برای کلون کردن مخزن خصوصی
docker build --ssh default -t shop-api:1.0 .

# در Dockerfile
RUN --mount=type=ssh \\
    git clone git@github.com:example/private-lib.git /src/lib`

export function DockerBuildkitContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>BuildKit</Ltr> موتور build جدید Docker است که سریع‌تر، موازی‌تر و
        امن‌تر از builder قدیمی کار می‌کند. مهم‌ترین مزیتش برای نویسندهٔ
        Dockerfile سه mount است: <Ltr>cache</Ltr>، <Ltr>secret</Ltr> و{' '}
        <Ltr>ssh</Ltr>. در این درس هر سه را می‌بینیم.
      </p>

      <h2>فعال‌سازی و syntax</h2>
      <p>
        در Docker مدرن، BuildKit پیش‌فرض است. برای استفاده از قابلیت‌های جدیدتر
        باید نسخهٔ syntax را در ابتدای Dockerfile اعلام کنید. این خط به Builder
        می‌گوید از کدام نسخهٔ frontend استفاده کند.
      </p>
      <CodeBlock code={syntaxLine} language="docker" filename="Dockerfile" />

      <h2>cache mount: کش پایدار بین buildها</h2>
      <p>
        مشکل کش لایه‌ها این است که با تغییر دستور یا والد از بین می‌رود. یک{' '}
        <Ltr>cache mount</Ltr> یک پوشهٔ کش را جدا از لایه‌ها نگه می‌دارد و بین
        buildهای مختلف قابل استفاده است. این کش در ایمیج نهایی وجود ندارد.
      </p>
      <CodeBlock code={cacheMounts} language="docker" filename="Dockerfile" />
      <p>
        برای npm، pip، Go و apt بیشترین اثر را دارد. حتی وقتی{' '}
        <Ltr>package-lock.json</Ltr> عوض شود، بخش زیادی از بسته‌های دانلودشده در
        کش می‌مانند.
      </p>

      <h2>secret mount: رمز بدون ماندن در لایه</h2>
      <p>
        <Ltr>secret mount</Ltr> فایل رمز را فقط در زمان اجرای همان دستور در
        مسیر <Ltr>/run/secrets</Ltr> سوار می‌کند. بعد از پایان دستور، فایل از بین
        می‌رود و در لایه یا تاریخچه ذخیره نمی‌شود.
      </p>
      <CodeBlock code={secretMount} language="docker" filename="Dockerfile" />

      <h2>ssh mount: دسترسی موقت به مخزن خصوصی</h2>
      <p>
        اگر build به یک مخزن خصوصی روی SSH نیاز دارد، کلید را داخل ایمیج کپی
        نکنید. با <Ltr>ssh mount</Ltr> عامل SSH میزبان در زمان build در دسترس
        قرار می‌گیرد و هیچ اثری در ایمیج نمی‌ماند.
      </p>
      <CodeBlock code={sshMount} language="docker" filename="Dockerfile" />

      <h2>مزایای عملی</h2>
      <ul>
        <li>
          <strong>سرعت:</strong> کش وابستگی‌ها بین buildها باقی می‌ماند.
        </li>
        <li>
          <strong>امنیت:</strong> رمز و کلید در لایه‌ها ذخیره نمی‌شوند.
        </li>
        <li>
          <strong>موازی‌سازی:</strong> مرحله‌های مستقل هم‌زمان ساخته می‌شوند.
        </li>
        <li>
          <strong>خروجی متنوع:</strong> می‌توان به‌جای ایمیج، فایل یا OCI
          artifact ساخت.
        </li>
      </ul>

      <Callout variant="warning" title="cache mount را برای دادهٔ حساس استفاده نکنید">
        محتوای <Ltr>cache mount</Ltr> بین buildها باقی می‌ماند. اگر رمز یا دادهٔ
        حساس را داخل پوشهٔ کش بریزید، ممکن است در build بعدی هم دیده شود. رمز را
        فقط با <Ltr>secret mount</Ltr> بدهید.
      </Callout>

      <DeepDive title="mountها در واقع چطور کار می‌کنند؟">
        <DeepDiveSection title="cache mount و لایه‌ها">
          <p>
            <Ltr>cache mount</Ltr> یک volume موقت مخصوص build است که به مسیر
            مشخصی در کانتینر build وصل می‌شود. نوشتن در آن لایهٔ ایمیج را تغییر
            نمی‌دهد؛ به همین دلیل محتوایش در ایمیج نهایی نیست.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="secret mount و tmpfs">
          <p>
            <Ltr>secret mount</Ltr> معمولاً روی یک فایل‌سیستم موقت سوار می‌شود و
            فقط در طول اجرای همان <Ltr>RUN</Ltr> وجود دارد. بعد از دستور، mount
            برداشته می‌شود و فایل باقی نمی‌ماند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="ssh mount و agent">
          <p>
            <Ltr>ssh mount</Ltr> از agent SSH میزبان استفاده می‌کند و سوکت را
            موقتاً در اختیار build می‌گذارد. کلید خصوصی هیچ‌وقت در context یا
            لایه‌ها کپی نمی‌شود.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>کپی فایل .npmrc با COPY:</strong> رمز در لایه می‌ماند.
        </li>
        <li>
          <strong>استفاده از cache mount برای رمز:</strong> ماندگاری ناخواسته.
        </li>
        <li>
          <strong>فراموش کردن خط syntax:</strong> بعضی قابلیت‌ها در دسترس نیستند.
        </li>
        <li>
          <strong>انتظار وجود cache mount در runtime:</strong> این mount فقط
          مخصوص build است.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>BuildKit</Ltr> با <Ltr>cache mount</Ltr> build را سریع و با{' '}
        <Ltr>secret</Ltr> و <Ltr>ssh mount</Ltr> آن را امن می‌کند. این‌ها
        جایگزین درست ARG برای رمزها هستند. در درس بعد می‌بینیم چطور با{' '}
        <Ltr>buildx</Ltr> ایمیج چندمعماری بسازیم.
      </p>
    </>
  )
}
