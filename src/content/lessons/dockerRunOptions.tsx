import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const runExamples = `# اجرا در پس‌زمینه با نام مشخص
docker run -d --name web -p 8080:80 nginx:1.27

# اجرای تعاملی با ترمینال
docker run -it --rm alpine sh

# تزریق متغیر محیطی
docker run -d --name api -e DATABASE_URL=postgres://db:5432/shop shop-api:1.4.0

# حذف خودکار پس از خروج
docker run --rm hello-world`

const portNote = `-p 8080:80
   └─┬─┘ └┬┘
     │    └── پورت داخل کانتینر
     └─────── پورت روی میزبان`

export function DockerRunOptionsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        بیشتر کار روزمره با Docker در قالب <Ltr>docker run</Ltr> و گزینه‌هایش
        انجام می‌شود. در این درس پرکاربردترین فلگ‌ها را با معنی دقیق و اشتباه‌های
        رایج می‌بینیم.
      </p>

      <h2>گزینه‌های پرکاربرد</h2>
      <table>
        <thead>
          <tr>
            <th>گزینه</th>
            <th>کار</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>-d</Ltr></td>
            <td>اجرا در پس‌زمینه (<Ltr>detached</Ltr>) و برگشت فوری ترمینال</td>
          </tr>
          <tr>
            <td><Ltr>-it</Ltr></td>
            <td>ترمینال تعاملی؛ ترکیب <Ltr>-i</Ltr> و <Ltr>-t</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>--rm</Ltr></td>
            <td>حذف خودکار کانتینر بعد از خروج</td>
          </tr>
          <tr>
            <td><Ltr>--name</Ltr></td>
            <td>نام خوانا به‌جای نام تصادفی</td>
          </tr>
          <tr>
            <td><Ltr>-e</Ltr></td>
            <td>تنظیم متغیر محیطی</td>
          </tr>
          <tr>
            <td><Ltr>-p</Ltr></td>
            <td>انتشار پورت از کانتینر به میزبان</td>
          </tr>
        </tbody>
      </table>
      <CodeBlock code={runExamples} language="bash" filename="terminal" />

      <h2>پورت‌ها را درست بخوانید</h2>
      <CodeBlock code={portNote} language="text" filename="ترتیب پورت" />
      <p>
        ترتیب مهم است: اول پورت میزبان، بعد پورت کانتینر. اگر جابه‌جا بنویسید،
        برنامه روی پورت اشتباهی در دسترس قرار می‌گیرد. پورت داخل کانتینر همان
        پورتی است که برنامه در آن گوش می‌دهد.
      </p>

      <h2>detached و تعاملی</h2>
      <p>
        <Ltr>-d</Ltr> برای سرویس‌های دائمی مثل وب‌سرور مناسب است. <Ltr>-it</Ltr>{' '}
        برای ورود به یک محیط تعاملی مثل <Ltr>sh</Ltr> یا اجرای دستورهای دستی
        مناسب است. این دو را با هم استفاده نکنید؛ ترکیبشان معمولاً بی‌معنی است.
      </p>

      <Callout variant="danger" title="بدون -it وارد کانتینر نمی‌شوید">
        اگر فقط <Ltr>-i</Ltr> بدهید، ترمینال واقعی ندارید و خروجی عجیب می‌بینید.
        برای شل تعاملی همیشه <Ltr>-it</Ltr> بدهید.
      </Callout>

      <Callout variant="warning" title="نام تکراری مجاز نیست">
        اگر کانتینری با همان <Ltr>--name</Ltr> وجود داشته باشد، دستور خطا
        می‌دهد. اول کانتینر قبلی را حذف کنید یا نام دیگری بدهید.
      </Callout>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>-d</Ltr> برای پس‌زمینه، <Ltr>-it</Ltr> برای تعامل، <Ltr>--rm</Ltr>{' '}
        برای پاک‌سازی خودکار، <Ltr>--name</Ltr> برای خوانایی، <Ltr>-e</Ltr> برای
        پیکربندی و <Ltr>-p</Ltr> برای دسترسی شبکه‌ای است. در درس بعد ابزارهای
        دیدن و عیب‌یابی کانتینر را می‌بینیم.
      </p>
    </>
  )
}
