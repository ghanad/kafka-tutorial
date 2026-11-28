import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const hadolint = `# نصب و اجرا روی یک Dockerfile
docker run --rm -i hadolint/hadolint < Dockerfile

# در CI، خطاهای سطح warning را هم شکست حساب کنید
docker run --rm -i hadolint/hadolint hadolint --failure-threshold warning - < Dockerfile`

const beforeAfter = `# قبل: بزرگ، کند و پرخطر
FROM node:latest
COPY . .
RUN npm install
RUN npm run build
CMD npm start

# بعد: پایهٔ پین‌شده، کش‌پذیر و غیر root
FROM node:20-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/node_modules ./node_modules
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]`

export function DockerBestPracticesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        یک <Ltr>Dockerfile</Ltr> کارکننده کافی نیست؛ باید قابل بازتولید، کوچک،
        امن و سریع باشد. در این درس قواعد عملی را در قالب یک چک‌لیست جمع می‌کنیم
        و نشان می‌دهیم چطور با <Ltr>Hadolint</Ltr> این قواعد را خودکار بررسی
        کنید.
      </p>

      <h2>چک‌لیست کوتاه</h2>
      <ul>
        <li>
          <strong>پایهٔ پین‌شده:</strong> به‌جای <Ltr>latest</Ltr> از تگ نسخه‌دار
          یا Digest استفاده کنید.
        </li>
        <li>
          <strong>ترتیب کش‌پذیر:</strong> وابستگی‌ها را قبل از کد کپی کنید.
        </li>
        <li>
          <strong>multi-stage:</strong> ابزار build را از ایمیج نهایی بیرون
          بگذارید.
        </li>
        <li>
          <strong>کاربر غیر root:</strong> با <Ltr>USER</Ltr> اجرا کنید.
        </li>
        <li>
          <strong>پاک‌سازی در همان RUN:</strong> کش پکیج‌منیجر را حذف کنید.
        </li>
        <li>
          <strong>.dockerignore:</strong> فایل‌های بی‌ربط و حساس را بیرون
          بگذارید.
        </li>
        <li>
          <strong>بدون رمز در لایه‌ها:</strong> از <Ltr>secret mount</Ltr> استفاده
          کنید.
        </li>
      </ul>

      <h2>اندازه و سرعت</h2>
      <p>
        هر دستور اضافه یک لایه و یک هزینهٔ انتقال است. بسته‌های فقط build را در
        مرحلهٔ build نگه دارید، مستندات و کش پکیج‌منیجر را پاک کنید و از ایمیج
        پایهٔ مناسب استفاده کنید. اما بهینه‌سازی را بی‌نهایت ادامه ندهید؛
        خوانایی Dockerfile هم مهم است.
      </p>

      <h2>امنیت</h2>
      <p>
        سطح حمله را کم کنید: ابزار غیرضروری نصب نکنید، کاربر غیر root بسازید و
        رمزها را از ARG و ENV دور نگه دارید. نسخهٔ ایمیج پایه را به‌روز نگه
        دارید و ایمیج نهایی را قبل از انتشار اسکن کنید.
      </p>

      <h2>Hadolint: lint خودکار Dockerfile</h2>
      <p>
        <Ltr>Hadolint</Ltr> یک linter برای <Ltr>Dockerfile</Ltr> است که قواعد
        بهترین‌عملکردها و امنیت را بررسی می‌کند. اجرای آن در CI جلوی بسیاری از
        اشتباه‌های تکراری را می‌گیرد.
      </p>
      <CodeBlock code={hadolint} language="bash" filename="terminal" />

      <h2>قبل و بعد</h2>
      <CodeBlock code={beforeAfter} language="docker" filename="Dockerfile" />
      <p>
        نسخهٔ دوم پین‌شده، کش‌پذیر، چندمرحله‌ای و غیر root است. همین تغییرها
        معمولاً بیشترین اثر را دارند و نیازی به ترفندهای پیچیده ندارند.
      </p>

      <Callout variant="tip" title="قاعده‌ها را با ابزار ترکیب کنید">
        <Ltr>Hadolint</Ltr> را در CI بگذارید، اسکن ایمیج را بعد از build اجرا
        کنید و نسخهٔ پایه را منظم به‌روز کنید. این سه کار بیشتر از هر بازنویسی
        دستی، ایمیج‌های سالم‌تری می‌سازند.
      </Callout>

      <DeepDive title="چند قاعدهٔ مهم Hadolint">
        <DeepDiveSection title="DL3007 و DL3008">
          <p>
            <Ltr>DL3007</Ltr> استفاده از تگ <Ltr>latest</Ltr> را هشدار می‌دهد و{' '}
            <Ltr>DL3008</Ltr> نصب پکیج بدون نسخهٔ پین‌شده را. پین کردن نسخه
            بازتولیدپذیری را بالا می‌برد، اما به‌روزرسانی امنیتی را هم سخت‌تر
            می‌کند؛ یک فرایند منظم برای به‌روزرسانی لازم است.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="DL3009 و پاک‌سازی">
          <p>
            <Ltr>DL3009</Ltr> یادآوری می‌کند کش پکیج‌منیجر را بعد از نصب پاک
            کنید. این کار حجم لایه را کم می‌کند، به شرطی که پاک‌سازی در همان{' '}
            <Ltr>RUN</Ltr> انجام شود.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="DL3059 و تعداد لایه‌ها">
          <p>
            <Ltr>DL3059</Ltr> دربارهٔ <Ltr>RUN</Ltr>های پیاپی هشدار می‌دهد. اما
            همیشه ادغام نکنید؛ گاهی جدا کردن دستورها برای خوانایی یا کش بهتر
            منطقی‌تر است. قاعده ابزار است، نه جایگزین قضاوت.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>بهینه‌سازی قبل از اندازه‌گیری:</strong> اول با{' '}
          <Ltr>docker history</Ltr> ببینید کدام لایه سنگین است.
        </li>
        <li>
          <strong>پین کردن همه‌چیز بدون فرایند به‌روزرسانی:</strong> ایمیج امن
          نمی‌ماند.
        </li>
        <li>
          <strong>نادیده گرفتن هشدارهای lint:</strong> خطاهای کوچک روی هم
          انباشته می‌شوند.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        بهترین <Ltr>Dockerfile</Ltr> ساده، پین‌شده، کش‌پذیر و کم‌ابزار است.
        چک‌لیست را در بازبینی کد به کار ببرید و <Ltr>Hadolint</Ltr> را خودکار
        اجرا کنید. در درس بعد همین اصول را برای زبان‌های مختلف پیاده می‌کنیم.
      </p>
    </>
  )
}
