import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'
import { RedisStreamsExplainer } from '../../components/simulators/RedisStreamsExplainer'
import { RedisPubSubExplainer } from '../../components/simulators/RedisPubSubExplainer'

export function RedisStreamsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        فرض کنید در یک فروشگاه اینترنتی، بعد از ثبت هر سفارش باید چند کار انجام
        شود؛ ارسال پیامک، به‌روزرسانی موجودی انبار و صدور فاکتور.
      </p>
      <p>
        لازم نیست کاربر منتظر انجام همه این کارها بماند. می‌توانیم رویداد ثبت
        سفارش را در <Ltr>Redis</Ltr> ذخیره کنیم تا سرویس‌های مختلف آن را دریافت
        و پردازش کنند.
      </p>
      <p>
        اما اگر سرویس ارسال پیامک برای چند دقیقه از دسترس خارج شود، چه اتفاقی
        برای سفارش‌های این مدت می‌افتد؟ اینجاست که{' '}
        <strong>
          <Ltr>Redis Streams</Ltr>
        </strong>{' '}
        به کار می‌آید.
      </p>

      <h2>Stream چیست؟</h2>
      <p>
        <Ltr>Stream</Ltr> یک ساختار داده در <Ltr>Redis</Ltr> برای ثبت و نگهداری
        دنباله‌ای از رویدادهاست. می‌توانید آن را مانند یک دفتر ثبت وقایع در نظر
        بگیرید که اطلاعات جدید به انتهای آن اضافه می‌شوند.
      </p>
      <p>
        هر پیام در <Ltr>Stream</Ltr> یک شناسه یکتا و مجموعه‌ای از فیلدها و
        مقادیر دارد.
      </p>
      <CodeBlock
        language="text"
        code={`Stream: orders

1710000000000-0 → order_id: 101, amount: 500
1710000000100-0 → order_id: 102, amount: 800
1710000000200-0 → order_id: 103, amount: 300`}
      />
      <p>
        نکته مهم این است که <strong>خواندن پیام باعث حذف آن نمی‌شود.</strong>{' '}
        بنابراین سرویس‌های مختلف می‌توانند یک پیام را مستقل از یکدیگر بخوانند.
      </p>

      <h2>افزودن پیام با XADD</h2>
      <p>
        برای ثبت یک سفارش در <Ltr>Stream</Ltr> از دستور <Ltr>XADD</Ltr> استفاده
        می‌کنیم:
      </p>
      <CodeBlock
        language="bash"
        code={`XADD orders * order_id 101 amount 500`}
      />
      <p>خروجی نمونه:</p>
      <CodeBlock language="text" code={`"1710000000000-0"`} />
      <p>در این دستور:</p>
      <ul>
        <li>
          <Ltr>orders</Ltr> نام <Ltr>Stream</Ltr> است.
        </li>
        <li>
          <Ltr>*</Ltr> یعنی <Ltr>Redis</Ltr> خودش شناسه پیام را تولید کند.
        </li>
        <li>
          <Ltr>order_id</Ltr> و <Ltr>amount</Ltr> اطلاعات سفارش هستند.
        </li>
      </ul>
      <p>
        شناسه تولیدشده از زمان برحسب میلی‌ثانیه و یک شماره ترتیبی تشکیل شده
        است. اگر دو پیام در یک میلی‌ثانیه ثبت شوند، شماره ترتیبی آن‌ها را از هم
        جدا می‌کند. <Ltr>Redis</Ltr> با استفاده از این شناسه‌ها ترتیب پیام‌ها را
        حفظ می‌کند.
      </p>
      <p>دو سفارش دیگر هم اضافه کنیم:</p>
      <CodeBlock
        language="bash"
        code={`XADD orders * order_id 102 amount 800
XADD orders * order_id 103 amount 300`}
      />

      <h2>خواندن پیام‌ها با XREAD</h2>
      <p>
        برای خواندن پیام‌های <Ltr>Stream</Ltr> از دستور <Ltr>XREAD</Ltr> استفاده
        می‌کنیم:
      </p>
      <CodeBlock
        language="bash"
        code={`XREAD COUNT 2 STREAMS orders 0-0`}
      />
      <p>خروجی ساده‌شده:</p>
      <CodeBlock
        language="text"
        code={`1710000000000-0 → order_id: 101, amount: 500
1710000000100-0 → order_id: 102, amount: 800`}
      />
      <p>
        مقدار <Ltr>0-0</Ltr> یعنی خواندن را از ابتدای <Ltr>Stream</Ltr> شروع کن
        و <Ltr>COUNT 2</Ltr> یعنی حداکثر دو پیام برگردان.
      </p>
      <p>
        برای ادامه خواندن، کافی است شناسه آخرین پیام دریافتی را به{' '}
        <Ltr>Redis</Ltr> بدهیم:
      </p>
      <CodeBlock
        language="bash"
        code={`XREAD STREAMS orders 1710000000100-0`}
      />
      <CodeBlock
        language="text"
        code={`1710000000200-0 → order_id: 103, amount: 300`}
      />
      <p>
        در این روش، خود برنامه مسئول نگهداری آخرین شناسه خوانده‌شده است.
      </p>
      <Callout variant="warning" title="شناسه خواندن را گم نکنید">
        <p>
          اگر آخرین شناسه را فقط در حافظه برنامه نگه دارید و برنامه ری‌استارت
          شود، ممکن است پیام‌ها را دوباره بخوانید یا با شروع از <Ltr>$</Ltr>{' '}
          بخشی از پیام‌ها را از دست بدهید. برای هماهنگی بین چند مصرف‌کننده و
          نگهداری وضعیت تحویل، از <Ltr>Consumer Group</Ltr> استفاده کنید.
        </p>
      </Callout>

      <h3>منتظر ماندن برای پیام‌های جدید</h3>
      <p>
        اگر بخواهیم فقط سفارش‌هایی را دریافت کنیم که از این لحظه به بعد ثبت
        می‌شوند، می‌توانیم بنویسیم:
      </p>
      <CodeBlock
        language="bash"
        code={`XREAD BLOCK 5000 STREAMS orders $`}
      />
      <p>
        علامت <Ltr>$</Ltr> به انتهای فعلی <Ltr>Stream</Ltr> اشاره می‌کند و{' '}
        <Ltr>BLOCK 5000</Ltr> به <Ltr>Redis</Ltr> می‌گوید حداکثر پنج ثانیه
        منتظر پیام جدید بماند. اگر مقدار <Ltr>BLOCK</Ltr> را <Ltr>0</Ltr>{' '}
        بگذاریم، انتظار نامحدود می‌شود.
      </p>
      <p>
        به این ترتیب، برنامه مجبور نیست مرتباً از <Ltr>Redis</Ltr> بپرسد که آیا
        پیام جدیدی وجود دارد یا نه.
      </p>

      <h2>Consumer Group چیست؟</h2>
      <p>
        فرض کنید تعداد سفارش‌های فروشگاه زیاد شده و یک پردازشگر به‌تنهایی
        نمی‌تواند همه آن‌ها را پردازش کند.
      </p>
      <p>
        تصمیم می‌گیریم سه پردازشگر یا <Ltr>Worker</Ltr> اجرا کنیم.
      </p>
      <p>
        اگر هر سه از <Ltr>XREAD</Ltr> استفاده کنند، ممکن است هر سه یک سفارش را
        دریافت و پردازش کنند. درحالی‌که ما می‌خواهیم سفارش‌ها بین آن‌ها تقسیم
        شوند.
      </p>
      <p>
        <strong>
          <Ltr>Consumer Group</Ltr> یا گروه مصرف‌کنندگان، امکان تقسیم پیام‌ها بین
          چند مصرف‌کننده را فراهم می‌کند.
        </strong>
      </p>
      <CodeBlock
        language="text"
        code={`            Stream: orders
          [101] [102] [103]
                 │
          Consumer Group
        ┌────────┼────────┐
        ↓        ↓        ↓
     Worker 1 Worker 2 Worker 3
       101      102      103`}
      />
      <p>
        ابتدا یک گروه به نام <Ltr>processing</Ltr> ایجاد می‌کنیم:
      </p>
      <CodeBlock
        language="bash"
        code={`XGROUP CREATE orders processing 0-0`}
      />
      <p>
        مقدار <Ltr>0-0</Ltr> یعنی گروه از ابتدای <Ltr>Stream</Ltr> بخواند تا
        سفارش‌های موجود هم تحویل داده شوند؛ اگر به‌جای آن <Ltr>$</Ltr> بنویسیم،
        گروه فقط پیام‌های تازه بعد از ساخت گروه را می‌بیند.
      </p>
      <p>حالا Worker اول یک پیام درخواست می‌کند:</p>
      <CodeBlock
        language="bash"
        code={`XREADGROUP GROUP processing worker-1 COUNT 1 STREAMS orders >`}
      />
      <CodeBlock language="text" code={`order_id: 101, amount: 500`} />
      <p>Worker دوم نیز یک پیام درخواست می‌کند:</p>
      <CodeBlock
        language="bash"
        code={`XREADGROUP GROUP processing worker-2 COUNT 1 STREAMS orders >`}
      />
      <CodeBlock language="text" code={`order_id: 102, amount: 800`} />
      <p>
        علامت <Ltr>&gt;</Ltr> یعنی پیام‌هایی را دریافت کن که تاکنون به هیچ‌کدام
        از اعضای این گروه تحویل داده نشده‌اند.
      </p>
      <p>
        همان‌طور که می‌بینید، <Ltr>Redis</Ltr> دو سفارش متفاوت را به دو{' '}
        <Ltr>Worker</Ltr> تحویل داده است.
      </p>
      <p>
        در نمایش گام‌به‌گام زیر، این دو روش را کنار هم می‌بینید: دو خوانندهٔ
        مستقل با <Ltr>XREAD</Ltr> از <Ltr>Stream</Ltr> می‌خوانند و سپس همان
        پیام‌ها به اعضای گروه <Ltr>processing</Ltr> سپرده می‌شوند. به گام ۳
        دقت کنید: خوانندهٔ دوم همان سفارش ۱۰۱ را می‌گیرد، در حالی که در گام ۶ و
        ۷ دو عضو گروه دو سفارش متفاوت گرفته‌اند. در گام ۹ هم می‌بینید که{' '}
        <Ltr>XACK</Ltr> سفارش ۱۰۱ را از <Ltr>Pending</Ltr> خارج می‌کند اما آن
        را از <Ltr>Stream</Ltr> حذف نمی‌کند.
      </p>
      <RedisStreamsExplainer />

      <h2>تأیید پردازش پیام با XACK</h2>
      <p>
        اگر یک <Ltr>Worker</Ltr> بعد از دریافت سفارش و قبل از پردازش آن از کار
        بیفتد، چه می‌شود؟
      </p>
      <p>
        <Ltr>Redis</Ltr> پیام‌های تحویل‌داده‌شده را تا زمانی که پردازش آن‌ها
        تأیید نشده باشد، در وضعیت <Ltr>Pending</Ltr> یا در انتظار تأیید نگه
        می‌دارد.
      </p>
      <p>
        پس از پردازش موفق سفارش، <Ltr>Worker</Ltr> با دستور <Ltr>XACK</Ltr> این
        موضوع را به <Ltr>Redis</Ltr> اطلاع می‌دهد:
      </p>
      <CodeBlock
        language="bash"
        code={`XACK orders processing 1710000000000-0`}
      />
      <CodeBlock language="text" code={`(integer) 1`} />
      <p>
        همچنین برای مشاهده وضعیت پیام‌های تأییدنشده می‌توانیم از دستور زیر
        استفاده کنیم:
      </p>
      <CodeBlock
        language="bash"
        code={`XPENDING orders processing`}
      />
      <p>
        بعد از تأیید سفارش ۱۰۱، هنوز سفارش ۱۰۲ نزد <Ltr>worker-2</Ltr> در
        وضعیت <Ltr>Pending</Ltr> است.
      </p>
      <p>
        این قابلیت امکان شناسایی و بازیابی کارهای نیمه‌تمام را فراهم می‌کند.
        البته پردازش مجدد آن‌ها به منطق بازیابی در برنامه نیاز دارد.
      </p>
      <p>
        توجه کنید که <Ltr>XACK</Ltr> پیام را از <Ltr>Stream</Ltr> حذف نمی‌کند؛
        فقط پردازش آن را در گروه مربوطه تأیید می‌کند.
      </p>

      <DeepDive title="PEL و بازیابی پیام‌های معلق">
        <p>
          هر پیامی که به عضوی از گروه تحویل داده شده اما با <Ltr>XACK</Ltr>{' '}
          تأیید نشده باشد، در فهرست ورودی‌های معلق یا{' '}
          <Ltr>Pending Entries List</Ltr> (به‌اختصار <Ltr>PEL</Ltr>) باقی
          می‌ماند. این فهرست برای هر مصرف‌کننده جداگانه نگهداری می‌شود.
        </p>
        <DeepDiveSection title="دیدن جزئیات Pending">
          <p>
            شکل خلاصه <Ltr>XPENDING</Ltr> تعداد کل، کمترین و بیشترین شناسه و
            تعداد پیام‌های معلق هر مصرف‌کننده را نشان می‌دهد. با دادن بازه
            شناسه، فهرست کامل با نام مصرف‌کننده و مدت زمان بی‌کاری هر پیام را
            می‌بینید:
          </p>
          <CodeBlock
            language="bash"
            code={`XPENDING orders processing
XPENDING orders processing - + 10`}
          />
        </DeepDiveSection>
        <DeepDiveSection title="تحویل دوباره به Worker سالم">
          <p>
            اگر <Ltr>worker-1</Ltr> از کار افتاده باشد، می‌توانید پیام‌های معلق
            آن را پس از مدتی بی‌کاری به <Ltr>worker-2</Ltr> منتقل کنید:
          </p>
          <CodeBlock
            language="bash"
            code={`XAUTOCLAIM orders processing worker-2 60000 0-0 COUNT 10`}
          />
          <p>
            این دستور حداکثر ۱۰ پیام معلق را که بیش از ۶۰٬۰۰۰ میلی‌ثانیه تحویل
            نشده‌اند از <Ltr>0-0</Ltr> به بعد بررسی می‌کند و به{' '}
            <Ltr>worker-2</Ltr> می‌دهد. <Ltr>Redis</Ltr> شناسه بعدی برای ادامه
            پیمایش، پیام‌های منتقل‌شده و شناسه پیام‌هایی را که دیگر در{' '}
            <Ltr>Stream</Ltr> وجود ندارند برمی‌گرداند.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>تفاوت Streams با List و Pub/Sub</h2>
      <p>
        هر سه ساختار می‌توانند برای انتقال پیام استفاده شوند، اما تفاوت مهمی
        در نحوه نگهداری و مصرف پیام‌ها دارند.
      </p>
      <table>
        <thead>
          <tr>
            <th>ویژگی</th>
            <th>
              <Ltr>List</Ltr> (صف ساده)
            </th>
            <th>
              <Ltr>Pub/Sub</Ltr>
            </th>
            <th>
              <Ltr>Streams</Ltr>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>نگهداری پیام برای مصرف بعدی</td>
            <td>دارد</td>
            <td>ندارد</td>
            <td>دارد</td>
          </tr>
          <tr>
            <td>امکان خواندن مجدد پیام مصرف‌شده</td>
            <td>ندارد</td>
            <td>ندارد</td>
            <td>دارد</td>
          </tr>
          <tr>
            <td>تقسیم کار بین مصرف‌کنندگان</td>
            <td>دارد</td>
            <td>ندارد</td>
            <td>دارد</td>
          </tr>
          <tr>
            <td>تأیید پردازش داخلی</td>
            <td>ندارد</td>
            <td>ندارد</td>
            <td>دارد</td>
          </tr>
        </tbody>
      </table>
      <Callout variant="tip" title="کدام ساختار را انتخاب کنیم؟">
        <p>
          اگر به یک صف ساده نیاز دارید، <Ltr>List</Ltr> انتخاب مناسبی است. اگر
          هدف ارسال اعلان‌های لحظه‌ای است، <Ltr>Pub/Sub</Ltr> کاربرد دارد.
        </p>
        <p>
          اما اگر می‌خواهید پیام‌ها را نگه دارید، بعداً به آن‌ها دسترسی داشته
          باشید و پردازششان را بین چند مصرف‌کننده تقسیم کنید،{' '}
          <Ltr>Streams</Ltr> انتخاب مناسب‌تری است.
        </p>
      </Callout>
    </>
  )
}

export function RedisPubSubContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        فرض کنید یک سایت پخش زنده نتایج فوتبال دارید. هر بار که گلی زده می‌شود،
        می‌خواهید تمام کاربرانی که آن مسابقه را دنبال می‌کنند، همان لحظه مطلع
        شوند.
      </p>
      <p>
        اگر هر کاربر مرتب از سرور بپرسد «نتیجه عوض شد؟»، با هزار کاربر هزار
        درخواست تکراری در ثانیه ساخته می‌شود و بیشترشان هم جواب «نه» می‌گیرند.{' '}
        <Ltr>Pub/Sub</Ltr> این جهت را برمی‌گرداند: سرور فقط وقتی خبری هست پیام
        می‌فرستد.
      </p>

      <h2>سه بخش Pub/Sub</h2>
      <p>
        <Ltr>Pub/Sub</Ltr> مخفف <Ltr>Publish/Subscribe</Ltr> یا «انتشار و
        اشتراک» است و سه نقش دارد:
      </p>
      <ul>
        <li>
          <strong>ناشر</strong> (<Ltr>Publisher</Ltr>): پیام را روی یک کانال
          منتشر می‌کند.
        </li>
        <li>
          <strong>کانال</strong> (<Ltr>Channel</Ltr>): مسیری برای انتشار پیام
          است؛ نه یک کلید معمولی که با <Ltr>GET</Ltr> بخوانید.
        </li>
        <li>
          <strong>مشترک</strong> (<Ltr>Subscriber</Ltr>): پیام‌های کانال را
          دریافت می‌کند.
        </li>
      </ul>
      <p>
        برای امتحان کردن، دو ترمینال <Ltr>redis-cli</Ltr> باز کنید. در ترمینال
        اول مشترک کانال مسابقه شوید:
      </p>
      <CodeBlock
        language="bash"
        code={`# ترمینال ۱: اشتراک
SUBSCRIBE match:101
Reading messages... (press Ctrl-C to quit)`}
      />
      <p>در ترمینال دوم، پیام گل را منتشر کنید:</p>
      <CodeBlock
        language="bash"
        code={`# ترمینال ۲: انتشار
PUBLISH match:101 "Goal! 1-0"
(integer) 1`}
      />
      <p>
        پیام بلافاصله در ترمینال اول نمایش داده می‌شود. اگر صد مشترک هم داشته
        باشید، هر صد نفر پیام را می‌گیرند و <Ltr>PUBLISH</Ltr> عدد{' '}
        <Ltr>100</Ltr> را برمی‌گرداند. این عدد تعداد گیرندگان همان لحظه است؛ اگر
        هیچ مشترکی نباشد <Ltr>0</Ltr> برمی‌گردد و پیام دور ریخته می‌شود.
      </p>

      <h2>وقتی مشترک موقع انتشار آفلاین است</h2>
      <p>
        حالا همان سؤال مهم را بپرسید: اگر درست قبل از گل، اتصال یکی از مشترکان
        قطع شود، آیا بعد از اتصال مجدد پیام گل را دریافت می‌کند؟ نمایش زیر همین
        سناریو را گام‌به‌گام دنبال می‌کند؛ علی همیشه مشترک می‌ماند، سارا یک بار
        قطع می‌شود و بعد برمی‌گردد.
      </p>
      <RedisPubSubExplainer />
      <p>
        به گام ۵ دقت کنید: گل دوم وقتی منتشر می‌شود که سارا آفلاین است، پس فقط
        علی آن را می‌گیرد. در گام ۶ سارا دوباره مشترک می‌شود، اما هیچ پیامی
        برایش صف نشده است. در گام ۸ فهرست دریافتی دو نفر با هم تفاوت دارد و این
        تفاوت دیگر جبران نمی‌شود.
      </p>

      <h2>محدودیت‌های Pub/Sub</h2>
      <p>
        <strong>خیر!</strong> <Ltr>Redis</Ltr> در <Ltr>Pub/Sub</Ltr> پیام‌ها را
        برای دریافت مجدد ذخیره نمی‌کند. این روش چند محدودیت مهم دارد:
      </p>
      <ul>
        <li>مشترکان آفلاین پیام‌ها را از دست می‌دهند.</li>
        <li>امکان بازخوانی پیام‌های گذشته وجود ندارد.</li>
        <li>سازوکاری برای تأیید پردازش پیام یا ارسال مجدد آن وجود ندارد.</li>
        <li>
          پیام روی دیسک ذخیره نمی‌شود؛ حتی با <Ltr>AOF</Ltr> و <Ltr>RDB</Ltr>{' '}
          هم پس از ری‌استارت چیزی برای تحویل باقی نمی‌ماند.
        </li>
      </ul>
      <p>
        به این شیوه تحویل پیام{' '}
        <strong>
          <Ltr>At-most-once</Ltr>
        </strong>{' '}
        می‌گویند؛ یعنی هر
        پیام حداکثر یک‌بار تحویل داده می‌شود و ممکن است اصلاً به گیرنده نرسد. در
        مقابل، سیستمی که تا رسیدن پیام تلاش مجدد می‌کند <Ltr>at-least-once</Ltr>{' '}
        است و ممکن است پیام را بیش از یک بار برساند.
      </p>

      <Callout variant="danger" title="Pub/Sub را صف کار نکنید">
        <p>
          اگر از دست رفتن یک پیام هزینه دارد، <Ltr>Pub/Sub</Ltr> انتخاب اشتباه
          است. برای ثبت رویدادهای پرداخت، سفارش یا هر کاری که باید حتماً یک بار
          پردازش شود، از <Ltr>Streams</Ltr> با <Ltr>Consumer Group</Ltr> استفاده
          کنید.
        </p>
      </Callout>

      <h2>اشتراک الگومحور با PSUBSCRIBE</h2>
      <p>
        اگر کانال‌ها نام‌گذاری منظمی دارند، لازم نیست تک‌تک آن‌ها را مشترک شوید.
        با <Ltr>PSUBSCRIBE</Ltr> می‌توانید یک الگوی <Ltr>glob</Ltr> بدهید:
      </p>
      <CodeBlock
        language="bash"
        code={`PSUBSCRIBE match:*
PUBLISH match:101 "Goal! 1-0"
PUBLISH match:102 "Kickoff"`}
      />
      <p>
        این الگو هر دو کانال را می‌گیرد، چون <Ltr>*</Ltr> با هر رشته‌ای تطبیق
        می‌یابد. الگو یک عبارت باقاعده (<Ltr>regex</Ltr>) نیست؛ فقط{' '}
        <Ltr>*</Ltr>، <Ltr>?</Ltr> و <Ltr>[...]</Ltr> معنا دارند. پیام‌های
        الگومحور همان محدودیت تحویل را دارند و تأیید یا تاریخچه‌ای برایشان وجود
        ندارد.
      </p>

      <h2>Pub/Sub یا Streams؟</h2>
      <p>
        هر دو ساختار پیام را به مصرف‌کننده می‌رسانند، اما یکی پیام را «پخش
        لحظه‌ای» می‌کند و دیگری آن را «نگه می‌دارد». انتخاب بر اساس این تفاوت
        انجام می‌شود:
      </p>
      <table>
        <thead>
          <tr>
            <th>نیاز</th>
            <th>
              <Ltr>Pub/Sub</Ltr>
            </th>
            <th>
              <Ltr>Streams</Ltr>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>رسیدن پیام به همه مشترکان آنلاین</td>
            <td>دارد</td>
            <td>دارد (هر خواننده مستقل)</td>
          </tr>
          <tr>
            <td>نگهداری پیام برای مشترک آفلاین</td>
            <td>ندارد</td>
            <td>دارد</td>
          </tr>
          <tr>
            <td>خواندن دوباره پیام‌های گذشته</td>
            <td>ندارد</td>
            <td>دارد</td>
          </tr>
          <tr>
            <td>تأیید پردازش و تحویل مجدد</td>
            <td>ندارد</td>
            <td>دارد (<Ltr>XACK</Ltr> و <Ltr>Pending</Ltr>)</td>
          </tr>
          <tr>
            <td>هزینه حافظه</td>
            <td>تقریباً صفر</td>
            <td>متناسب با حجم پیام‌ها و <Ltr>retention</Ltr></td>
          </tr>
        </tbody>
      </table>

      <Callout variant="tip" title="کاربرد درست">
        <p>
          اعلان‌های لحظه‌ای غیرحیاتی، به‌روزرسانی کش توزیع‌شده، سیگنال‌های سبک
          بین سرویس‌ها یا پخش زنده نتیجه مسابقه؛ جاهایی که از دست رفتن یک پیام
          مشکلی ایجاد نمی‌کند. اگر کاربر بعد از اتصال مجدد باید همه چیز را
          ببیند، <Ltr>Pub/Sub</Ltr> به‌تنهایی کافی نیست.
        </p>
      </Callout>

      <DeepDive title="جزئیات تحویل، Cluster و مشترک کند">
        <DeepDiveSection title="وقتی مشترک کند است">
          <p>
            <Ltr>Pub/Sub</Ltr> پیام را در بافر خروجی اتصال مشترک می‌گذارد. اگر
            مشترکی بسیار کندتر از ناشر مصرف کند، بافر بزرگ می‌شود. <Ltr>Redis</Ltr>{' '}
            با تنظیم <Ltr>client-output-buffer-limit pubsub</Ltr> جلوی رشد
            بی‌نهایت حافظه را می‌گیرد و اتصال را می‌بندد؛ یعنی مشترک کند هم پیام
            از دست می‌دهد.
          </p>
          <CodeBlock
            language="text"
            code={`client-output-buffer-limit pubsub 32mb 8mb 60`}
          />
          <p>
            این خط یعنی سقف سخت ۳۲ مگابایت، سقف نرم ۸ مگابایت و بستن اتصال اگر
            بافر نرم ۶۰ ثانیه بالای حد بماند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="Pub/Sub در Redis Cluster">
          <p>
            در <Ltr>Cluster</Ltr>، <Ltr>PUBLISH</Ltr> معمولی فقط به شارد خودش
            محدود نیست و پیام به همه نودها پخش می‌شود تا مشترکان هر جای خوشه آن
            را ببینند. این کار ترافیک بین نودها را زیاد می‌کند. از{' '}
            <Ltr>Redis 7</Ltr> به بعد، <Ltr>Sharded Pub/Sub</Ltr> با{' '}
            <Ltr>SSUBSCRIBE</Ltr> و <Ltr>SPUBLISH</Ltr> پیام را فقط در همان
            شارد نگه می‌دارد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="بازرسی کانال‌ها">
          <p>
            برای دیدن وضعیت کانال‌ها سه دستور کوتاه وجود دارد:
          </p>
          <CodeBlock
            language="bash"
            code={`PUBSUB CHANNELS
PUBSUB NUMSUB match:101
PUBSUB NUMPAT`}
          />
          <p>
            <Ltr>CHANNELS</Ltr> کانال‌های فعال را برمی‌گرداند، <Ltr>NUMSUB</Ltr>{' '}
            تعداد مشترکان یک کانال را و <Ltr>NUMPAT</Ltr> تعداد الگوهای فعال را.
            این‌ها فقط وضعیت لحظه‌ای‌اند؛ چیزی از پیام‌های گذشته نگه نمی‌دارند.
          </p>
        </DeepDiveSection>
      </DeepDive>
    </>
  )
}

export function RedisBitmapsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Bitmap</Ltr> یک ساختمان داده جدا نیست؛ در واقع عملیات بیتی روی یک
        <Ltr> String</Ltr> است. اگر وضعیت‌ها بولی باشند، بیت‌ها فشرده‌ترین شکل
        ذخیره‌سازی هستند.
      </p>

      <h2>ثبت وضعیت روزانه</h2>
      <CodeBlock
        language="bash"
        code={`# کاربر 42 امروز وارد شد
SETBIT signin:2026-01-01 42 1
GETBIT signin:2026-01-01 42      # 1
BITCOUNT signin:2026-01-01        # تعداد کاربران فعال`}
      />
      <p>
        یک میلیون کاربر به‌جای یک میلیون کلید، فقط حدود ۱۲۵ کیلوبایت فضا
        می‌گیرد. این کار شمارش «کاربر فعال روزانه» را بسیار ارزان می‌کند.
      </p>

      <h2>عملیات بین روزها</h2>
      <CodeBlock
        language="bash"
        code={`BITOP OR active users:mon users:tue users:wed
BITOP AND both users:mon users:tue
BITCOUNT active`}
      />

      <h2>BitField: اعداد کوچک در بیت‌ها</h2>
      <p>
        <Ltr>BITFIELD</Ltr> اجازه می‌دهد چند عدد کوچک را در یک رشته جاسازی و
        به‌صورت اتمی تغییر دهید؛ مناسب برایشمارنده‌های فشرده.
      </p>
      <CodeBlock
        language="bash"
        code={`BITFIELD counters SET u8 0 200 INCRBY u8 0 10 GET u8 0
# مقدار اولیه ۲۰۰ سپس ۲۱۰`}
      />

      <Callout variant="warning" title="روی هر بیت حساب نکنید">
        <p>
          قاعده اصلی: هر بیت فقط «بله یا خیر» را نگه می‌دارد. اگر به شمارش یا
          مقدار بیشتری نیاز دارید، از <Ltr>HINCRBY</Ltr> یا
          <Ltr> BitField</Ltr> با عرض بزرگ‌تر استفاده کنید.
        </p>
      </Callout>
    </>
  )
}

export function RedisHyperLogLogContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>HyperLogLog</Ltr> یک ساختار احتمالاتی برای شمارش اعضای یکتاست.
        به‌جای نگه‌داشتن تک‌تک اعضا، فقط یک تخمین نگه می‌دارد و در ازای آن،
        حافظه را از گیگابایت به کیلوبایت می‌رساند.
      </p>

      <h2>شمارش یکتاها</h2>
      <CodeBlock
        language="bash"
        code={`PFADD visitors:2026-01-01 user:1 user:2 user:3
PFADD visitors:2026-01-01 user:3 user:4
PFCOUNT visitors:2026-01-01     # 4`}
      />
      <p>
        هر <Ltr>HyperLogLog</Ltr> دقیقاً ۱۲ کیلوبایت می‌گیرد، صرف‌نظر از
        تعداد اعضا، و خطای تخمین حدود <Ltr>0.81%</Ltr> است.
      </p>

      <h2>ادغام چند مجموعه</h2>
      <CodeBlock
        language="bash"
        code={`PFMERGE visitors:week visitors:sat visitors:sun
PFCOUNT visitors:week`}
      />

      <Callout variant="info" title="کجا مناسب است؟">
        <p>
          شمارش بازدیدکننده یکتا، کاربران فعال، آی‌پی‌های یکتا و کارهای
          تحلیلی که خطای کوچک قابل قبول است. اگر عدد دقیق لازم دارید، از
          <Ltr> Set</Ltr> استفاده کنید و هزینه حافظه را بپذیرید.
        </p>
      </Callout>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          استفاده از <Ltr>HyperLogLog</Ltr> برای شمارش دقیق مالی یا
          بدون‌خطا. خروجی آن تخمینی است و برای گزارش‌های حساس به عدد دقیق
          مناسب نیست.
        </p>
      </Callout>
    </>
  )
}

export function RedisGeospatialContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        قابلیت مکانی <Ltr>Redis</Ltr> روی <Ltr>Sorted Set</Ltr> ساخته شده است:
        هر مکان یک عضو است و مختصات در قالب یک امتیاز ژئوهش رمزگذاری می‌شود.
        به همین دلیل می‌توانید شعاع و فاصله را سرورساید محاسبه کنید.
      </p>

      <h2>افزودن مختصات</h2>
      <CodeBlock
        language="bash"
        code={`GEOADD drivers 51.3890 35.6892 "driver:1"
GEOADD drivers 51.4000 35.7000 "driver:2"
GEOPOS drivers "driver:1"
GEODIST drivers "driver:1" "driver:2" km`}
      />

      <h2>جست‌وجوی نزدیکی</h2>
      <CodeBlock
        language="bash"
        code={`GEOSEARCH drivers FROMLONLAT 51.39 35.69 BYRADIUS 5 km ASC COUNT 10

# از نقطه مرجع مشخص با WITHDIST و WITHCOORD
GEOSEARCH drivers FROMMEMBER "driver:1" BYRADIUS 3 km WITHDIST`}
      />

      <h2>کاربردهای رایج</h2>
      <ul>
        <li>یافتن نزدیک‌ترین راننده به کاربر.</li>
        <li>فهرست فروشگاه‌ها یا شعبه‌ها در شعاع مشخص.</li>
        <li>گروه‌بندی رویدادها بر اساس موقعیت جغرافیایی.</li>
      </ul>

      <Callout variant="warning" title="فاصله‌ها تخمینی‌اند">
        <p>
          محاسبات مکانی <Ltr>Redis</Ltr> برای جست‌وجوی سریع طراحی شده‌اند و
          برای مسیر‌یابی واقعی یا محاسبه دقیق سطح زمین کاربرد ندارند.
        </p>
      </Callout>
    </>
  )
}

export function RedisProbabilisticContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        فیلترهای احتمالاتی به پرسش «آیا این عضو وجود دارد؟» با حافظه بسیار کم
        پاسخ می‌دهند، اما با یک امکان خطا. این‌ها بخشی از ماژول‌های
        <Ltr> Redis Stack</Ltr> هستند، نه هسته Redis کلاسیک.
      </p>

      <h2>Bloom Filter</h2>
      <p>
        <Ltr>Bloom Filter</Ltr> می‌تواند بگوید «قطعاً نیست» یا «شاید باشد».
        خطای مثبت کاذب دارد اما منفی کاذب ندارد. برای «قبل از زدن به دیسک،
        ببین کلید وجود دارد؟» ایده‌آل است.
      </p>
      <CodeBlock
        language="bash"
        code={`BF.RESERVE seen:urls 0.01 1000000
BF.ADD seen:urls "https://example.com/a"
BF.EXISTS seen:urls "https://example.com/a"   # 1
BF.EXISTS seen:urls "https://example.com/z"   # 0 یا 1 (خطای ممکن)`}
      />

      <h2>Cuckoo Filter</h2>
      <p>
        <Ltr>Cuckoo Filter</Ltr> علاوه بر افزودن و بررسی، از حذف پشتیبانی
        می‌کند. اگر نیاز دارید عضوها را از فیلتر خارج کنید، این گزینه مناسب‌تر
        است.
      </p>
      <CodeBlock
        language="bash"
        code={`CF.RESERVE perms 100000
CF.ADD perms "user:42"
CF.DEL perms "user:42"`}
      />

      <h2>ماژول‌های Redis Stack</h2>
      <table>
        <thead>
          <tr>
            <th>ماژول</th>
            <th>قابلیت</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>RedisBloom</td>
            <td>Bloom، Cuckoo، Count-Min، Top-K</td>
          </tr>
          <tr>
            <td>RedisJSON</td>
            <td>ذخیره و پرس‌وجوی سند JSON</td>
          </tr>
          <tr>
            <td>RediSearch</td>
            <td>ایندکس و جست‌وجوی ثانویه</td>
          </tr>
          <tr>
            <td>RedisTimeSeries</td>
            <td>سری‌های زمانی</td>
          </tr>
        </tbody>
      </table>

      <Callout variant="info" title="Stack یا OSS؟">
        <p>
          اگر فقط ساختمان‌داده‌های کلاسیک را می‌خواهید، <Ltr>Redis OSS</Ltr>
          کافی است. برای فیلترها، JSON، جست‌وجو و سری‌های زمانی،
          <Ltr> Redis Stack</Ltr> را در نظر بگیرید.
        </p>
      </Callout>
    </>
  )
}

export function RedisJsonSearchContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        با <Ltr>RedisJSON</Ltr> می‌توانید یک سند <Ltr>JSON</Ltr> را به‌عنوان
        مقدار یک کلید ذخیره کنید و با <Ltr>JSONPath</Ltr> بخشی از آن را
        بخوانید یا تغییر دهید. <Ltr>RediSearch</Ltr> هم روی این اسناد یا روی
        <Ltr> Hash</Ltr>‌ها ایندکس می‌سازد.
      </p>

      <h2>ذخیره و خواندن سند</h2>
      <CodeBlock
        language="bash"
        code={`JSON.SET product:7 $ '{"name":"Laptop","price":2500,"tags":["tech","sale"]}'
JSON.GET product:7 $.price
JSON.GET product:7 $.tags[0]
JSON.SET product:7 $.price 2300`}
      />

      <h2>ایندکس و جست‌وجو</h2>
      <CodeBlock
        language="bash"
        code={`FT.CREATE idx:products ON JSON PREFIX 1 product: \\
  SCHEMA $.name AS name TEXT $.price AS price NUMERIC

FT.SEARCH idx:products "@name:Laptop"
FT.SEARCH idx:products "@price:[2000 2600]"`}
      />

      <h2>کجا به کار می‌آید؟</h2>
      <ul>
        <li>ذخیره آبجکت‌های تودرتو بدون تبدیل به فیلد‌های تخت.</li>
        <li>جست‌وجوی متنی، عددی یا تگی روی هزاران سند.</li>
        <li>ساخت سریع یک جست‌وجوی محصول یا محتوا کنار داده اصلی.</li>
      </ul>

      <Callout variant="warning" title="مرزها را بشناسید">
        <p>
          <Ltr>RediSearch</Ltr> جایگزین موتور جست‌وجوی کامل نیست و ایندکس‌ها در
          حافظه نگه داشته می‌شوند. برای مجموعه‌های خیلی بزرگ، مصرف حافظه ایندکس
          را از پیش حساب کنید.
        </p>
      </Callout>
    </>
  )
}
