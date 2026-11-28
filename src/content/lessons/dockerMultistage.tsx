import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const singleStage = `FROM golang:1.22
WORKDIR /src
COPY . .
RUN go build -o /out/app ./cmd/app
CMD ["/out/app"]

# مشکل: کامپایلر Go، کش ماژول‌ها و سورس کد هم داخل ایمیج نهایی می‌مانند`

const multiStageGo = `# مرحلهٔ build
FROM golang:1.22 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /out/app ./cmd/app

# مرحلهٔ اجرا
FROM gcr.io/distroless/static-debian12
COPY --from=build /out/app /app
USER nonroot:nonroot
ENTRYPOINT ["/app"]`

const nodeStages = `FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/dist ./dist
COPY --from=deps /app/node_modules ./node_modules
USER node
CMD ["node", "dist/server.js"]`

const targetBuild = `# فقط مرحلهٔ build را بسازید (برای تست یا دیباگ)
docker build --target build -t shop-api:debug .

# مرحلهٔ نهایی
docker build -t shop-api:1.0 .`

export function DockerMultistageContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        ابزارهایی که برای ساختن برنامه لازم‌اند، معمولاً در زمان اجرا بی‌فایده‌اند.
        کامپایلر، سورس کد و کش وابستگی‌ها فقط ایمیج را بزرگ و سطح حمله را بیشتر
        می‌کنند. <Ltr>Multi-stage build</Ltr> راه استاندارد جدا کردن این دو دنیاست.
      </p>

      <h2>مشکل build تک‌مرحله‌ای</h2>
      <CodeBlock code={singleStage} language="docker" filename="Dockerfile" />
      <p>
        این ایمیج کار می‌کند، اما ایمیج نهایی شامل کل ابزار build، سورس کد و
        کش ماژول‌هاست. ممکن است چند صد مگابایت باشد در حالی که برنامهٔ نهایی
        چند مگابایت بیشتر نیست.
      </p>

      <h2>Multi-stage build</h2>
      <p>
        در یک Dockerfile می‌توان چند <Ltr>FROM</Ltr> داشت. هر <Ltr>FROM</Ltr> یک
        مرحلهٔ جدید است و با <Ltr>AS</Ltr> نام می‌گیرد. مرحلهٔ آخر ایمیج نهایی
        است و می‌تواند فایل‌ها را از مرحله‌های قبلی کپی کند.
      </p>
      <CodeBlock code={multiStageGo} language="docker" filename="Dockerfile" />
      <p>
        اینجا مرحلهٔ <Ltr>build</Ltr> با ایمیج کامل Go برنامه را می‌سازد و مرحلهٔ
        اجرا فقط باینری نهایی را برمی‌دارد. ایمیج نهایی نه کامپایلر دارد، نه سورس
        کد و نه کش ماژول.
      </p>

      <h2>مرحله‌های میانی و COPY --from</h2>
      <p>
        می‌توان مرحله‌ها را زنجیره کرد: یک مرحله وابستگی‌ها را نصب کند، یکی
        برنامه را build کند و آخری فقط خروجی را اجرا کند. <Ltr>COPY --from</Ltr>{' '}
        فایل را از یک مرحلهٔ نام‌دار یا از یک ایمیج بیرونی می‌آورد.
      </p>
      <CodeBlock code={nodeStages} language="docker" filename="Dockerfile" />

      <h2>ساخت فقط یک مرحله با --target</h2>
      <CodeBlock code={targetBuild} language="bash" filename="terminal" />
      <p>
        <Ltr>--target</Ltr> برای دیباگ و تست مفید است: می‌توانید فقط مرحلهٔ{' '}
        <Ltr>build</Ltr> را بسازید و داخل آن بررسی کنید، بدون ساخت ایمیج نهایی.
      </p>

      <h2>چه چیزی به دست می‌آوریم؟</h2>
      <table>
        <thead>
          <tr>
            <th>معیار</th>
            <th>تک‌مرحله‌ای</th>
            <th>Multi-stage</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>اندازهٔ ایمیج</td>
            <td>بزرگ</td>
            <td>کوچک</td>
          </tr>
          <tr>
            <td>سطح حمله</td>
            <td>ابزار build هم هست</td>
            <td>فقط برنامه</td>
          </tr>
          <tr>
            <td>سورس کد در ایمیج</td>
            <td>بله</td>
            <td>خیر</td>
          </tr>
          <tr>
            <td>پیچیدگی Dockerfile</td>
            <td>کم</td>
            <td>متوسط</td>
          </tr>
        </tbody>
      </table>

      <Callout variant="tip" title="مرحلهٔ آخر را کم‌ابزار نگه دارید">
        مرحلهٔ اجرا را روی یک ایمیج پایهٔ کم‌حجم یا <Ltr>distroless</Ltr> بگذارید
        و فقط خروجی برنامه را کپی کنید. هر ابزاری که در مرحلهٔ اجرا می‌ماند،
        می‌تواند ابزار مهاجم هم باشد.
      </Callout>

      <DeepDive title="مرحله‌های میانی کجا می‌روند؟">
        <DeepDiveSection title="فقط مرحلهٔ نهایی ایمیج است">
          <p>
            مرحله‌های قبلی در ایمیج نهایی وجود ندارند؛ فقط برای ساخت استفاده
            می‌شوند. اگر مرحله‌ای به‌عنوان هدف انتخاب نشود و خروجی‌اش هم کپی
            نشود، در ایمیج نهایی دیده نمی‌شود.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="BuildKit فقط مرحله‌های لازم را می‌سازد">
          <p>
            با BuildKit، مرحله‌هایی که در مسیر مرحلهٔ هدف نیستند ساخته نمی‌شوند.
            این یعنی می‌توانید چند مرحلهٔ اختیاری داشته باشید بدون پرداخت هزینهٔ
            build آن‌ها.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="مرحلهٔ اجرا و امنیت">
          <p>
            حتی با multi-stage، اگر فایل‌های حساس را در مرحلهٔ build در مسیر
            اشتباهی بگذارید و بعد کپی کنید، وارد ایمیج نهایی می‌شوند. قاعده این
            است: فقط خروجی لازم را کپی کنید، نه کل پوشه.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>کپی کردن کل پوشه از مرحلهٔ build:</strong> سورس و فایل‌های
          اضافه وارد ایمیج نهایی می‌شوند.
        </li>
        <li>
          <strong>استفاده از همان ایمیج سنگین در مرحلهٔ اجرا:</strong> مزیت اصلی
          از دست می‌رود.
        </li>
        <li>
          <strong>فراموش کردن نام‌گذاری مرحله‌ها:</strong> با چند مرحله،{' '}
          <Ltr>AS</Ltr> خوانایی و قابلیت ارجاع را بالا می‌برد.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>Multi-stage build</Ltr> ابزار build را از زمان اجرا جدا می‌کند و
        ایمیج نهایی را کوچک‌تر و امن‌تر می‌سازد. مرحلهٔ آخر را کم‌ابزار نگه
        دارید و فقط خروجی لازم را کپی کنید. در درس بعد خانواده‌های{' '}
        <Ltr>Base Image</Ltr> را مقایسه می‌کنیم تا انتخاب پایه هم آگاهانه باشد.
      </p>
    </>
  )
}
