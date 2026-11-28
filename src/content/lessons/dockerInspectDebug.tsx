import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const debugCommands = `# فهرست کانتینرهای در حال اجرا
docker ps

# دنبال کردن زندهٔ لاگ
docker logs -f --tail 100 web

# باز کردن شل داخل کانتینر در حال اجرا
docker exec -it web sh

# مصرف منابع در لحظه
docker stats --no-stream

# فرایندهای داخل کانتینر
docker top web`

const inspectJson = `# اطلاعات کامل به‌صورت JSON
docker inspect web

# استخراج یک فیلد خاص
docker inspect web --format '{{.State.Status}}'
docker inspect web --format '{{.NetworkSettings.IPAddress}}'`

export function DockerInspectDebugContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        وقتی کانتینری رفتار عجیب دارد، حدس زدن بی‌فایده است. Docker مجموعه‌ای از
        دستورها برای دیدن وضعیت واقعی، خواندن لاگ، ورود به کانتینر و پایش منابع
        دارد. در این درس جعبه‌ابزار روزمره را مرور می‌کنیم.
      </p>

      <h2>دستورهای اصلی</h2>
      <CodeBlock code={debugCommands} language="bash" filename="terminal" />
      <table>
        <thead>
          <tr>
            <th>دستور</th>
            <th>چه زمانی</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>ps</Ltr></td>
            <td>دیدن کانتینرهای در حال اجرا و وضعیتشان</td>
          </tr>
          <tr>
            <td><Ltr>logs</Ltr></td>
            <td>خواندن خروجی استاندارد و خطای فرایند</td>
          </tr>
          <tr>
            <td><Ltr>exec</Ltr></td>
            <td>اجرای دستور جدید داخل کانتینر در حال اجرا</td>
          </tr>
          <tr>
            <td><Ltr>stats</Ltr></td>
            <td>مصرف CPU، حافظه، شبکه و دیسک</td>
          </tr>
          <tr>
            <td><Ltr>top</Ltr></td>
            <td>دیدن فرایندهای داخل کانتینر از دید میزبان</td>
          </tr>
          <tr>
            <td><Ltr>events</Ltr></td>
            <td>دنبال کردن رویدادهای Daemon به‌صورت زنده</td>
          </tr>
        </tbody>
      </table>

      <h2>inspect: منبع حقیقت</h2>
      <p>
        <Ltr>docker inspect</Ltr> همهٔ پیکربندی و وضعیت کانتینر را به‌صورت{' '}
        <Ltr>JSON</Ltr> برمی‌گرداند. با <Ltr>--format</Ltr> می‌توانید فقط فیلد
        مورد نیاز را بگیرید.
      </p>
      <CodeBlock code={inspectJson} language="bash" filename="terminal" />

      <h2>exec در برابر ورود از ابتدا</h2>
      <p>
        <Ltr>docker exec</Ltr> یک فرایند جدید داخل کانتینر در حال اجرا اجرا
        می‌کند. این با <Ltr>docker run</Ltr> که کانتینر جدید می‌سازد فرق دارد.
        اگر کانتینر متوقف باشد، <Ltr>exec</Ltr> کار نمی‌کند.
      </p>

      <Callout variant="warning" title="لاگ فقط stdout و stderr است">
        <Ltr>docker logs</Ltr> فقط خروجی استاندارد و خطای فرایند را نشان می‌دهد.
        اگر برنامه‌ای لاگ را داخل فایل بنویسد، آن را در <Ltr>docker logs</Ltr>{' '}
        نمی‌بینید. برنامه‌های کانتینری باید به <Ltr>stdout</Ltr> لاگ بدهند.
      </Callout>

      <Callout variant="tip" title="events برای دیدن تاریخچه">
        <Ltr>docker events</Ltr> رویدادهایی مثل start، stop، die و health_status
        را نشان می‌دهد. برای فهمیدن اینکه کانتینر چه زمانی و چرا متوقف شد
        بسیار مفید است.
      </Callout>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>ps</Ltr> وضعیت، <Ltr>logs</Ltr> خروجی، <Ltr>exec</Ltr> ورود،{' '}
        <Ltr>stats</Ltr> منابع و <Ltr>inspect</Ltr> جزئیات کامل را می‌دهند. با
        این ابزارها می‌توانید بیشتر مشکلات را بدون حدس زدن ریشه‌یابی کنید. در
        درس بعد انتقال فایل و ساخت ایمیج از کانتینر را می‌بینیم.
      </p>
    </>
  )
}
