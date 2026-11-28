import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const minimalDockerfile = `FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "server.js"]`

const runCleanup = `# بد: دو لایه و کش پکیج در ایمیج می‌ماند
RUN apt-get update
RUN apt-get install -y curl

# خوب: یک لایه و پاک‌سازی در همان دستور
RUN apt-get update \\
    && apt-get install -y --no-install-recommends curl \\
    && rm -rf /var/lib/apt/lists/*`

const copyVsAdd = `# کپی ساده و قابل پیش‌بینی
COPY ./config/app.yaml /etc/app/app.yaml

# ADD علاوه بر کپی، آرشیو tar را باز می‌کند و URL را می‌گیرد
ADD https://example.com/tool.tar.gz /opt/tool/

# باز کردن یک آرشیو محلی
ADD ./dist.tar.gz /srv/app/`

const fullExample = `# syntax=docker/dockerfile:1
FROM node:20-bookworm-slim

# متغیر فقط در زمان build
ARG APP_VERSION=dev

WORKDIR /app

# اول فقط مانیفست وابستگی‌ها تا کش حفظ شود
COPY package.json package-lock.json ./
RUN npm ci

# بعد کد برنامه
COPY . .
RUN npm run build

ENV NODE_ENV=production \\
    APP_VERSION=\${APP_VERSION}

LABEL org.opencontainers.image.version="\${APP_VERSION}"
EXPOSE 3000

USER node
CMD ["node", "dist/server.js"]`

export function DockerDockerfileBasicsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Dockerfile</Ltr> دستور پخت ساخت ایمیج است: یک فایل متنی ساده که
        می‌گوید از کدام پایه شروع کن، چه فایل‌هایی را کپی کن، چه دستوری اجرا کن
        و در نهایت چه فرایندی بالا بیاید. در این درس ساختار فایل و دستورهای
        پرکاربرد را با معنی دقیق هرکدام می‌بینیم.
      </p>

      <h2>ساختار یک Dockerfile</h2>
      <p>
        هر خط یک دستور است و ترتیب اجرا از بالا به پایین است. اولین دستور
        معمولاً <Ltr>FROM</Ltr> است که پایهٔ فایل‌سیستم را تعیین می‌کند. بعد از
        آن دستورهایی می‌آیند که لایه‌ها را می‌سازند و در پایان مشخص می‌کنیم
        کانتینر با چه فرایندی اجرا شود.
      </p>
      <CodeBlock code={minimalDockerfile} language="docker" filename="Dockerfile" />
      <p>
        این فایل کوچک تقریباً همهٔ اجزای اصلی را دارد: پایه، مسیر کاری، کپی
        وابستگی‌ها، نصب، کپی کد، متغیر محیطی، پورت و دستور اجرا.
      </p>

      <h2>دستورهای پایه</h2>
      <table>
        <thead>
          <tr>
            <th>دستور</th>
            <th>کار</th>
            <th>لایه می‌سازد؟</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>FROM</Ltr></td>
            <td>انتخاب ایمیج پایه</td>
            <td>شروع لایه‌ها</td>
          </tr>
          <tr>
            <td><Ltr>RUN</Ltr></td>
            <td>اجرای دستور در زمان build</td>
            <td>بله</td>
          </tr>
          <tr>
            <td><Ltr>COPY</Ltr></td>
            <td>کپی فایل از context به ایمیج</td>
            <td>بله</td>
          </tr>
          <tr>
            <td><Ltr>ADD</Ltr></td>
            <td>کپی با قابلیت باز کردن آرشیو و URL</td>
            <td>بله</td>
          </tr>
          <tr>
            <td><Ltr>WORKDIR</Ltr></td>
            <td>تنظیم مسیر کاری دستورهای بعدی</td>
            <td>بله (متادیتا)</td>
          </tr>
          <tr>
            <td><Ltr>ENV</Ltr></td>
            <td>متغیر محیطی ماندگار در ایمیج</td>
            <td>بله (متادیتا)</td>
          </tr>
          <tr>
            <td><Ltr>ARG</Ltr></td>
            <td>متغیر فقط در زمان build</td>
            <td>خیر</td>
          </tr>
          <tr>
            <td><Ltr>EXPOSE</Ltr></td>
            <td>اعلام پورت برنامه</td>
            <td>بله (متادیتا)</td>
          </tr>
          <tr>
            <td><Ltr>CMD</Ltr></td>
            <td>دستور پیش‌فرض اجرا</td>
            <td>بله (متادیتا)</td>
          </tr>
          <tr>
            <td><Ltr>ENTRYPOINT</Ltr></td>
            <td>دستور ثابت اجرا</td>
            <td>بله (متادیتا)</td>
          </tr>
        </tbody>
      </table>

      <h2>RUN: اجرا در زمان build</h2>
      <p>
        <Ltr>RUN</Ltr> دستور را داخل یک کانتینر موقت اجرا می‌کند و نتیجهٔ
        فایل‌سیستم را در لایهٔ جدید ذخیره می‌کند. هر <Ltr>RUN</Ltr> یک لایهٔ
        جداگانه است؛ پس اگر نصب و پاک‌سازی را در دو دستور جدا بنویسید، فایل‌های
        پاک‌شده در لایهٔ قبلی باقی می‌مانند و حجم ایمیج کم نمی‌شود.
      </p>
      <CodeBlock code={runCleanup} language="docker" filename="Dockerfile" />
      <p>
        به همین دلیل دستورهای مرتبط را با <Ltr>&&</Ltr> زنجیره می‌کنیم و
        پاک‌سازی را در همان <Ltr>RUN</Ltr> انجام می‌دهیم. این الگو در نصب
        پکیج‌های سیستمی بیشترین اثر را دارد.
      </p>

      <h2>COPY در برابر ADD</h2>
      <p>
        <Ltr>COPY</Ltr> فقط فایل را از build context کپی می‌کند و رفتارش ساده و
        قابل پیش‌بینی است. <Ltr>ADD</Ltr> کارهای بیشتری می‌کند: آرشیو{' '}
        <Ltr>tar</Ltr> محلی را باز می‌کند و می‌تواند از URL دانلود کند. همین
        قابلیت‌های اضافه باعث غافلگیری می‌شوند؛ پس قاعدهٔ ساده این است: تا وقتی
        به قابلیت خاصی نیاز ندارید، از <Ltr>COPY</Ltr> استفاده کنید.
      </p>
      <CodeBlock code={copyVsAdd} language="docker" filename="Dockerfile" />

      <h2>WORKDIR، ENV، ARG و EXPOSE</h2>
      <ul>
        <li>
          <strong><Ltr>WORKDIR</Ltr>:</strong> مسیر کاری دستورهای بعدی را تنظیم
          می‌کند و اگر مسیر وجود نداشته باشد می‌سازد. جایگزین مناسب{' '}
          <Ltr>cd</Ltr> در <Ltr>RUN</Ltr> است.
        </li>
        <li>
          <strong><Ltr>ENV</Ltr>:</strong> متغیر محیطی است که در ایمیج می‌ماند و
          در زمان اجرا هم در دسترس برنامه است.
        </li>
        <li>
          <strong><Ltr>ARG</Ltr>:</strong> فقط در زمان build وجود دارد و در
          ایمیج نهایی ذخیره نمی‌شود؛ برای نسخه، معماری یا فلگ‌های ساخت مناسب
          است.
        </li>
        <li>
          <strong><Ltr>EXPOSE</Ltr>:</strong> فقط پورت را مستند می‌کند و آن را
          باز نمی‌کند. برای دسترسی از بیرون هنوز به <Ltr>-p</Ltr> در{' '}
          <Ltr>docker run</Ltr> نیاز دارید.
        </li>
      </ul>

      <h2>یک مثال کامل</h2>
      <CodeBlock code={fullExample} language="docker" filename="Dockerfile" />
      <p>
        در این مثال ترتیب دستورها عمدی است: ابتدا مانیفست وابستگی‌ها کپی می‌شود و
        نصب انجام می‌گیرد، بعد کد برنامه. اگر فقط کد تغییر کند، لایهٔ نصب
        وابستگی‌ها از کش می‌آید و build سریع می‌ماند.
      </p>

      <Callout variant="warning" title="هر RUN یک لایه است">
        دستورهای <Ltr>RUN</Ltr> را بی‌دلیل زیاد نکنید. هر لایه هم حجم اضافه
        می‌کند و هم زمان build را بالا می‌برد. نصب و پاک‌سازی مرتبط را در یک
        دستور جمع کنید.
      </Callout>

      <DeepDive title="Dockerfile دقیقاً چطور اجرا می‌شود؟">
        <DeepDiveSection title="هر دستور در یک کانتینر موقت">
          <p>
            Builder برای هر دستور یک کانتینر موقت از لایهٔ قبلی می‌سازد، دستور را
            اجرا می‌کند، فایل‌سیستم حاصل را به لایه تبدیل می‌کند و کانتینر موقت
            را دور می‌ریزد. به همین دلیل چیزی مثل متغیر شل در <Ltr>RUN</Ltr> به
            دستور بعدی منتقل نمی‌شود.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="دستورهای متادیتا لایهٔ فایل‌سیستمی نمی‌سازند">
          <p>
            <Ltr>ENV</Ltr>، <Ltr>EXPOSE</Ltr>، <Ltr>CMD</Ltr> و{' '}
            <Ltr>ENTRYPOINT</Ltr> فایل‌سیستم را تغییر نمی‌دهند؛ فقط پیکربندی
            ایمیج را عوض می‌کنند. با این حال در تاریخچهٔ ایمیج دیده می‌شوند و
            بخشی از هویت ایمیج‌اند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="ترتیب، هویت ایمیج را می‌سازد">
          <p>
            اگر ترتیب دستورها را عوض کنید، حتی با همان محتوا، ایمیج دیگری ساخته
            می‌شود. کش و Digest بر همین ترتیب بنا شده‌اند. پس ترتیب را آگاهانه
            انتخاب کنید، نه تصادفی.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>کپی کل پروژه در ابتدا:</strong> با هر تغییر کوچک، کش نصب
          وابستگی‌ها می‌شکند.
        </li>
        <li>
          <strong>استفاده از latest در FROM:</strong> نتیجهٔ build در طول زمان
          تغییر می‌کند و قابل بازتولید نیست.
        </li>
        <li>
          <strong>انتظار باز شدن پورت از EXPOSE:</strong> <Ltr>EXPOSE</Ltr> فقط
          مستندسازی است.
        </li>
        <li>
          <strong>نگه‌داشتن رمز در ENV یا ARG:</strong> هر دو می‌توانند در
          تاریخچه و متادیتای ایمیج دیده شوند.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>Dockerfile</Ltr> ترتیبی از دستورهاست که لایه‌های ایمیج را می‌سازد.{' '}
        <Ltr>FROM</Ltr> پایه را می‌آورد، <Ltr>RUN</Ltr> و <Ltr>COPY</Ltr> محتوا
        را می‌سازند و <Ltr>CMD</Ltr> و <Ltr>ENTRYPOINT</Ltr> رفتار اجرا را تعیین
        می‌کنند. در درس بعد دقیقاً روی همین دو دستور آخر تمرکز می‌کنیم.
      </p>
    </>
  )
}
