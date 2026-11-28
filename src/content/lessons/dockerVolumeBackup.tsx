import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const backupVolume = `# پشتیبان‌گیری از Volume در یک فایل tar روی میزبان
docker run --rm \\
  -v app-data:/data:ro \\
  -v "$(pwd)":/backup \\
  alpine tar czf /backup/app-data.tar.gz -C /data .`

const restoreVolume = `# بازگردانی از فایل tar به Volume
docker run --rm \\
  -v app-data:/data \\
  -v "$(pwd)":/backup \\
  alpine sh -c 'rm -rf /data/* && tar xzf /backup/app-data.tar.gz -C /data'`

const dumpDatabase = `# برای پایگاه‌داده، dump منطقی مطمئن‌تر از کپی فایل است
docker exec db pg_dump -U postgres app > app.sql

# بازگردانی
docker exec -i db psql -U postgres app < app.sql`

export function DockerVolumeBackupContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        Volume داده را پایدار نگه می‌دارد، اما پایدار بودن با پشتیبان‌گیری یکی
        نیست. اگر Volume را اشتباهی پاک کنید یا دیسک خراب شود، داده از بین
        می‌رود. در این درس الگوی استاندارد پشتیبان‌گیری و بازگردانی Volume را با
        یک کانتینر کمکی می‌بینیم.
      </p>

      <h2>ایدهٔ اصلی</h2>
      <p>
        Volume یک مسیر روی میزبان است، اما مسیر واقعی‌اش را نباید دستی حدس بزنید.
        راه امن این است که Volume را به یک کانتینر موقت متصل کنید و داده را از
        داخل همان کانتینر به یک مسیر میزبان (یا مقصد دیگر) کپی کنید. این کانتینر
        کمکی فقط برای پشتیبان‌گیری اجرا می‌شود و بعد حذف می‌شود.
      </p>

      <h2>پشتیبان‌گیری</h2>
      <CodeBlock code={backupVolume} language="bash" filename="terminal" />
      <p>
        در این دستور، Volume با حالت <Ltr>:ro</Ltr> متصل شده تا پشتیبان‌گیری
        داده را تغییر ندهد و پوشهٔ فعلی میزبان به <Ltr>/backup</Ltr> وصل شده تا
        فایل <Ltr>tar.gz</Ltr> بیرون از کانتینر بماند.
      </p>

      <h2>بازگردانی</h2>
      <CodeBlock code={restoreVolume} language="bash" filename="terminal" />
      <p>
        قبل از بازگردانی، محتوای فعلی Volume پاک می‌شود تا فایل‌های قدیمی با
        دادهٔ جدید قاطی نشوند. این کار را فقط وقتی انجام دهید که مطمئن هستید
        نسخهٔ فعلی را لازم ندارید.
      </p>
      <Callout variant="danger" title="بازگردانی داده را جایگزین می‌کند">
        دستور بازگردانی با <Ltr>rm -rf</Ltr> شروع می‌شود و هر چیزی را که در
        Volume است پاک می‌کند. اول از نسخهٔ فعلی پشتیبان بگیرید، بعد بازگردانی
        کنید.
      </Callout>

      <h2>پایگاه‌داده را چطور پشتیبان بگیریم؟</h2>
      <p>
        کپی خام فایل‌های یک پایگاه‌دادهٔ در حال اجرا ممکن است ناسازگار باشد.
        برای <Ltr>PostgreSQL</Ltr>، <Ltr>MySQL</Ltr> و مشابه آن‌ها بهتر است
        سرویس را متوقف کنید یا از ابزار dump منطقی استفاده کنید.
      </p>
      <CodeBlock code={dumpDatabase} language="bash" filename="terminal" />

      <DeepDive title="جزئیات tar، مالکیت و پشتیبان‌گیری از Bind Mount">
        <DeepDiveSection title="حفظ مالکیت با tar">
          <p>
            گزینهٔ <Ltr>-p</Ltr> در <Ltr>tar</Ltr> مجوزها و مالکیت را حفظ می‌کند.
            اگر فایل‌ها با کاربر خاصی اجرا می‌شوند، بازگردانی بدون حفظ مالکیت
            می‌تواند خطای <Ltr>Permission Denied</Ltr> بسازد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="پشتیبان‌گیری از Bind Mount">
          <p>
            برای <Ltr>Bind Mount</Ltr> لازم نیست کانتینر کمکی بسازید؛ چون مسیر
            روی میزبان مشخص است و می‌توانید مستقیم با <Ltr>tar</Ltr> پشتیبان
            بگیرید. مزیت روش کانتینر کمکی، یکسان بودن آن برای Volume و Bind
            Mount است.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="انتقال به مقصد دور">
          <p>
            در تولید، فایل tar را روی همان میزبان نگه ندارید. آن را به
            ذخیره‌سازی جداگانه یا فضای ابری منتقل کنید و دورهٔ نگه‌داری مشخصی
            تعیین کنید.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>پشتیبان‌گیری از پایگاه‌دادهٔ در حال اجرا با کپی خام:</strong>
          فایل ناسازگار.
        </li>
        <li>
          <strong>نگه‌داری پشتیبان روی همان دیسک:</strong> خرابی دیسک هر دو نسخه
          را از بین می‌برد.
        </li>
        <li>
          <strong>بازگردانی بدون تست:</strong> کشف خرابی پشتیبان در لحظهٔ بحران.
        </li>
        <li>
          <strong>فراموش کردن مالکیت فایل:</strong> خطای دسترسی پس از بازگردانی.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        پشتیبان‌گیری از Volume با یک کانتینر کمکی و <Ltr>tar</Ltr> ساده و
        قابل‌اعتماد است. برای پایگاه‌داده از dump منطقی استفاده کنید، پشتیبان را
        جای دیگری نگه دارید و بازگردانی را قبل از نیاز واقعی تمرین کنید.
      </p>
    </>
  )
}
