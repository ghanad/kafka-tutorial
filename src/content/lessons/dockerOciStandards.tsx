import { Callout } from '../../components/ui/Callout'
import { Ltr } from '../../components/ui/Ltr'

export function DockerOciStandardsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        امروز ایمیجی که با Docker می‌سازید روی Podman، containerd و Kubernetes هم
        اجرا می‌شود. دلیلش وجود استانداردهای مشترک است. در این درس می‌بینیم{' '}
        <Ltr>OCI</Ltr> چه چیزی را استاندارد کرد و چرا Docker دیگر تنها بازیگر
        این میدان نیست.
      </p>

      <h2>OCI چیست؟</h2>
      <p>
        <Ltr>Open Container Initiative</Ltr> یک پروژهٔ استانداردسازی است که دو
        مشخصهٔ اصلی را تعریف کرد:
      </p>
      <table>
        <thead>
          <tr>
            <th>مشخصه</th>
            <th>چه چیزی را تعریف می‌کند</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>Image Spec</Ltr></td>
            <td>ساختار ایمیج: لایه‌ها، manifest و پیکربندی</td>
          </tr>
          <tr>
            <td><Ltr>Runtime Spec</Ltr></td>
            <td>نحوهٔ اجرای کانتینر: پیکربندی و چرخه عمر فرایند</td>
          </tr>
        </tbody>
      </table>
      <p>
        چون هر دو استاندارد باز و مشترک‌اند، یک ایمیج ساخته‌شده با Docker روی هر
        <Ltr> runtime</Ltr> سازگار با <Ltr>OCI</Ltr> اجرا می‌شود. این همان چیزی
        است که قابلیت حمل واقعی را می‌سازد.
      </p>

      <h2>Docker در برابر Podman و containerd</h2>
      <p>
        این ابزارها رقیب نیستند؛ در لایه‌های متفاوتی کار می‌کنند:
      </p>
      <table>
        <thead>
          <tr>
            <th>ابزار</th>
            <th>مدل</th>
            <th>نکتهٔ کلیدی</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>Docker</Ltr></td>
            <td>Daemon + CLI + ابزارهای کامل</td>
            <td>تجربهٔ یکپارچه و اکوسیستم بزرگ</td>
          </tr>
          <tr>
            <td><Ltr>Podman</Ltr></td>
            <td>بدون Daemon (Daemonless)</td>
            <td>اجرای rootless به‌صورت پیش‌فرض و سازگاری با CLI</td>
          </tr>
          <tr>
            <td><Ltr>containerd</Ltr></td>
            <td>Runtime سطح پایین</td>
            <td>هستهٔ اجرای Kubernetes و ابزارهای دیگر</td>
          </tr>
          <tr>
            <td><Ltr>CRI-O</Ltr></td>
            <td>Runtime مخصوص Kubernetes</td>
            <td>سبک و منطبق با <Ltr>CRI</Ltr></td>
          </tr>
        </tbody>
      </table>
      <p>
        <Ltr>Podman</Ltr> دستورهایش شبیه Docker است و می‌توانید به‌جای{' '}
        <Ltr>docker</Ltr> از <Ltr>podman</Ltr> استفاده کنید. تفاوت اصلی این است
        که Podman فرایندهای کانتینر را مستقیم زیر فرایند کاربر اجرا می‌کند و به
        یک Daemon همیشه‌روشن نیاز ندارد.
      </p>

      <Callout variant="tip" title="ایمیج، ایمیج است">
        اگر ایمیجی می‌سازید که فقط برای Docker طراحی شده باشد، معمولاً روی
        Podman و containerd هم کار می‌کند. تفاوت‌ها بیشتر در ابزار مدیریت و
        مدل اجرا هستند، نه در خود ایمیج.
      </Callout>

      <Callout variant="warning" title="سازگاری کامل تضمین‌شده نیست">
        برخی قابلیت‌های اختصاصی Docker مثل <Ltr>docker compose</Ltr> یا{' '}
        <Ltr>buildx</Ltr> معادل دقیق در ابزارهای دیگر ندارند. برای قابلیت حمل،
        به استانداردهای <Ltr>OCI</Ltr> و رفتارهای مشترک تکیه کنید.
      </Callout>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>OCI</Ltr> با استاندارد کردن ایمیج و runtime، کانتینر را از انحصار
        یک ابزار خارج کرد. Docker همچنان محبوب‌ترین تجربه است، اما ایمیج‌هایش
        استاندارد و قابل اجرا روی Podman، containerd و Kubernetes هستند. در درس
        بعد Docker را نصب می‌کنیم و اولین کانتینر را اجرا می‌کنیم.
      </p>
    </>
  )
}
