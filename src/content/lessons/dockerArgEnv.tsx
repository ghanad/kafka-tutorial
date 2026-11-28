import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const argExample = `# ARG فقط در زمان build وجود دارد
ARG NODE_VERSION=20
FROM node:\${NODE_VERSION}-alpine

ARG APP_VERSION
RUN echo "building version \${APP_VERSION}" > /app/version.txt`

const envExample = `# ENV در ایمیج می‌ماند و در runtime هم هست
ENV NODE_ENV=production \\
    PORT=3000 \\
    LOG_LEVEL=info

CMD ["node", "server.js"]`

const precedence = `FROM alpine:3.20

ARG MODE=dev
ENV MODE=production

# مقدار ENV برنده است: production
RUN echo "\${MODE}"

# با build-arg می‌توان مقدار ARG را عوض کرد
# docker build --build-arg MODE=staging .`

const secretMistake = `# اشتباه: رمز در ARG و در تاریخچهٔ ایمیج می‌ماند
ARG NPM_TOKEN
RUN echo "//registry.npmjs.org/:_authToken=\${NPM_TOKEN}" > ~/.npmrc \\
    && npm ci \\
    && rm ~/.npmrc

# درست: از secret mount استفاده کنید
RUN --mount=type=secret,id=npmrc \\
    npm ci --userconfig=/run/secrets/npmrc`

export function DockerArgEnvContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>ARG</Ltr> و <Ltr>ENV</Ltr> هر دو متغیر تعریف می‌کنند، اما در دو
        دنیای متفاوت: یکی فقط در زمان build و دیگری در ایمیج و زمان اجرا. اشتباه
        گرفتن این دو باعث می‌شود متغیرها جایی که انتظار دارید نباشند یا رمزها
        ناخواسته در ایمیج بمانند.
      </p>

      <h2>ARG: متغیر زمان build</h2>
      <p>
        <Ltr>ARG</Ltr> فقط در طول build وجود دارد و در ایمیج نهایی ذخیره نمی‌شود.
        می‌توان آن را با <Ltr>--build-arg</Ltr> مقدار داد و برای انتخاب نسخهٔ
        پایه، معماری یا فلگ‌های ساخت استفاده کرد.
      </p>
      <CodeBlock code={argExample} language="docker" filename="Dockerfile" />
      <p>
        <Ltr>ARG</Ltr> قبل از <Ltr>FROM</Ltr> دامنهٔ global دارد و برای انتخاب
        خود ایمیج پایه استفاده می‌شود. برای استفاده در یک مرحله باید داخل آن
        مرحله دوباره اعلام شود.
      </p>

      <h2>ENV: متغیر ماندگار</h2>
      <p>
        <Ltr>ENV</Ltr> بخشی از ایمیج است و در زمان اجرا هم به برنامه می‌رسد.
        برای پیکربندی پیش‌فرض برنامه مثل پورت، مسیر داده یا حالت اجرا مناسب است.
      </p>
      <CodeBlock code={envExample} language="docker" filename="Dockerfile" />

      <h2>تفاوت‌ها در یک نگاه</h2>
      <table>
        <thead>
          <tr>
            <th>ویژگی</th>
            <th><Ltr>ARG</Ltr></th>
            <th><Ltr>ENV</Ltr></th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>زمان وجود</td>
            <td>فقط build</td>
            <td>build و runtime</td>
          </tr>
          <tr>
            <td>در ایمیج نهایی</td>
            <td>خیر (اما در تاریخچه دیده می‌شود)</td>
            <td>بله</td>
          </tr>
          <tr>
            <td>روش مقداردهی</td>
            <td><Ltr>--build-arg</Ltr></td>
            <td><Ltr>-e</Ltr> در runtime یا <Ltr>ENV</Ltr></td>
          </tr>
          <tr>
            <td>کاربرد معمول</td>
            <td>نسخه، معماری، فلگ build</td>
            <td>پیکربندی برنامه</td>
          </tr>
        </tbody>
      </table>

      <h2>دامنه و اولویت</h2>
      <p>
        اگر هم <Ltr>ARG</Ltr> و هم <Ltr>ENV</Ltr> با یک نام تعریف شوند،{' '}
        <Ltr>ENV</Ltr> در دستورهای بعدی برنده است. مقدار <Ltr>ARG</Ltr> می‌تواند
        در تعریف <Ltr>ENV</Ltr> استفاده شود، اما بعد از آن دیگر مقدار{' '}
        <Ltr>ARG</Ltr> دیده نمی‌شود.
      </p>
      <CodeBlock code={precedence} language="docker" filename="Dockerfile" />

      <Callout variant="danger" title="رمز را در ARG نگذارید">
        مقدار <Ltr>ARG</Ltr> در متادیتای build و تاریخچهٔ ایمیج ثبت می‌شود. حتی
        اگر فایل را در همان <Ltr>RUN</Ltr> پاک کنید، مقدار رمز در تاریخچه باقی
        می‌ماند. برای رمز از <Ltr>secret mount</Ltr> استفاده کنید.
      </Callout>
      <CodeBlock code={secretMistake} language="docker" filename="Dockerfile" />

      <DeepDive title="ARG چگونه در تاریخچه و کش دیده می‌شود؟">
        <DeepDiveSection title="تاریخچهٔ ایمیج">
          <p>
            <Ltr>docker history</Ltr> متن دستورها را نشان می‌دهد. اگر مقدار{' '}
            <Ltr>ARG</Ltr> در دستور استفاده شده باشد، ممکن است در خروجی دیده
            شود. به همین دلیل رمز و توکن هرگز نباید از این مسیر عبور کنند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="اثر ARG بر کش">
          <p>
            مقدار <Ltr>ARG</Ltr> بخشی از کلید کش دستورهایی است که از آن استفاده
            می‌کنند. اگر شمارهٔ build یا commit را در دستور نصب وابستگی بگذارید،
            هر build کش را می‌شکند. ARGهای پرتغییر را جدا و در دستورهای سبک
            نگه دارید.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="ARG قبل و بعد از FROM">
          <p>
            ARG قبل از <Ltr>FROM</Ltr> فقط برای انتخاب ایمیج پایه است. برای
            استفاده در مرحلهٔ build باید دوباره اعلام شود. این نکته در
            multi-stage بیشتر به کار می‌آید.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>انتظار دیدن ARG در runtime:</strong> ARG در ایمیج نهایی نیست.
        </li>
        <li>
          <strong>نگه‌داشتن رمز در ARG:</strong> نشت در تاریخچه و کش.
        </li>
        <li>
          <strong>تعریف ARG قبل از FROM و فراموش کردن تکرار آن:</strong> متغیر
          در مرحله دیده نمی‌شود.
        </li>
        <li>
          <strong>استفاده از ENV برای رمز:</strong> مقدار در ایمیج و{' '}
          <Ltr>docker inspect</Ltr> دیده می‌شود.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>ARG</Ltr> برای ورودی‌های زمان build و <Ltr>ENV</Ltr> برای
        پیکربندی ماندگار است. رمزها را از هر دو دور نگه دارید و برای آن‌ها سراغ{' '}
        <Ltr>secret mount</Ltr> بروید. در درس بعد دستورهای تکمیلی مثل{' '}
        <Ltr>HEALTHCHECK</Ltr> و <Ltr>USER</Ltr> را می‌بینیم.
      </p>
    </>
  )
}
