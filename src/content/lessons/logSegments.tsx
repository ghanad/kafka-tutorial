import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'
import { SparseIndexExplainer } from '../../components/simulators/SparseIndexExplainer'
import { TimeIndexExplainer } from '../../components/simulators/TimeIndexExplainer'

const inspectSegmentFiles = `# نگاه سریع به فایل‌های یک پارتیشن روی دیسک
ls -lh /var/lib/kafka/data/orders-0/

# نمونه خروجی
-rw-r--r-- 1 kafka kafka 1.0G  00000000000000000000.log
-rw-r--r-- 1 kafka kafka 2.1M  00000000000000000000.index
-rw-r--r-- 1 kafka kafka 1.4M  00000000000000000000.timeindex
-rw-r--r-- 1 kafka kafka 1.0G  00000000000001234567.log
-rw-r--r-- 1 kafka kafka 2.0M  00000000000001234567.index
-rw-r--r-- 1 kafka kafka 1.3M  00000000000001234567.timeindex
-rw-r--r-- 1 kafka kafka 8.0K  leader-epoch-checkpoint
-rw-r--r-- 1 kafka kafka 8.0K  partition.metadata`

const dumpSegments = `# دیدن محتوای داخلی یک سگمنت شامل آفست، موقعیت و timestamp
kafka-dump-log.sh \\
  --files /var/lib/kafka/data/orders-0/00000000000000000000.log \\
  --print-data-log | head -20`

const getOffsetsByTime = `# آفست اولین رکوردی که timestamp آن >= زمان داده‌شده است
# زمان همیشه به میلی‌ثانیه از epoch و بر مبنای UTC است
kafka-get-offsets.sh \\
  --bootstrap-server localhost:9092 \\
  --topic orders \\
  --time 1731928200000

# نمونه خروجی: نام پارتیشن و آفست پیدا شده
# orders:0:142857
# orders:1:98311

# دو مقدار ویژه در همین پارامتر:
#   --time -1   آخرین آفست یعنی log end offset
#   --time -2   اولین آفست در دسترس یعنی log start offset`

const seekByTime = `// جست‌وجوی آفست بر اساس زمان، سمت مصرف‌کننده
TopicPartition tp = new TopicPartition("orders", 0);

// آفست اولین رکوردی که timestamp آن >= زمان هدف است
Map<TopicPartition, OffsetAndTimestamp> found =
    consumer.offsetsForTimes(Map.of(tp, targetEpochMs));

OffsetAndTimestamp result = found.get(tp);
if (result == null) {
    // هنوز هیچ رکوردی با این زمان یا بعد از آن نوشته نشده
    consumer.seekToEnd(Set.of(tp));
} else {
    consumer.seek(tp, result.offset());
}`

const segmentConfig = `# نمونه تنظیمات مرتبط با سگمنت‌ها در server.properties
log.dirs=/var/lib/kafka/data
log.segment.bytes=1073741824
log.roll.hours=168
log.index.interval.bytes=4096
log.index.size.max.bytes=10485760
log.retention.hours=168`

export function LogSegmentsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        در درس قبل دیدیم که هر پارتیشن یک لاگ مستقل و فقط‌افزودنی است. حالا باید
        بپرسیم: این لاگ چطور روی دیسک ذخیره می‌شود؟ اگر یک پارتیشن سال‌ها پیام
        بگیرد، آیا یک فایل چند صد گیگابایتی خواهیم داشت؟ پاسخ کافکا{' '}
        <strong>سگمنت</strong> (<Ltr>Segment</Ltr>) است؛ تکه‌تکه کردن لاگ به
        فایل‌های کوچک‌تر با ایندکس‌های کمکی. این درس دقیقاً همان لایه‌ای است که
        تفاوت یک سیستم پیام‌رسان ساده با یک موتور ذخیره‌سازی حرفه‌ای را نشان می‌دهد.
      </p>

      <h2>۱. چرا یک فایل بزرگ کافی نیست؟</h2>
      <p>
        فرض کنید کل تاریخچه یک پارتیشن در یک فایل ۵۰۰ گیگابایتی ذخیره شود. سه
        مشکل جدی پیش می‌آید:
      </p>
      <ul>
        <li>
          <strong>حذف داده قدیمی سخت می‌شود:</strong> برای حذف پیام‌های ماه قبل
          باید داخل یک فایل غول‌پیکر بچرخید؛ کاری پرهزینه و خطرناک.
        </li>
        <li>
          <strong>پیدا کردن یک آفست کند می‌شود:</strong> برای رسیدن به آفست
          ۴۰۰ میلیون، باید از ابتدای فایل شمارش کنید.
        </li>
        <li>
          <strong>بازیابی و انتقال سخت می‌شود:</strong> کپی کردن یک فایل ۵۰۰
          گیگابایتی، حتی برای کپی‌برداری بین بروکرها، زمان‌بر است.
        </li>
      </ul>
      <p>
        راه‌حل کافکا همان کاری است که بسیاری از سیستم‌های بزرگ انجام می‌دهند: تقسیم
        لاگ به سگمنت‌های پشت‌سرهم. هر سگمنت یک بازه پیوسته از آفست‌ها را نگه
        می‌دارد و فقط <strong>سگمنت فعال</strong> (<Ltr>Active Segment</Ltr>) در
        حال دریافت نوشتن است. بقیه سگمنت‌ها بسته و تغییرناپذیرند.
      </p>

      <h2>۲. آناتومی یک پارتیشن روی دیسک</h2>
      <p>
        داده هر پارتیشن در یک پوشه به نام <code className="font-mono">topic-partition</code>{' '}
        نگهداری می‌شود؛ مثلاً <code className="font-mono">orders-0</code> برای
        پارتیشن صفر از تاپیک <Ltr className="font-mono">orders</Ltr>. داخل این پوشه،
        برای هر سگمنت سه فایل اصلی داریم:
      </p>
      <table>
        <thead>
          <tr>
            <th>فایل</th>
            <th>کاربرد</th>
            <th>نکته کلیدی</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <Ltr>.log</Ltr>
            </td>
            <td>خود رکوردها و دسته‌های رکورد (<Ltr>Record Batch</Ltr>)</td>
            <td>فقط‌افزودنی؛ داده اصلی اینجاست.</td>
          </tr>
          <tr>
            <td>
              <Ltr>.index</Ltr>
            </td>
            <td>نگاشت آفست به موقعیت فیزیکی در فایل لاگ</td>
            <td>متراکم (<Ltr>Sparse</Ltr>) است، نه برای هر رکورد.</td>
          </tr>
          <tr>
            <td>
              <Ltr>.timeindex</Ltr>
            </td>
            <td>نگاشت timestamp به آفست</td>
            <td>مبنای جست‌وجوی بر اساس زمان و سیاست نگهداری.</td>
          </tr>
        </tbody>
      </table>
      <p>
        کنار این سه فایلِ هر سگمنت، چند فایل در سطح خودِ پوشه پارتیشن هم وجود دارد
        که به یک سگمنت خاص تعلق ندارند. مهم‌ترینشان{' '}
        <Ltr>leader-epoch-checkpoint</Ltr> است که تاریخچه epoch رهبر را برای
        هماهنگ‌سازی نسخه‌ها پس از انتخاب رهبر جدید نگه می‌دارد، و{' '}
        <Ltr>partition.metadata</Ltr> که متادیتای پارتیشن (از جمله شناسه تاپیک) را
        در خود دارد.
      </p>
      <p>
        نام فایل‌ها با <strong>آفست پایه</strong> (<Ltr>Base Offset</Ltr>) آن سگمنت
        و به صورت ۲۰ رقمی صفرجلو شروع می‌شود؛ مثلاً سگمنتی که از آفست ۰ شروع می‌شود
        نام <code className="font-mono">00000000000000000000.log</code> دارد و
        سگمنت بعدی اگر از آفست ۱۲٬۳۴۵٬۶۷۸ شروع شود،{' '}
        <code className="font-mono">00000000000001234567.log</code> نام می‌گیرد.
        صفرجلو کردن باعث می‌شود ترتیب الفبایی نام فایل‌ها با ترتیب عددی آفست‌ها
        یکی باشد. توجه کنید که آفست پایه فقط یک مرز است و لزوماً به معنی وجود
        رکوردی با همان آفست در فایل نیست.
      </p>
      <CodeBlock
        code={inspectSegmentFiles}
        language="bash"
        filename="inspect-partition.sh"
      />

      <h2>۳. سگمنت فعال و لحظه چرخش (Roll)</h2>
      <p>
        در هر لحظه فقط یک سگمنت باز است و نوشتن روی آن انجام می‌شود. وقتی یکی از
        دو شرط زیر برقرار شود، کافکا سگمنت فعال را می‌بندد و یک سگمنت تازه با آفست
        پایه بعدی می‌سازد:
      </p>
      <ul>
        <li>
          حجم سگمنت به سقف <Ltr>log.segment.bytes</Ltr> برسد (پیش‌فرض ۱ گیبی‌بایت).
        </li>
        <li>
          عمر سگمنت از <Ltr>log.roll.ms</Ltr> یا <Ltr>log.roll.hours</Ltr> بیشتر
          شود (پیش‌فرض ۱۶۸ ساعت، یعنی ۷ روز).
        </li>
      </ul>
      <p>
        به این لحظه <Ltr>Log Roll</Ltr> می‌گویند. بعد از چرخش، سگمنت قبلی دیگر
        نوشتن نمی‌گیرد و فقط خوانده می‌شود؛ به همین دلیل می‌توان آن را به‌سادگی
        فشرده، منتقل یا در آینده حذف کرد. سگمنت فعال هیچ‌وقت توسط سیاست نگهداری
        حذف نمی‌شود؛ چون ممکن است هنوز در حال نوشتن باشد.
      </p>
      <Callout variant="info" title="چرخش به معنی بسته‌شدن فوری نیست">
        وقتی شرط چرخش برقرار می‌شود، کافکا سگمنت فعال را می‌بندد و سگمنت جدید
        می‌سازد، اما فایل قدیمی تا زمانی که سیاست‌های نگهداری اجازه ندهند، حذف
        نمی‌شود. «چرخش» و «حذف» دو مرحله کاملاً جدا هستند.
      </Callout>

      <h2>۴. داخل فایل .log چه خبر است؟</h2>
      <p>
        فایل لاگ دنباله‌ای از <Ltr>Record Batch</Ltr>هاست. کافکا پیام‌ها را تک‌تک
        در فایل نمی‌نویسد؛ پرودیوسر آن‌ها را در دسته‌های کوچک جمع می‌کند و هر دسته
        به صورت یک واحد فیزیکی نوشته می‌شود. هر رکورد در این دسته، آفست،
        timestamp، کلید، مقدار و هدرهای خود را دارد. آفست‌ها درون یک پارتیشن پیوسته
        و افزایشی‌اند.
      </p>
      <p>
        نکته مهم این است که نوشتن کافکا <strong>ترتیبی</strong> (<Ltr>Sequential</Ltr>)
        است. نوشتن تصادفی روی دیسک کند است؛ اما نوشتن پشت‌سرهم در انتهای فایل، حتی
        روی هارد دیسک معمولی هم سریع است. کافکا داده را به <strong>Page Cache</strong>{' '}
        سیستم‌عامل تحویل می‌دهد و خودش منتظر <Ltr>fsync</Ltr> هر پیام نمی‌ماند؛
        دوام نهایی از طریق کپی‌برداری روی چند بروکر تامین می‌شود.
      </p>
      <Callout variant="info" title="دوام، فقط کار Replication نیست">
        کپی‌برداری روی چند بروکر دوام را بالا می‌برد، اما تضمین مطلق نیست و به
        تنظیمات تولید هم بستگی دارد. با <Ltr>acks=1</Ltr> پرودیوسر فقط تأیید
        رهبر را می‌گیرد؛ اگر رهبر پیش از رسیدن نسخه به Replicaها از دست برود،
        ممکن است داده از بین برود. <Ltr>acks=all</Ltr> به‌همراه{' '}
        <Ltr>min.insync.replicas</Ltr> است که نوشتن را تا تأیید اعضای کافیِ{' '}
        <Ltr>ISR</Ltr> معطل نگه می‌دارد. حتی در این حالت هم تأیید Replicaها لزوماً
        به معنی <Ltr>fsync</Ltr> روی دیسک فیزیکی همه آن‌ها نیست.
      </Callout>
      <CodeBlock code={dumpSegments} language="bash" filename="dump-segment.sh" />

      <h2>۵. فایل .index: جست‌وجوی متراکم، نه کامل</h2>
      <p>
        اگر برای هر رکورد یک ورودی ایندکس بسازیم، حجم ایندکس تقریباً به اندازه خود
        داده‌ها می‌شود و مزیت آن از بین می‌رود. کافکا به جای آن از ایندکس{' '}
        <strong>متراکم</strong> استفاده می‌کند: به‌طور پیش‌فرض تقریباً هر{' '}
        <Ltr>log.index.interval.bytes</Ltr> بایت (۴۰۹۶ بایت) یک ورودی ساخته
        می‌شود که آفست را به موقعیت فیزیکی در فایل لاگ نگاشت می‌کند. «تقریباً» به
        این معناست که این فاصله دقیق نیست؛ کافکا بر اساس حجم نوشته‌شده و مرز{' '}
        <Ltr>Record Batch</Ltr>ها تصمیم می‌گیرد چه زمانی ورودی بعدی را اضافه کند.
        این همان معامله هوشمندانه‌ای است که کافکا را مقیاس‌پذیر می‌کند: ایندکس
        کوچک، جست‌وجوی سریع، و اسکن خطی کوتاه.
      </p>

      <DeepDive title="جزئیات پیاده‌سازی: محاسبه حجم ایندکس">
        <p>
          برای یک سگمنت ۱ گیبی‌بایتی، حداکثر حدود ۲۶۲٬۱۴۴ ورودی ایندکس لازم است و
          با هر ورودی ۸ بایت (۴ بایت آفست نسبی به‌علاوه ۴ بایت position در فایل
          لاگ)، حجم ایندکس حدود ۲ مگابایت می‌شود؛ یعنی کمتر از ۰٫۳ درصد حجم داده.
        </p>
      </DeepDive>
      <p>
        وقتی مصرف‌کننده آفست مشخصی را می‌خواهد، کافکا اول با جست‌وجوی دودویی روی
        لیست سگمنت‌ها سگمنت درست را پیدا می‌کند، بعد در فایل <Ltr>.index</Ltr>{' '}
        نزدیک‌ترین ورودی کوچک‌تر یا مساوی آفست هدف را پیدا می‌کند، و از همان موقعیت
        فیزیکی چند رکورد را جلو می‌رود تا به آفست دقیق برسد. به این روش{' '}
        <Ltr>Index + Scan</Ltr> می‌گویند.
      </p>
      <p>
        اگر این مسیر هنوز برایتان مبهم است، توضیح تعاملی زیر را گام‌به‌گام جلو
        ببرید: می‌بینید ایندکس چطور همراه نوشتن ساخته می‌شود، چرا برای هر رکورد
        ورودی ندارد، و یک درخواست <Ltr>fetch</Ltr> چطور از یک ورودی ایندکس به
        اسکن کوتاه در فایل لاگ می‌رسد.
      </p>

      <SparseIndexExplainer />

      <h2>۶. فایل .timeindex: پیدا کردن بر اساس زمان</h2>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        ایندکس بخش قبل همیشه با «آفست» شروع می‌شد: آفست را داریم و موقعیت فیزیکی را
        می‌خواهیم. اما بسیاری از پرس‌وجوهای واقعی با <strong>زمان</strong> شروع
        می‌شوند: «مصرف‌کننده‌ای یک ساعت قطع بوده؛ از پیام‌های ساعت ۱۰:۱۵ به بعد را از
        کجا بخواند؟» در این لحظه مصرف‌کننده هیچ آفستی ندارد. فایل{' '}
        <Ltr>.timeindex</Ltr> دقیقاً برای همین سؤال ساخته شده است: نگاشت زمان به
        آفست.
      </p>

      <p>
        اگر فقط می‌خواهید از این قابلیت استفاده کنید، از بلوک تاشوی زیر رد شوید و
        مستقیم سراغ بخش «کجا به کار می‌آید» بروید؛ آنچه در بلوک تاشو می‌آید
        جزئیات داخلی همین فایل است و برای استفاده روزمره لازم نیست.
      </p>

      <DeepDive title="جزئیات پیاده‌سازی: چرا .timeindex این‌طور ساخته شده؟">
        <DeepDiveSection title="چرا .index اینجا به کار نمی‌آید؟">
          <p>
            کلید <Ltr>.index</Ltr> آفست است؛ برای جست‌وجو باید آفست هدف را از قبل
            بدانید، ولی در پرس‌وجوی زمانی دقیقاً همان را نداریم. اگر{' '}
            <Ltr>.timeindex</Ltr> وجود نداشت، تنها راه این بود که از ابتدای سگمنت، هدر
            همه <Ltr>Record Batch</Ltr>ها خوانده شود تا اولین دسته‌ای با{' '}
            <Ltr>maxTimestamp</Ltr> بزرگ‌تر از هدف پیدا شود. برای یک سگمنت ۱ گیبی‌بایتی
            با ورودی هر ۴۰۹۶ بایت، این یعنی تا ۲۶۲٬۱۴۴ هدر batch و حدود ۱۶ مگابایت
            خواندن، آن هم فقط برای پیدا کردن «نقطه شروع» جست‌وجو و برای هر پارتیشن.
          </p>
          <p>
            با <Ltr>.timeindex</Ltr> همین کار با حدود ۱۸ مقایسه روی یک فایل چند مگابایتی
            که در حافظه map شده انجام می‌شود. این همان الگوی آشنای بخش قبل است: یک ایندکس
            کوچک و متراکم، به‌علاوه یک اسکن کوتاه.
          </p>

        </DeepDiveSection>

        <DeepDiveSection title="داخل .timeindex چه ثبت می‌شود؟">
          <p>
            هر ورودی <strong>۱۲ بایت</strong> است: ۸ بایت timestamp (میلی‌ثانیه از{' '}
            <Ltr>epoch</Ltr>) و ۴ بایت آفست نسبی (نسبت به <Ltr>baseOffset</Ltr> همان
            سگمنت، درست مثل <Ltr>.index</Ltr> که در بخش ۵ دیدیم). معنی هر ورودی
            <span dir="ltr" className="mx-1 font-mono">
              (T, O)
            </span>
            یک جمله کوتاه است:
          </p>
          <p className="rounded-xl bg-slate-100 p-4 text-center font-bold text-slate-800 dark:bg-slate-800/80 dark:text-slate-200">
            «بزرگ‌ترین timestamp دیده‌شده تا آفست O برابر T است؛ پس هر رکوردی با
            timestamp بزرگ‌تر از T حتماً بعد از O نوشته شده است.»
          </p>
          <table>
            <thead>
              <tr>
                <th>ویژگی</th>
                <th>
                  <Ltr>.index</Ltr>
                </th>
                <th>
                  <Ltr>.timeindex</Ltr>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>کلید ورودی</td>
                <td>
                  آفست نسبی (۴ بایت)
                </td>
                <td>timestamp (۸ بایت)</td>
              </tr>
              <tr>
                <td>مقدار ورودی</td>
                <td>position در فایل <Ltr>.log</Ltr> (۴ بایت)</td>
                <td>آفست نسبی (۴ بایت)</td>
              </tr>
              <tr>
                <td>اندازه هر ورودی</td>
                <td>۸ بایت</td>
                <td>۱۲ بایت</td>
              </tr>
              <tr>
                <td>ترتیب کلیدها</td>
                <td>صعودی؛ چون آفست همیشه زیاد می‌شود</td>
                <td>
                  اکیداً صعودی؛ چون «بزرگ‌ترین timestamp تا اینجا» ذخیره می‌شود
                </td>
              </tr>
              <tr>
                <td>پرس‌وجوی اصلی</td>
                <td>
                  خواندن از یک آفست (<Ltr>fetch</Ltr>)
                </td>
                <td>
                  یافتن آفست از یک زمان (<Ltr>ListOffsets</Ltr>)
                </td>
              </tr>
            </tbody>
          </table>

        </DeepDiveSection>

        <DeepDiveSection title="چرا «بزرگ‌ترین timestamp تا اینجا» و نه timestamp همان رکورد؟">
          <p>
            اگر ترتیب timestampها همیشه صعودی بود، ثبت timestamp خود رکورد کافی بود.
            اما timestamp پیش‌فرض کافکا <Ltr>CreateTime</Ltr> است؛ یعنی همان زمانی که
            تولیدکننده (<Ltr>Producer</Ltr>) هنگام ساختن پیام داشته است. ساعت
            تولیدکننده‌ها هماهنگ نیست، پیام می‌تواند با تاخیر برسد و timestamp
            قدیمی‌تری داشته باشد. اگر ورودی‌های ایندکس
            هم مثل خود لاگ می‌توانستند عقب بروند، فایل مرتب نبود و جست‌وجوی دودویی
            بی‌معنا می‌شد.
          </p>
          <p>
            کافکا با ثبت «بزرگ‌ترین timestamp دیده‌شده تا این آفست» تضمین می‌کند
            ورودی‌های <Ltr>.timeindex</Ltr> همیشه <strong>اکیداً صعودی</strong> بمانند و
            ورودی تکراری هم ساخته نشود. همین دو ویژگی است که جمله بالا را معتبر نگه
            می‌دارد و جست‌وجوی دودویی را ممکن می‌کند. به همین دلیل تعداد ورودی‌های
            <Ltr>.timeindex</Ltr> می‌تواند از <Ltr>.index</Ltr> کمتر باشد: هر دو با یک
            تریگر (هر <Ltr>log.index.interval.bytes</Ltr> بایت) ساخته می‌شوند، اما
            <Ltr>.timeindex</Ltr> فقط وقتی ورودی می‌گیرد که timestamp تازه‌ای از
            بزرگ‌ترین مقدار قبلی بزرگ‌تر شده باشد.
          </p>

        </DeepDiveSection>

        <DeepDiveSection title="الگوریتم کامل: از timestamp تا رکورد">
          <p>
            یک درخواست <Ltr>offsetsForTimes</Ltr> در عمل از پنج گام می‌گذرد. توجه کنید
            که دو ایندکس اینجا دست‌به‌دست هم می‌دهند: یکی زمان را به آفست تبدیل می‌کند،
            دیگری آفست را به موقعیت فیزیکی.
          </p>
          <ol>
            <li>
              <strong>انتخاب سگمنت:</strong> کافکا اولین سگمنتی را برمی‌دارد که
              بزرگ‌ترین timestamp آن از هدف بزرگ‌تر یا مساوی باشد. سگمنت‌های قدیمی‌تر
              اصلاً باز نمی‌شوند. اگر هیچ سگمنتی این شرط را نداشته باشد، یعنی هنوز
              رکوردی با آن زمان نوشته نشده و پاسخ خالی است.
            </li>
            <li>
              <strong>جست‌وجوی دودویی در <Ltr>.timeindex</Ltr>:</strong> بزرگ‌ترین
              ورودی با timestamp کوچک‌تر یا مساوی هدف پیدا می‌شود؛ یعنی{' '}
              <span dir="ltr" className="mx-1 font-mono">
                (T, O)
              </span>
              . اگر هدف از اولین ورودی هم قدیمی‌تر باشد، کافکا از ابتدای همان سگمنت
              شروع می‌کند.
            </li>
            <li>
              <strong>پرش فیزیکی با <Ltr>.index</Ltr>:</strong> آفست O در{' '}
              <Ltr>.index</Ltr> به position تبدیل می‌شود. این دقیقاً همان مسیری است که
              در بخش ۵ طی کردیم.
            </li>
            <li>
              <strong>اسکن دسته‌محور:</strong> از آن position به بعد، هدر هر{' '}
              <Ltr>Record Batch</Ltr> خوانده می‌شود. اگر <Ltr>maxTimestamp</Ltr> دسته
              کمتر از هدف باشد، کل دسته یک‌جا رد می‌شود؛ بدون باز کردن تک‌تک رکوردها. در
              اولین دسته‌ای که شرط را دارد، رکوردها خوانده می‌شوند تا اولین رکورد با
              timestamp بزرگ‌تر یا مساوی هدف در <strong>ترتیب آفست</strong> پیدا شود.
            </li>
            <li>
              <strong>در صورت نبود جواب:</strong> اگر سگمنت تمام شد و رکورد واجد شرطی
              نبود، جست‌وجو در سگمنت بعدی تکرار می‌شود.
            </li>
          </ol>
        </DeepDiveSection>

        <DeepDiveSection title="محاسبه عددی: چرا این طراحی مقیاس‌پذیر است">
          <table>
            <thead>
              <tr>
                <th>مورد</th>
                <th>مقدار</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>حداکثر ورودی ایندکس در سگمنت ۱ گیبی‌بایتی</td>
                <td>۱ گیبی‌بایت ÷ ۴۰۹۶ بایت = ۲۶۲٬۱۴۴</td>
              </tr>
              <tr>
                <td>حجم <Ltr>.timeindex</Ltr></td>
                <td>۲۶۲٬۱۴۴ × ۱۲ بایت = ۳٬۱۴۵٬۷۲۸ بایت ≈ ۳ مگابایت</td>
              </tr>
              <tr>
                <td>حجم <Ltr>.index</Ltr></td>
                <td>۲۶۲٬۱۴۴ × ۸ بایت = ۲٬۰۹۷٬۱۵۲ بایت ≈ ۲ مگابایت</td>
              </tr>
              <tr>
                <td>سربار ایندکس‌ها نسبت به داده</td>
                <td>حدود ۵ مگابایت، یعنی کمتر از ۰٫۵ درصد</td>
              </tr>
              <tr>
                <td>عمق جست‌وجوی دودویی</td>
                <td>۱۸ مقایسه (۲ به توان ۱۸ = ۲۶۲٬۱۴۴)</td>
              </tr>
              <tr>
                <td>بدون <Ltr>.timeindex</Ltr></td>
                <td>خواندن تا ۲۶۲٬۱۴۴ هدر batch برای هر پرس‌وجو</td>
              </tr>
            </tbody>
          </table>
          <p>
            به همین دلیل سقف پیش‌فرض <Ltr>log.index.size.max.bytes</Ltr> که ۱۰ مگابایت
            است برای یک سگمنت ۱ گیبی‌بایتی کافی است. البته اگر{' '}
            <Ltr>log.index.interval.bytes</Ltr> را کم کنید، تعداد ورودی‌ها زیاد می‌شود و
            پر شدن ایندکس می‌تواند باعث چرخش زودتر سگمنت شود.
          </p>

        </DeepDiveSection>

        <DeepDiveSection title="دو نکته عمیق‌تر درباره timestamp">
          <ul>
            <li>
              <strong>timestampهای یکسان:</strong> ورودی فقط وقتی ساخته می‌شود که
              timestamp جدید اکیداً بزرگ‌تر باشد. اگر همه رکوردهای یک سگمنت دقیقاً یک
              timestamp داشته باشند، ایندکس عملاً یک ورودی دارد و جست‌وجو به اسکن از
              ابتدای سگمنت تبدیل می‌شود.
            </li>
            <li>
              <strong>نوع timestamp:</strong> با <Ltr>LogAppendTime</Ltr> زمان لحظه
              نوشتن روی بروکر ثبت می‌شود؛ نتیجه ترتیب زمانی تضمین‌شده و جست‌وجوی زمانی
              دقیق‌تری دارد، ولی زمان اصلی رویداد از دست می‌رود. با <Ltr>CreateTime</Ltr>{' '}
              زمان رویداد حفظ می‌شود اما بی‌نظمی ممکن است.
            </li>
          </ul>
        </DeepDiveSection>
      </DeepDive>

      <h3>کجا به کار می‌آید و چطور استفاده می‌شود؟</h3>
      <table>
        <thead>
          <tr>
            <th>توضیح</th>
            <th>لایه</th>
            <th dir="ltr" className="text-left">API</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              مصرف‌کننده می‌پرسد «از زمان X به بعد کدام آفست؟» و همان را{' '}
              <Ltr>seek</Ltr> می‌کند.
            </td>
            <td>مصرف‌کننده</td>
            <td dir="ltr" className="text-left">
              <Ltr>consumer.offsetsForTimes</Ltr>
            </td>
          </tr>
          <tr>
            <td>همان پرس‌وجو در سطح ادمین؛ مبنای ابزارهای پایش و بازپخش.</td>
            <td>ادمین</td>
            <td dir="ltr" className="text-left">
              <Ltr>AdminClient.listOffsets</Ltr>
            </td>
          </tr>
          <tr>
            <td>معادل خط فرمان همین جست‌وجو، برای عیب‌یابی سریع.</td>
            <td>خط فرمان</td>
            <td dir="ltr" className="text-left">
              <Ltr>kafka-get-offsets.sh --time</Ltr>
            </td>
          </tr>
          <tr>
            <td>
              کافکا برای تصمیم «کل این سگمنت حذف شود یا نه» به بزرگ‌ترین timestamp
              سگمنت نگاه می‌کند که همان آخرین ورودی <Ltr>.timeindex</Ltr> آن است.
            </td>
            <td>داخلی بروکر</td>
            <td dir="ltr" className="text-left">
              <Ltr>log.retention.ms</Ltr>
            </td>
          </tr>
          <tr>
            <td>
              برای «شروع از یک timestamp» از همین API استفاده می‌کنند و بعد خودشان
              جریان را پردازش می‌کنند.
            </td>
            <td>کتابخانه</td>
            <td dir="ltr" className="text-left">
              <Ltr>Kafka Streams</Ltr> / <Ltr>Flink</Ltr>
            </td>
          </tr>
        </tbody>
      </table>
      <CodeBlock
        code={getOffsetsByTime}
        language="bash"
        filename="get-offsets-by-time.sh"
      />
      <CodeBlock code={seekByTime} language="java" filename="SeekByTime.java" />

      <h3>سه رفتار مرزی که در عمل غافلگیرکننده‌اند</h3>
      <ul>
        <li>
          <strong>هدف بعد از آخرین رکورد:</strong> پاسخ خالی است (در پروتکل آفست
          برابر با <Ltr>-1</Ltr>)، چون چنین رکوردی هنوز نوشته نشده. مصرف‌کننده باید{' '}
          <Ltr>seekToEnd</Ltr> کند یا بعداً دوباره بپرسد.
        </li>
        <li>
          <strong>هدف قدیمی‌تر از ابتدای لاگ:</strong> کافکا از ابتدای لاگِ در دسترس
          شروع می‌کند و اولین رکورد موجود را برمی‌گرداند، چون timestamp آن از هدف
          بزرگ‌تر است.
        </li>
        <li>
          <strong>ترتیب زمانی بعد از پاسخ تضمین نمی‌شود:</strong> آفست برگشتی
          اولین رکورد با timestamp بزرگ‌تر یا مساوی هدف در ترتیب آفست است؛ اما
          رکوردهای بعد از آن می‌توانند timestamp کوچک‌تری داشته باشند. اگر منطق شما
          به ترتیب زمانی نیاز دارد، باید خودتان بافر یا مرتب‌سازی کنید.
        </li>
      </ul>
      <Callout variant="danger" title="فرستادن ساعت محلی به‌جای epoch میلی‌ثانیه">
        timestamp در کافکا یک عدد ۸ بایتی است: میلی‌ثانیه از{' '}
        <Ltr>1970-01-01 UTC</Ltr>. نه رشته تاریخ، نه ساعت محلی، نه ثانیه. اگر ساعت
        ۱۰:۱۵ تهران را بدون تبدیل منطقه زمانی به میلی‌ثانیه تبدیل کنید، جست‌وجو ۳
        ساعت و ۳۰ دقیقه جابه‌جا می‌شود. همیشه از <Ltr>Instant</Ltr> یا{' '}
        <Ltr>ZonedDateTime.toInstant()</Ltr> استفاده کنید.
      </Callout>
      <Callout variant="warning" title="null یعنی «هنوز نیست»، نه «خطا»">
        خروجی <Ltr>offsetsForTimes</Ltr> برای پارتیشنی که رکورد واجد شرط ندارد{' '}
        <Ltr>null</Ltr> است. این یک خطا نیست؛ یعنی تا این لحظه رکوردی با آن زمان یا
        بعد از آن نوشته نشده. کدهایی که این حالت را مدیریت نمی‌کنند هنگام
        فراخوانی <Ltr>result.offset()</Ltr> با <Ltr>NullPointerException</Ltr>{' '}
        غافلگیر می‌شوند.
      </Callout>

      <p>
        برای دیدن اینکه این ایندکس هنگام نوشتن چطور ساخته می‌شود، شبیه‌ساز تعاملی
        زیر را گام‌به‌گام جلو ببرید: می‌بینید چرا رکوردی با timestamp قدیمی‌تر ورودی
        جدید نمی‌سازد و یک <Ltr>ListOffsets</Ltr> چطور از یک ورودی زمان به یک
        ورودی آفست و بعد به یک اسکن کوتاه می‌رسد.
      </p>

      <TimeIndexExplainer />

      <h2>۷. تنظیمات مهم سگمنت</h2>
      <table>
        <thead>
          <tr>
            <th>اثر تغییر</th>
            <th dir="ltr" className="text-left">Default</th>
            <th dir="ltr" className="text-left">تنظیم</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              کوچک‌تر = چرخش بیشتر، فایل‌های بیشتر و حذف ریزتر؛ بزرگ‌تر = فایل‌های
              بزرگ‌تر و بازیابی کندتر.
            </td>
            <td dir="ltr" className="text-left">1073741824 (1 GiB)</td>
            <td dir="ltr" className="text-left">
              <Ltr>log.segment.bytes</Ltr>
            </td>
          </tr>
          <tr>
            <td>حداکثر عمر سگمنت فعال را تعیین می‌کند.</td>
            <td dir="ltr" className="text-left">168 hours</td>
            <td dir="ltr" className="text-left">
              <Ltr>log.roll.ms</Ltr> / <Ltr>log.roll.hours</Ltr>
            </td>
          </tr>
          <tr>
            <td>
              فاصله ورودی‌های ایندکس؛ کوچک‌تر = ایندکس بزرگ‌تر و اسکن کوتاه‌تر.
            </td>
            <td dir="ltr" className="text-left">4096</td>
            <td dir="ltr" className="text-left">
              <Ltr>log.index.interval.bytes</Ltr>
            </td>
          </tr>
          <tr>
            <td>سقف حجم فایل ایندکس هر سگمنت.</td>
            <td dir="ltr" className="text-left">10485760 (10 MB)</td>
            <td dir="ltr" className="text-left">
              <Ltr>log.index.size.max.bytes</Ltr>
            </td>
          </tr>
          <tr>
            <td>مدت نگهداری داده؛ در درس بعدی مفصل بررسی می‌شود.</td>
            <td dir="ltr" className="text-left">168 hours</td>
            <td dir="ltr" className="text-left">
              <Ltr>log.retention.hours</Ltr>
            </td>
          </tr>
        </tbody>
      </table>
      <CodeBlock code={segmentConfig} language="bash" filename="server.properties" />

      <h2>اشتباه‌های رایج</h2>
      <Callout variant="danger" title="حذف دستی فایل‌های سگمنت">
        هرگز فایل‌های <Ltr>.log</Ltr> یا <Ltr>.index</Ltr> را مستقیم از پوشه
        پارتیشن پاک نکنید. کافکا از روی نام فایل‌ها و متادیتا وضعیت را می‌فهمد و
        حذف دستی می‌تواند باعث ناسازگاری ایندکس و لاگ، خطای بازیابی یا از دست رفتن
        داده شود. برای حذف از دستور <Ltr>kafka-delete-records.sh</Ltr> یا تنظیم
        retention استفاده کنید.
      </Callout>
      <Callout variant="warning" title="انتظار ایندکس برای هر رکورد">
        <Ltr>.index</Ltr> متراکم است؛ ندیدن یک آفست در ایندکس به معنی نبودن آن
        رکورد نیست. کافکا از آخرین ورودی ایندکس شروع می‌کند و چند رکورد را خطی
        می‌خواند. اگر ابزار جانبی‌ای می‌سازید که مستقیماً روی فایل‌ها کار می‌کند،
        باید همین منطق را پیاده کنید.
      </Callout>
      <Callout variant="warning" title="سگمنت‌های خیلی کوچک">
        تنظیم <Ltr>log.segment.bytes</Ltr> روی چند مگابایت، تعداد فایل‌ها را چند
        برابر می‌کند. فایل‌های زیاد یعنی فایل‌هندل بیشتر، متادیتای بیشتر برای
        فهرست کردن و حذف، و سربار بیشتر. مقادیر پیش‌فرض برای اکثر بارها منطقی‌اند.
      </Callout>
      <Callout variant="info" title="kafka-dump-log برای دیباگ است، نه عملیات">
        ابزار <Ltr>kafka-dump-log.sh</Ltr> محتوای داخلی سگمنت را برای بررسی نشان
        می‌دهد؛ اما آن را روی خوشه در حال تولید با فایل‌های حجیم اجرا نکنید. این
        ابزار برای عیب‌یابی و آموزش است.
      </Callout>

      <h2>جمع‌بندی</h2>
      <ul className="rounded-xl bg-slate-100 p-4 font-bold text-slate-800 dark:bg-slate-800/80 dark:text-slate-200">
        <li>هر پارتیشن به چند سگمنت تقسیم می‌شود؛ فقط یکی فعال است.</li>
        <li>هر سگمنت سه فایل اصلی دارد: .log، .index و .timeindex.</li>
        <li>نام سگمنت با آفست پایه ۲۰ رقمی مشخص می‌شود.</li>
        <li>نوشتن ترتیبی و استفاده از Page Cache، رمز سرعت کافکا است.</li>
        <li>ایندکس متراکم است؛ خواندن = جست‌وجوی دودویی + اسکن کوتاه.</li>
        <li>
          <Ltr>.timeindex</Ltr> تقریباً هر ۴۰۹۶ بایت (و فقط وقتی بزرگ‌ترین
          timestamp تغییر کند) یک ورودی ۱۲ بایتی دارد؛ ورودی‌هایش همیشه اکیداً
          صعودی‌اند.
        </li>
        <li>
          جست‌وجوی زمانی = انتخاب سگمنت، جست‌وجوی دودویی در زمان، پرش با{' '}
          <Ltr>.index</Ltr> و اسکن چند batch.
        </li>
      </ul>
      <p>
        حالا که می‌دانیم داده‌ها در کدام فایل‌ها می‌نشینند، در درس بعدی به سراغ
        سؤال طبیعی بعدی می‌رویم: چه زمانی و چگونه کافکا این فایل‌ها را پاک می‌کند؟
        با <Ltr>Retention</Ltr> و <Ltr>Log Compaction</Ltr> آشنا می‌شویم.
      </p>
    </>
  )
}
