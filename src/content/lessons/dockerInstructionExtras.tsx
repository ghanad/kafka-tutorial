import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const healthcheck = `HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \\
  CMD curl -fsS http://localhost:3000/health || exit 1

# بررسی وضعیت سلامت
# docker inspect --format '{{.State.Health.Status}}' web`

const userAndLabel = `# ساخت کاربر غیر root و اجرا با آن
RUN addgroup -S app && adduser -S app -G app
USER app

# متادیتای استاندارد OCI
LABEL org.opencontainers.image.title="shop-api" \\
      org.opencontainers.image.version="1.4.0" \\
      org.opencontainers.image.source="https://github.com/example/shop"`

const stopSignal = `# برنامه با SIGQUIT به‌جای SIGTERM خاموش می‌شود
STOPSIGNAL SIGQUIT

# شل پیش‌فرض دستورهای RUN و SHELL را عوض کنید
SHELL ["/bin/bash", "-o", "pipefail", "-c"]
RUN curl -fsSL https://example.com/install.sh | bash`

export function DockerInstructionExtrasContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        چند دستور کوچک در <Ltr>Dockerfile</Ltr> اثر بزرگی روی امنیت، رفتار
        خاموش‌شدن و نگه‌داری ایمیج دارند. در این درس <Ltr>HEALTHCHECK</Ltr>،{' '}
        <Ltr>USER</Ltr>، <Ltr>LABEL</Ltr>، <Ltr>STOPSIGNAL</Ltr> و{' '}
        <Ltr>SHELL</Ltr> را با مثال می‌بینیم.
      </p>

      <h2>HEALTHCHECK: سلامت واقعی برنامه</h2>
      <p>
        <Ltr>HEALTHCHECK</Ltr> یک دستور دوره‌ای تعریف می‌کند که بررسی می‌کند
        برنامه هنوز سالم است یا نه. وضعیت در <Ltr>docker ps</Ltr> زیر ستون{' '}
        <Ltr>STATUS</Ltr> دیده می‌شود و می‌تواند در orchestrator هم استفاده شود.
      </p>
      <CodeBlock code={healthcheck} language="docker" filename="Dockerfile" />
      <p>
        <Ltr>start-period</Ltr> به برنامه فرصت می‌دهد بالا بیاید وگرنه بررسی‌های
        اولیه آن را ناسالم اعلام می‌کنند. <Ltr>retries</Ltr> تعداد شکست‌های
        پیاپی قبل از اعلام ناسالمی است.
      </p>

      <h2>USER: اجرا با کاربر غیر root</h2>
      <p>
        به‌طور پیش‌فرض فرایند کانتینر با کاربر root اجرا می‌شود. اگر مهاجم از
        برنامه فرار کند، دسترسی root داخل کانتینر و گاهی به میزبان خطرناک است.
        با ساخت کاربر و <Ltr>USER</Ltr> این ریسک را کم می‌کنید.
      </p>
      <CodeBlock code={userAndLabel} language="docker" filename="Dockerfile" />

      <h2>LABEL: متادیتای قابل جست‌وجو</h2>
      <p>
        <Ltr>LABEL</Ltr> اطلاعاتی مثل نام، نسخه، مالک و مخزن کد را در ایمیج ثبت
        می‌کند. این متادیتا در <Ltr>docker inspect</Ltr> دیده می‌شود و ابزارهای
        زنجیرهٔ تأمین از آن استفاده می‌کنند. کلیدهای استاندارد{' '}
        <Ltr>org.opencontainers.image.*</Ltr> را ترجیح دهید.
      </p>

      <h2>STOPSIGNAL: سیگنال خاموشی</h2>
      <p>
        وقتی <Ltr>docker stop</Ltr> اجرا می‌شود، Docker به‌طور پیش‌فرض{' '}
        <Ltr>SIGTERM</Ltr> می‌فرستد. بعضی برنامه‌ها سیگنال دیگری انتظار دارند؛
        با <Ltr>STOPSIGNAL</Ltr> می‌توانید آن را تغییر دهید.
      </p>

      <h2>SHELL: شل دستورهای RUN</h2>
      <p>
        <Ltr>SHELL</Ltr> شل پیش‌فرض دستورهای <Ltr>RUN</Ltr> و{' '}
        <Ltr>CMD</Ltr> در فرم shell را عوض می‌کند. با{' '}
        <Ltr>pipefail</Ltr> می‌توانید مطمئن شوید خطای وسط یک pipeline پنهان
        نمی‌شود.
      </p>
      <CodeBlock code={stopSignal} language="docker" filename="Dockerfile" />

      <Callout variant="warning" title="HEALTHCHECK جای مانیتورینگ را نمی‌گیرد">
        <Ltr>HEALTHCHECK</Ltr> فقط یک بررسی سادهٔ درون‌کانتینری است. برای
        مانیتورینگ واقعی، متریک‌ها، لاگ‌ها و هشدارهای بیرونی لازم است. در
        Kubernetes معمولاً از <Ltr>livenessProbe</Ltr> و{' '}
        <Ltr>readinessProbe</Ltr> استفاده می‌شود، نه <Ltr>HEALTHCHECK</Ltr>.
      </Callout>

      <DeepDive title="HEALTHCHECK در Docker و Kubernetes">
        <DeepDiveSection title="تفاوت مدل">
          <p>
            Docker خودش دستور سلامت را اجرا می‌کند و وضعیت را در متادیتای کانتینر
            نگه می‌دارد. Kubernetes به <Ltr>HEALTHCHECK</Ltr> تکیه نمی‌کند و
            probeهای خودش را از بیرون اجرا می‌کند. اگر ایمیج را در Kubernetes
            اجرا می‌کنید، probeها را در manifest تعریف کنید.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="انتخاب دستور سلامت">
          <p>
            دستور سلامت باید سریع، سبک و بدون وابستگی خارجی باشد. یک endpoint
            داخلی مثل <Ltr>/health</Ltr> بهتر از بررسی اتصال به دیتابیس است؛ چون
            شکست دیتابیس نباید کانتینر سالم را ناسالم نشان دهد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="USER و فایل‌های مالکیت‌دار">
          <p>
            اگر بعد از <Ltr>USER</Ltr> فایلی بسازید، مالک آن کاربر جدید است. اگر
            فایل‌ها را قبل از تغییر کاربر کپی کرده‌اید، ممکن است برنامه اجازهٔ
            نوشتن نداشته باشد. مالکیت را با <Ltr>--chown</Ltr> در{' '}
            <Ltr>COPY</Ltr> تنظیم کنید.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>اجرا با root بدون نیاز:</strong> سطح حملهٔ بالاتر.
        </li>
        <li>
          <strong>HEALTHCHECK سنگین یا وابسته به سرویس بیرونی:</strong> اعلام
          ناسالمی‌های کاذب.
        </li>
        <li>
          <strong>فراموش کردن chown پس از USER:</strong> خطای دسترسی در زمان
          اجرا.
        </li>
        <li>
          <strong>تغییر SHELL بدون آگاهی:</strong> رفتار دستورهای بعدی عوض
          می‌شود.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>USER</Ltr> امنیت را بالا می‌برد، <Ltr>HEALTHCHECK</Ltr> وضعیت
        برنامه را نشان می‌دهد و <Ltr>LABEL</Ltr> ایمیج را قابل ردیابی می‌کند.{' '}
        <Ltr>STOPSIGNAL</Ltr> و <Ltr>SHELL</Ltr> رفتار اجرا را دقیق‌تر تنظیم
        می‌کنند. در درس بعد همهٔ این‌ها را در قالب یک چک‌لیست best practice جمع
        می‌کنیم.
      </p>
    </>
  )
}
