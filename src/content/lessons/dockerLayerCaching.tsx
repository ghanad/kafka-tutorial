import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const badOrder = `FROM node:20-alpine
WORKDIR /app

# کل کد کپی می‌شود؛ هر تغییر کوچک این لایه را عوض می‌کند
COPY . .

# نصب وابستگی‌ها بعد از کپی کد
RUN npm ci

CMD ["node", "server.js"]`

const goodOrder = `FROM node:20-alpine
WORKDIR /app

# فقط مانیفست‌ها؛ کم‌تغییر
COPY package.json package-lock.json ./
RUN npm ci

# کد برنامه؛ پرتغییر
COPY . .

CMD ["node", "server.js"]`

const cacheControls = `# نادیده گرفتن کل کش
docker build --no-cache -t shop-api:1.0 .

# گرفتن نسخهٔ تازهٔ ایمیج پایه
docker build --pull -t shop-api:1.0 .

# استفاده از کش یک ایمیج دیگر (مثلاً از registry در CI)
docker build \\
  --cache-from registry.example.com/shop-api:cache \\
  -t shop-api:1.0 .`

export function DockerLayerCachingContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        چرا بعضی buildها چند ثانیه‌ای تمام می‌شوند و بعضی چند دقیقه طول
        می‌کشند؟ پاسخ معمولاً در کش لایه‌هاست. Docker هر لایه را با یک کلید
        شناسایی می‌کند و اگر همان کلید را دیده باشد، از کش استفاده می‌کند. در
        این درس می‌بینیم کش چه زمانی می‌شکند و چطور ترتیب دستورها را برای بیشترین
        استفاده از کش بچینیم.
      </p>

      <h2>کش چگونه کار می‌کند؟</h2>
      <p>
        Builder برای هر دستور یک کلید کش می‌سازد. این کلید از لایهٔ والد، متن
        دستور و در مورد <Ltr>COPY</Ltr> و <Ltr>ADD</Ltr> از محتوای فایل‌های
        کپی‌شده ساخته می‌شود. اگر کلید پیدا شود، لایه از کش می‌آید و دستور اجرا
        نمی‌شود.
      </p>
      <p>
        نکتهٔ کلیدی این است که کش زنجیره‌ای است: وقتی یک لایه عوض شود، همهٔ
        لایه‌های بعدی هم کلید جدید می‌گیرند و کش‌شان می‌شکند.
      </p>

      <h2>شکستن کش با ترتیب اشتباه</h2>
      <CodeBlock code={badOrder} language="docker" filename="Dockerfile" />
      <p>
        در این نسخه، <Ltr>COPY . .</Ltr> قبل از نصب وابستگی‌هاست. با هر تغییر
        در یک فایل کد، لایهٔ <Ltr>COPY</Ltr> عوض می‌شود و در نتیجه{' '}
        <Ltr>npm ci</Ltr> هم دوباره اجرا می‌شود؛ حتی اگر هیچ وابستگی‌ای تغییر
        نکرده باشد.
      </p>

      <h2>ترتیب بهینه</h2>
      <CodeBlock code={goodOrder} language="docker" filename="Dockerfile" />
      <p>
        حالا فقط مانیفست‌ها اول کپی می‌شوند. تغییر کد برنامه لایهٔ{' '}
        <Ltr>npm ci</Ltr> را دست نمی‌زند و نصب وابستگی‌ها از کش می‌آید. قاعدهٔ
        کلی ساده است: <strong>چیزهای کم‌تغییر را بالا، چیزهای پرتغییر را پایین</strong>.
      </p>

      <h2>کنترل دستی کش</h2>
      <CodeBlock code={cacheControls} language="bash" filename="terminal" />
      <p>
        <Ltr>--no-cache</Ltr> برای وقتی است که به نتیجهٔ تازه و بدون کش نیاز
        دارید. <Ltr>--pull</Ltr> ایمیج پایه را دوباره می‌گیرد. و{' '}
        <Ltr>--cache-from</Ltr> اجازه می‌دهد کش را از یک ایمیج دیگر، مثلاً
        ساختهٔ build قبلی در CI، وارد کنید.
      </p>

      <h2>کش در CI</h2>
      <p>
        در CI هر job معمولاً روی ماشین تازه اجرا می‌شود و کش محلی وجود ندارد.
        برای همین از <Ltr>--cache-from</Ltr> یا <Ltr>cache mount</Ltr> استفاده
        می‌کنیم تا لایه‌های سنگین مثل نصب وابستگی‌ها بین اجراها منتقل شوند.
      </p>

      <Callout variant="warning" title="کش امن نیست، فقط سریع است">
        کش لایه‌ها محتوای دستورهای قبلی را نگه می‌دارد. اگر رمزی در یک لایه
        نوشته شده باشد، حتی با پاک کردن آن در لایهٔ بعد، در کش و تاریخچه باقی
        می‌ماند. رمز را هرگز در <Ltr>RUN</Ltr> یا <Ltr>ARG</Ltr> نگذارید.
      </Callout>

      <DeepDive title="کلید کش دقیقاً از چه ساخته می‌شود؟">
        <DeepDiveSection title="دستور و والد">
          <p>
            برای دستورهای ساده مثل <Ltr>RUN</Ltr>، کلید از متن دقیق دستور و
            Digest لایهٔ والد ساخته می‌شود. حتی یک فاصلهٔ اضافه در دستور می‌تواند
            کلید را عوض کند و کش را بشکند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="محتوای فایل‌ها در COPY">
          <p>
            برای <Ltr>COPY</Ltr> و <Ltr>ADD</Ltr>، Builder محتوای فایل‌ها و
            متادیتای لازم را در کلید لحاظ می‌کند. زمان تغییر فایل به‌تنهایی معمولاً
            مهم نیست، اما محتوا و مسیر مهم است.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="ARG و کش">
          <p>
            اگر یک <Ltr>ARG</Ltr> در دستور استفاده شود، مقدارش بخشی از کلید کش
            می‌شود. این یعنی تغییر مقدار ARG می‌تواند کش را بشکند. برای همین
            ARGهایی که هر بار عوض می‌شوند (مثل شمارهٔ build) را در دستورهای
            سنگین استفاده نکنید.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>COPY . . در ابتدا:</strong> شکستن کش وابستگی‌ها با هر تغییر
          کد.
        </li>
        <li>
          <strong>نبود .dockerignore:</strong> تغییر فایل‌های بی‌ربط مثل لاگ، کش{' '}
          <Ltr>COPY</Ltr> را می‌شکند.
        </li>
        <li>
          <strong>گذاشتن ARG متغیر در دستور سنگین:</strong> کش بی‌دلیل از بین
          می‌رود.
        </li>
        <li>
          <strong>تکیه بر کش به‌جای بازتولیدپذیری:</strong> build باید بدون کش هم
          نتیجهٔ درست بدهد.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        کش لایه‌ها بر اساس دستور، والد و محتوای فایل‌ها ساخته می‌شود و با اولین
        تغییر، لایه‌های بعدی هم از نو ساخته می‌شوند. ترتیب درست دستورها و یک{' '}
        <Ltr>.dockerignore</Ltr> خوب بیشترین اثر را دارند. در درس بعد می‌بینیم
        چطور با <Ltr>multi-stage</Ltr> ایمیج نهایی را کوچک و امن نگه داریم.
      </p>
    </>
  )
}
