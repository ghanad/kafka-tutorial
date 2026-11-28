import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const tagBasics = `# یک ایمیج می‌تواند چند تگ داشته باشد
docker tag shop-api:1.4.0 registry.example.com/shop-api:1.4.0
docker tag shop-api:1.4.0 registry.example.com/shop-api:latest

# push کردن تگ‌ها
docker push registry.example.com/shop-api:1.4.0
docker push registry.example.com/shop-api:latest`

const semver = `# نسخهٔ معنایی
1.4.0   # نسخهٔ دقیق
1.4     # آخرین وصلهٔ 1.4
1       # آخرین نسخهٔ سازگار 1.x

# تگ‌های محیطی
staging
production

# تگ مبتنی بر commit
sha-9f2c1ab`

const promotion = `# همان ایمیج را از staging به production ببرید، بدون rebuild
docker pull registry.example.com/shop-api:staging

# Digest را پیدا کنید
docker inspect --format '{{index .RepoDigests 0}}' \\
  registry.example.com/shop-api:staging

# همان Digest را با تگ production منتشر کنید
docker tag registry.example.com/shop-api@sha256:abc123 \\
  registry.example.com/shop-api:production
docker push registry.example.com/shop-api:production`

export function DockerTaggingContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        تگ‌گذاری فقط یک برچسب ساده نیست؛ قرارداد بین تیم، CI و محیط‌های اجراست.
        تگ اشتباه باعث می‌شود نسخهٔ اشتباهی deploy شود یا نتوانید بفهمید کدام
        کد در حال اجراست. در این درس نسخه‌بندی معنایی، خطر <Ltr>latest</Ltr> و
        الگوی promote کردن ایمیج را می‌بینیم.
      </p>

      <h2>تگ چیست؟</h2>
      <p>
        تگ یک نام خوانا برای یک Digest است. یک ایمیج می‌تواند چند تگ داشته باشد و
        یک تگ می‌تواند در طول زمان به ایمیج دیگری منتقل شود. همین تغییرپذیری
        منبع بسیاری از مشکلات است.
      </p>
      <CodeBlock code={tagBasics} language="bash" filename="terminal" />

      <h2>نسخه‌بندی معنایی</h2>
      <p>
        در <Ltr>Semantic Versioning</Ltr> سه بخش داریم:{' '}
        <Ltr>MAJOR.MINOR.PATCH</Ltr>. تغییر ناسازگار، نسخهٔ major؛ قابلیت جدید
        سازگار، minor؛ و اصلاح باگ، patch. تگ‌های کوتاه مثل <Ltr>1.4</Ltr> و{' '}
        <Ltr>1</Ltr> برای مصرف‌کننده‌هایی است که می‌خواهند به‌روزرسانی خودکار
        بگیرند.
      </p>
      <CodeBlock code={semver} language="text" filename="الگوی تگ" />

      <h2>چرا latest خطرناک است؟</h2>
      <p>
        <Ltr>latest</Ltr> یک تگ پیش‌فرض است، نه «جدیدترین نسخه». هر push می‌تواند
        آن را جابه‌جا کند و حتی می‌تواند به نسخهٔ قدیمی اشاره کند. اگر در
        Dockerfile یا manifest از <Ltr>latest</Ltr> استفاده کنید، هر build یا
        deploy ممکن است چیز متفاوتی اجرا کند.
      </p>
      <Callout variant="danger" title="latest قابل بازتولید نیست">
        دو build در دو زمان مختلف با <Ltr>latest</Ltr> می‌توانند دو ایمیج کاملاً
        متفاوت بسازند. برای تولید از تگ نسخه‌دار یا Digest استفاده کنید.
      </Callout>

      <h2>استراتژی تگ‌گذاری</h2>
      <table>
        <thead>
          <tr>
            <th>نوع تگ</th>
            <th>کاربرد</th>
            <th>تغییرپذیر؟</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>1.4.0</Ltr></td>
            <td>نسخهٔ دقیق برای تولید</td>
            <td>خیر (اگر سیاست immutable باشد)</td>
          </tr>
          <tr>
            <td><Ltr>sha-9f2c1ab</Ltr></td>
            <td>ردیابی به commit</td>
            <td>خیر</td>
          </tr>
          <tr>
            <td><Ltr>staging</Ltr></td>
            <td>آخرین build محیط تست</td>
            <td>بله</td>
          </tr>
          <tr>
            <td><Ltr>latest</Ltr></td>
            <td>فقط برای آزمایش محلی</td>
            <td>بله</td>
          </tr>
        </tbody>
      </table>

      <h2>promote کردن همان ایمیج</h2>
      <p>
        بین محیط‌ها rebuild نکنید. همان ایمیجی که در staging تست شده را با تگ
        محیط بعدی منتشر کنید. این کار تضمین می‌کند بایت‌های اجراشده دقیقاً همان
        بایت‌های تست‌شده باشند.
      </p>
      <CodeBlock code={promotion} language="bash" filename="terminal" />

      <DeepDive title="Digest، immutable tag و سیاست registry">
        <DeepDiveSection title="پین کردن به Digest">
          <p>
            امن‌ترین راه ارجاع، استفاده از <Ltr>image@sha256:...</Ltr> است. Digest
            تغییرناپذیر است و هیچ‌کس نمی‌تواند محتوای آن را عوض کند. در
            Kubernetes و Dockerfile، پین کردن به Digest بازتولیدپذیری کامل می‌دهد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="تگ تغییرناپذیر">
          <p>
            بعضی registryها اجازه می‌دهند تگ را immutable کنند. آن‌وقت push دوباره
            با همان تگ رد می‌شود. این سیاست جلوی جابه‌جایی ناخواستهٔ نسخه‌ها را
            می‌گیرد و برای محیط تولید بسیار مناسب است.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="retention و پاک‌سازی">
          <p>
            هر تگ اضافه فضای registry را مصرف می‌کند. سیاست retention تعیین
            می‌کند کدام تگ‌ها نگه داشته شوند و کدام‌ها پس از مدتی حذف شوند. تگ
            نسخه‌دار و Digestهای ارجاع‌شده را حفظ کنید.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>استفاده از latest در تولید:</strong> نسخهٔ غیرقابل پیش‌بینی.
        </li>
        <li>
          <strong>rebuild بین محیط‌ها:</strong> ایمیج تست‌شده با ایمیج deployشده
          یکی نیست.
        </li>
        <li>
          <strong>تگ‌گذاری دستی و ناسازگار:</strong> نبود قرارداد مشترک در تیم.
        </li>
        <li>
          <strong>فراموش کردن تگ commit:</strong> سخت شدن ردیابی کد به ایمیج.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        تگ را بخشی از قرارداد انتشار بدانید: نسخهٔ دقیق، تگ commit و تگ محیطی
        داشته باشید، <Ltr>latest</Ltr> را برای تولید کنار بگذارید و همان ایمیج
        را بین محیط‌ها promote کنید. با این کار می‌دانید دقیقاً چه چیزی اجرا
        می‌شود.
      </p>
    </>
  )
}
