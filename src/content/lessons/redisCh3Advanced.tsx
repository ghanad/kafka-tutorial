import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'
import { RedisStreamsExplainer } from '../../components/simulators/RedisStreamsExplainer'
import { RedisPubSubExplainer } from '../../components/simulators/RedisPubSubExplainer'
import { RedisBitmapsExplainer } from '../../components/simulators/RedisBitmapsExplainer'
import { RedisGeospatialExplainer } from '../../components/simulators/RedisGeospatialExplainer'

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

      <h2>اگر پیام‌ها را حذف نکنیم چه می‌شود؟</h2>
      <p>
        <Ltr>Stream</Ltr> یک لاگ فقط‌افزودنی است؛ نه <Ltr>XREAD</Ltr> و نه{' '}
        <Ltr>XACK</Ltr> پیام را از آن حذف نمی‌کند. از طرف دیگر داده اصلی{' '}
        <Ltr>Stream</Ltr> در حافظه نگهداری می‌شود. اگر سقفی تعیین نکنید، با هر{' '}
        <Ltr>XADD</Ltr> حافظه بیشتر پر می‌شود تا در نهایت به{' '}
        <Ltr>maxmemory</Ltr> برسید. آن‌وقت بسته به{' '}
        <Ltr>maxmemory-policy</Ltr> یکی از دو اتفاق می‌افتد: با{' '}
        <Ltr>noeviction</Ltr> نوشتن‌ها با خطای <Ltr>OOM</Ltr> رد می‌شوند و با
        سیاست‌های <Ltr>eviction</Ltr> ممکن است کلیدهای دیگر یا حتی خود{' '}
        <Ltr>Stream</Ltr> حذف شود و کل تاریخچه از دست برود.
      </p>
      <p>
        پس <Ltr>eviction</Ltr> جای <Ltr>retention</Ltr> را نمی‌گیرد.{' '}
        <Ltr>Redis</Ltr> برای <Ltr>Stream</Ltr> به‌طور خودکار سقف یا انقضا
        اعمال نمی‌کند و باید خودتان هنگام نوشتن یا با یک کار دوره‌ای،{' '}
        <Ltr>Stream</Ltr> را کوتاه کنید.
      </p>

      <h3>سقف بر اساس تعداد پیام با MAXLEN</h3>
      <p>
        رایج‌ترین راه، تعیین حداکثر تعداد پیام‌هاست. کافی است هنگام{' '}
        <Ltr>XADD</Ltr> سقف را مشخص کنید:
      </p>
      <CodeBlock
        language="bash"
        code={`XADD orders MAXLEN ~ 1000000 * order_id 104 amount 250
XTRIM orders MAXLEN ~ 500000`}
      />
      <p>
        دستور اول هنگام نوشتن، طول <Ltr>Stream</Ltr> را حدود یک میلیون پیام نگه
        می‌دارد و دستور دوم یک <Ltr>Stream</Ltr> موجود را دستی کوتاه می‌کند.
        علامت <Ltr>~</Ltr> یعنی کوتاه‌سازی تقریبی: <Ltr>Redis</Ltr> پیام‌های
        قدیمی را در واحدهای داخلی حذف می‌کند و به‌جای پیمایش دقیق تک‌تک ورودی‌ها،
        ممکن است کمی بیشتر از سقف نگه دارد؛ این حالت بسیار سریع‌تر و
        کم‌هزینه‌تر است. اگر به سقف دقیق نیاز دارید، به‌جای <Ltr>~</Ltr> از{' '}
        <Ltr>=</Ltr> استفاده کنید یا آن را حذف کنید.
      </p>

      <h3>سقف بر اساس زمان با MINID</h3>
      <p>
        اگر می‌خواهید فقط پیام‌های چند روز اخیر بمانند، به‌جای تعداد از{' '}
        <Ltr>MINID</Ltr> استفاده کنید. شناسه هر پیام با زمان برحسب میلی‌ثانیه
        شروع می‌شود؛ بنابراین می‌توانید آستانه را از زمان فعلی حساب کنید:
      </p>
      <CodeBlock
        language="bash"
        code={`XTRIM orders MINID ~ 1710000000000
XADD orders MINID ~ 1710000000000 * order_id 105 amount 100`}
      />
      <p>
        هر پیامی که شناسه‌اش کوچک‌تر از آستانه باشد حذف می‌شود. برای نگه‌داشتن
        هفت روز تاریخچه، در برنامه آستانه را برابر{' '}
        <Ltr>Date.now() - 7 * 24 * 3600 * 1000</Ltr> قرار دهید. به همین شکل
        می‌توانید <Ltr>MAXLEN</Ltr> و <Ltr>MINID</Ltr> را با هم در{' '}
        <Ltr>XADD</Ltr> بیاورید تا هر کدام زودتر به سقف رسید، کوتاه‌سازی انجام
        شود.
      </p>
      <p>
        برای دیدن وضعیت فعلی، طول <Ltr>Stream</Ltr> را با <Ltr>XLEN</Ltr> و
        جزئیات آن را با <Ltr>XINFO STREAM</Ltr> ببینید:
      </p>
      <CodeBlock
        language="bash"
        code={`XLEN orders
XINFO STREAM orders`}
      />
      <Callout variant="warning" title="کوتاه‌سازی، پیام‌های Pending را هم حذف می‌کند">
        <p>
          <Ltr>XTRIM</Ltr> و <Ltr>MAXLEN</Ltr> به وضعیت{' '}
          <Ltr>Pending</Ltr> کاری ندارند؛ پیام‌های معلق قدیمی هم حذف می‌شوند و
          بعد از آن <Ltr>XAUTOCLAIM</Ltr> شناسه‌هایی را برمی‌گرداند که دیگر در{' '}
          <Ltr>Stream</Ltr> وجود ندارند و قابل بازیابی نیستند. سقف را بزرگ‌تر از
          حداکثر عقب‌ماندگی مورد انتظار انتخاب کنید.
        </p>
      </Callout>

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

      <h2>Streams همان صف پیام است؟ مقایسه با Kafka و RabbitMQ</h2>
      <p>
        اگر با صف پیام کار کرده باشید، این حس آشناست: <Ltr>Stream</Ltr> هم
        پیام‌ها را به مصرف‌کننده می‌رساند، اگر یک <Ltr>Worker</Ltr> از کار
        بیفتد پیامش گم نمی‌شود و چند مصرف‌کننده می‌توانند کار را بین خودشان
        تقسیم کنند. این برداشت درست است، اما فقط تا نیمه راه.
      </p>
      <p>
        بخشی که شبیه صف است، <Ltr>Consumer Group</Ltr> است: پیام‌ها بین اعضای
        گروه تقسیم می‌شوند و هر پیام تا زمان <Ltr>XACK</Ltr> در{' '}
        <Ltr>Pending</Ltr> می‌ماند. بخشی که شبیه صف نیست، خود{' '}
        <Ltr>Stream</Ltr> است: یک لاگ فقط‌افزودنی که خواندن، پیام را از آن حذف
        نمی‌کند و هر گروه می‌تواند مستقل از بقیه از هر جایی که بخواهد بخواند.
      </p>
      <p>
        به همین دلیل مدل ذهنی <Ltr>Redis Streams</Ltr> به <Ltr>Kafka</Ltr>{' '}
        نزدیک‌تر است تا <Ltr>RabbitMQ</Ltr>. <Ltr>RabbitMQ</Ltr> یک{' '}
        <strong>کارگزار صف</strong> است: پیام را می‌گیرد، خودش به مصرف‌کننده
        هل می‌دهد و بعد از تأیید آن را حذف می‌کند. اگر دنبال همان مدل صف در{' '}
        <Ltr>Redis</Ltr> هستید، <Ltr>List</Ltr> با <Ltr>BLPOP</Ltr> صف
        واقعی‌تری است؛ فقط تأیید پردازش و تحویل دوباره ندارد.
      </p>
      <table>
        <thead>
          <tr>
            <th>معیار</th>
            <th>
              <Ltr>Redis Streams</Ltr>
            </th>
            <th>
              <Ltr>Kafka</Ltr>
            </th>
            <th>
              <Ltr>RabbitMQ</Ltr>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>مدل اصلی</td>
            <td>لاگ فقط‌افزودنی در حافظه</td>
            <td>لاگ فقط‌افزودنی روی دیسک</td>
            <td>صف کار؛ پیام پس از تأیید حذف می‌شود</td>
          </tr>
          <tr>
            <td>نحوه تحویل</td>
            <td>
              مصرف‌کننده Pull می‌کند (<Ltr>XREADGROUP</Ltr>)
            </td>
            <td>مصرف‌کننده Pull می‌کند</td>
            <td>کارگزار Push می‌کند</td>
          </tr>
          <tr>
            <td>تقسیم کار</td>
            <td>
              <Ltr>Consumer Group</Ltr>
            </td>
            <td>
              <Ltr>Consumer Group</Ltr>
            </td>
            <td>چند مصرف‌کننده روی یک صف</td>
          </tr>
          <tr>
            <td>ردیابی پیشرفت</td>
            <td>
              شناسه پیام و <Ltr>PEL</Ltr>
            </td>
            <td>
              <Ltr>Offset</Ltr> در گروه
            </td>
            <td>
              <Ltr>Ack</Ltr> هر پیام
            </td>
          </tr>
          <tr>
            <td>مسیریابی</td>
            <td>ندارد</td>
            <td>
              فقط <Ltr>Key</Ltr> و <Ltr>Partition</Ltr>
            </td>
            <td>
              <Ltr>Exchange</Ltr> و <Ltr>Binding</Ltr>
            </td>
          </tr>
          <tr>
            <td>اولویت و تأخیر پیام</td>
            <td>ندارد</td>
            <td>ندارد</td>
            <td>دارد</td>
          </tr>
          <tr>
            <td>دوام</td>
            <td>
              حافظه به‌همراه <Ltr>AOF</Ltr>/<Ltr>RDB</Ltr> و <Ltr>Replica</Ltr>
            </td>
            <td>
              دیسک و <Ltr>Replication</Ltr>
            </td>
            <td>
              صف <Ltr>Quorum</Ltr> و <Ltr>Replication</Ltr>
            </td>
          </tr>
        </tbody>
      </table>
      <Callout variant="tip" title="قاعده انتخاب در یک جمله">
        <p>
          اگر <Ltr>Redis</Ltr> را از قبل دارید، حجم رویداد متوسط است و فقط چند
          ساعت یا چند روز تاریخچه می‌خواهید، <Ltr>Streams</Ltr> کافی است. اگر
          لاگ بلندمدت، بازپخش تاریخچه و مقیاس چندنودی لازم دارید،{' '}
          <Ltr>Kafka</Ltr> است. اگر مسیریابی، اولویت، تأخیر و{' '}
          <Ltr>Dead Letter</Ltr> می‌خواهید، <Ltr>RabbitMQ</Ltr>.
        </p>
      </Callout>
      <p>
        در دوره <Ltr>Kafka</Ltr> همین سایت، درسِ «<Ltr>Kafka</Ltr> در برابر{' '}
        <Ltr>RabbitMQ</Ltr>، <Ltr>Pulsar</Ltr> و <Ltr>Redis Streams</Ltr>»
        همین چهار مدل را معیاربه‌معیار کنار هم گذاشته است؛ اگر انتخاب بین این
        ابزارها جدی است، آن درس را بخوانید.
      </p>

      <DeepDive title="زیر کاپوت: سه تفاوتی که در عمل تعیین‌کننده‌اند">
        <DeepDiveSection title="دوام: حافظه‌ای که روی دیسک پشتیبان می‌شود">
          <p>
            داده اصلی <Ltr>Stream</Ltr> در حافظه است و <Ltr>AOF</Ltr> یا{' '}
            <Ltr>RDB</Ltr> فقط پشتیبان آن است. با{' '}
            <Ltr>appendfsync everysec</Ltr> ممکن است حدود یک ثانیه از
            نوشتن‌ها پس از قطع برق از دست برود و <Ltr>Replica</Ltr> هم به‌طور
            پیش‌فرض ناهمگام است. <Ltr>Kafka</Ltr> پیام تأییدشده را روی دیسک
            چند بروکر نگه می‌دارد؛ بنابراین وقتی «هیچ رویدادی نباید گم شود»
            شرط اصلی است، این تفاوت تعیین‌کننده می‌شود.
          </p>
          <p>
            کوتاه‌سازی <Ltr>Stream</Ltr> را در بخش «اگر پیام‌ها را حذف نکنیم چه
            می‌شود؟» دیدیم؛ همان سقف باعث می‌شود فایل‌های <Ltr>AOF</Ltr> و{' '}
            <Ltr>RDB</Ltr> هم بی‌رویه بزرگ نشوند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="مقیاس: یک Stream روی یک نود">
          <p>
            هر <Ltr>Stream</Ltr> یک کلید است و یک کلید روی یک نود اصلی زندگی
            می‌کند؛ پس پارتیشن خودکار و پخش بار بین بروکرها وجود ندارد. برای
            عبور از سقف یک نود، خودتان باید جریان را خرد کنید (مثلاً{' '}
            <Ltr>orders:0</Ltr> تا <Ltr>orders:3</Ltr>) و مصرف‌کننده‌ها را
            روی آن‌ها پخش کنید. در <Ltr>Kafka</Ltr> همین کار با{' '}
            <Ltr>Partition</Ltr> و <Ltr>Key</Ltr> انجام می‌شود و ترتیب در هر
            پارتیشن حفظ می‌شود.
          </p>
          <p>
            عقب‌ماندگی گروه را هم می‌توانید مثل <Ltr>lag</Ltr> در{' '}
            <Ltr>Kafka</Ltr> ببینید:
          </p>
          <CodeBlock language="bash" code={`XINFO GROUPS orders`} />
        </DeepDiveSection>
        <DeepDiveSection title="تضمین تحویل: at-least-once، نه exactly-once">
          <p>
            اگر <Ltr>XACK</Ltr> را بعد از انجام کار جانبی (ارسال پیامک، ثبت
            فاکتور) بزنید، مدل تحویل «حداقل یک‌بار» است: در بدترین حالت یک
            سفارش دو بار پردازش می‌شود، اما گم نمی‌شود. پس عملیات باید
            تکرارپذیر باشد؛ مثلاً با <Ltr>order_id</Ltr> یکتا در دیتابیس.
          </p>
          <p>
            کوتاه‌سازی بیش از حد هم پیام‌های <Ltr>Pending</Ltr> را حذف می‌کند و
            امکان بازیابی را از بین می‌برد؛ سقف را با حاشیه امن انتخاب کنید.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="کجا RabbitMQ انتخاب درست‌تری است">
          <p>
            اگر به <Ltr>Exchange</Ltr> و <Ltr>Binding</Ltr> برای مسیریابی
            نیاز دارید، یا اولویت پیام، تأخیر، <Ltr>TTL</Ltr> هر پیام و{' '}
            <Ltr>Dead Letter Queue</Ltr> می‌خواهید، <Ltr>RabbitMQ</Ltr>{' '}
            این‌ها را آماده دارد و در <Ltr>Redis Streams</Ltr> باید دور آن‌ها
            را در کد خودتان بسازید. در نظر داشته باشید <Ltr>RabbitMQ</Ltr> هم
            فقط صف نیست؛ افزونه <Ltr>Streams</Ltr> آن مدل لاگ با{' '}
            <Ltr>Offset</Ltr> را ارائه می‌دهد.
          </p>
          <p>
            در مقابل، اگر معماری‌تان رویدادمحور است و می‌خواهید چند سرویس
            مستقل همان رویدادها را از ابتدا بازپخش کنند، لاگ (<Ltr>Kafka</Ltr>{' '}
            یا <Ltr>Streams</Ltr>) انتخاب طبیعی است؛ صف برای این کار ساخته
            نشده است.
          </p>
        </DeepDiveSection>
      </DeepDive>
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
        فرض کنید یک سامانه آموزشی با یک میلیون کاربر داریم و می‌خواهیم به سه
        سؤال پاسخ دهیم: هر کاربر امروز وارد سامانه شده است یا نه؟ امروز چند
        کاربر فعال داشته‌ایم؟ هر کاربر امروز چند تمرین انجام داده است؟
      </p>
      <p>
        می‌توانیم برای هر کاربر یک کلید جداگانه بسازیم، اما وقتی تعداد کاربران
        زیاد می‌شود حافظه زیادی مصرف خواهد شد. <Ltr>Redis</Ltr> برای ذخیره‌سازی
        فشرده چنین اطلاعاتی دو ابزار دارد: <Ltr>Bitmap</Ltr> و{' '}
        <Ltr>BitField</Ltr>.
      </p>

      <h2>Bitmap: یک بیت برای هر کاربر</h2>
      <p>
        در <Ltr>Bitmap</Ltr> به‌جای ذخیره یک مقدار کامل برای هر کاربر، فقط یک
        بیت به او اختصاص می‌دهیم. هر بیت یکی از دو حالت را دارد: <Ltr>0</Ltr>{' '}
        یعنی کاربر وارد سامانه نشده و <Ltr>1</Ltr> یعنی وارد شده است.
      </p>
      <CodeBlock
        language="text"
        code={`User ID:  0  1  2  3  4  5  6  7
Bitmap:   0  1  0  1  1  0  0  0`}
      />
      <p>
        به موقعیت هر بیت <Ltr>offset</Ltr> می‌گوییم که از صفر شروع می‌شود. در
        این مثال شناسه کاربر را همان <Ltr>offset</Ltr> گرفته‌ایم؛ پس کاربر ۳
        بیت چهارم از چپ است.
      </p>
      <p>
        اگر کاربران نام کاربری دارند (مثل <Ltr>ali</Ltr>)، <Ltr>Redis</Ltr> نام
        را به عدد تبدیل نمی‌کند؛ شناسه عددی یکتای همان کاربر را از جدول کاربران
        بردارید و به‌عنوان <Ltr>offset</Ltr> بدهید. اگر <Ltr>ali</Ltr> شناسه{' '}
        <Ltr>199</Ltr> داشته باشد:
      </p>
      <CodeBlock
        language="bash"
        code={`SETBIT active:today 199 1   # (integer) 0  ← ورود ali
GETBIT active:today 199     # (integer) 1`}
      />
      <p>
        برای ثبت ورود کاربر شماره ۳ و خواندن وضعیت او دو دستور کوتاه داریم:
      </p>
      <CodeBlock
        language="bash"
        code={`SETBIT active:today 3 1   # (integer) 0  ← مقدار قبلی بیت
GETBIT active:today 3     # (integer) 1`}
      />
      <p>
        <Ltr>SETBIT</Ltr> مقدار قبلی بیت را برمی‌گرداند. اگر همان کاربر ده بار
        دیگر هم وارد شود، بیت همچنان ۱ می‌ماند و فقط خروجی دستور ۱ می‌شود؛
        بنابراین ثبت تکراری شمارش را خراب نمی‌کند. برای شمردن کاربران فعال امروز
        از <Ltr>BITCOUNT</Ltr> استفاده می‌کنیم:
      </p>
      <CodeBlock
        language="bash"
        code={`BITCOUNT active:today     # (integer) 3`}
      />
      <p>
        <Ltr>BITCOUNT</Ltr> تعداد بیت‌هایی را که مقدارشان ۱ است برمی‌گرداند،
        دقیقاً همان چیزی که «کاربر فعال روزانه» می‌خواهد.
      </p>

      <Callout variant="tip" title="هزینه حافظه">
        <p>
          برای یک میلیون کاربر با شناسه‌های متوالی، یک میلیون بیت لازم است:
          ۱۲۵٬۰۰۰ بایت، یعنی حدود ۱۲۲ کیبی‌بایت. اگر همین اطلاعات را با یک کلید
          برای هر کاربر ذخیره کنیم، به چند ده مگابایت می‌رسیم.
        </p>
      </Callout>

      <Callout variant="warning" title="شناسه‌های پراکنده حافظه را هدر می‌دهند">
        <p>
          <Ltr>Redis</Ltr> فضای رشته را تا آخرین بیت روشن اختصاص می‌دهد. اگر
          کاربری با شناسه <Ltr>999999</Ltr> وارد شود، کلید{' '}
          <Ltr>active:today</Ltr> به <Ltr>125000</Ltr> بایت می‌رسد، حتی اگر فقط
          چهار بیت آن ۱ باشد. برای شناسه‌های پراکنده، ابتدا شناسه را به یک عدد
          پیوسته نگاشت کنید یا از <Ltr>Set</Ltr> استفاده کنید.
        </p>
      </Callout>

      <h2>عملیات منطقی بین روزها با BITOP</h2>
      <p>
        فرض کنید برای هر روز یک <Ltr>Bitmap</Ltr> جداگانه داریم. حالا می‌خواهیم
        بدانیم چه کاربرانی هم دیروز و هم امروز فعال بوده‌اند. دستور{' '}
        <Ltr>BITOP</Ltr> بیت‌های چند کلید را با هم ترکیب می‌کند و نتیجه را در یک
        کلید تازه می‌نویسد:
      </p>
      <CodeBlock
        language="bash"
        code={`BITOP AND active:both active:yesterday active:today
BITCOUNT active:both      # (integer) 2`}
      />
      <p>
        دستور اول نتیجه را در <Ltr>active:both</Ltr> ذخیره می‌کند و عدد
        بازگشتی‌اش طول رشته نتیجه به بایت است. دستور دوم تعداد بیت‌های ۱ در
        نتیجه را می‌شمارد. بسته به سؤالی که داریم، عملگر عوض می‌شود:
      </p>
      <table>
        <thead>
          <tr>
            <th>عملگر</th>
            <th>سؤال</th>
            <th>بیت‌های ۱ در نتیجه</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <Ltr>AND</Ltr>
            </td>
            <td>در هر دو روز فعال بوده</td>
            <td>بیت‌هایی که در هر دو ورودی ۱ هستند</td>
          </tr>
          <tr>
            <td>
              <Ltr>OR</Ltr>
            </td>
            <td>دست‌کم در یکی از دو روز فعال بوده</td>
            <td>بیت‌هایی که در یکی از دو ورودی ۱ هستند</td>
          </tr>
          <tr>
            <td>
              <Ltr>XOR</Ltr>
            </td>
            <td>فقط در یکی از دو روز فعال بوده</td>
            <td>بیت‌هایی که دو ورودی در آن‌ها فرق دارند</td>
          </tr>
          <tr>
            <td>
              <Ltr>NOT</Ltr>
            </td>
            <td>وضعیت برعکس یک روز</td>
            <td>همه بیت‌های یک ورودی، برعکس‌شده</td>
          </tr>
        </tbody>
      </table>
      <p>
        این چهار عملگر برای تحلیل رفتار کاربران و محاسبه نرخ بازگشت بسیار
        کاربردی‌اند. فقط یک نکته: <Ltr>NOT</Ltr> فقط یک کلید ورودی می‌گیرد و
        طول رشته را تغییر نمی‌دهد.
      </p>

      <h2>BitField: چند بیت برای هر خانه</h2>
      <p>
        تا اینجا فقط می‌دانستیم کاربر وارد سامانه شده است یا نه. اگر بخواهیم
        تعداد تمرین‌های انجام‌شده را نگه داریم، یک بیت کافی نیست.{' '}
        <Ltr>BitField</Ltr> اجازه می‌دهد به‌جای یک بیت، چند بیت به هر خانه
        بدهیم و در آن یک عدد ذخیره کنیم.
      </p>
      <CodeBlock
        language="text"
        code={`User ID:     0      1      2      3
BitField:   0011   0101   0000   1001
Value:       3      5      0      9`}
      />
      <p>
        با چهار بیت، هر خانه می‌تواند عددی بین <Ltr>0</Ltr> تا <Ltr>15</Ltr> را
        نگه دارد. برای ثبت اینکه کاربر شماره ۲ پنج تمرین انجام داده است:
      </p>
      <CodeBlock language="bash" code={`BITFIELD tasks:today SET u4 #2 5`} />
      <ul>
        <li>
          <Ltr>SET</Ltr> مقدار را ذخیره می‌کند و مقدار قبلی خانه را برمی‌گرداند.
        </li>
        <li>
          <Ltr>u4</Ltr> یعنی عدد بدون علامت (<Ltr>unsigned</Ltr>) با عرض چهار
          بیت.
        </li>
        <li>
          <Ltr>#2</Ltr> یعنی خانه شماره ۲؛ آفست واقعی آن{' '}
          <Ltr>2 × 4 = 8</Ltr> بیت است.
        </li>
        <li>
          <Ltr>5</Ltr> مقداری است که ذخیره می‌شود.
        </li>
      </ul>
      <p>خواندن مقدار و افزایش تعداد تمرین‌ها هم به همین سادگی است:</p>
      <CodeBlock
        language="bash"
        code={`BITFIELD tasks:today GET u4 #2        # (integer) 5
BITFIELD tasks:today INCRBY u4 #2 1   # (integer) 6`}
      />
      <p>
        برخلاف <Ltr>HINCRBY</Ltr> که یک فیلد کامل از <Ltr>Hash</Ltr> را تغییر
        می‌دهد، <Ltr>INCRBY</Ltr> در <Ltr>BitField</Ltr> فقط چند بیت را جابه‌جا
        می‌کند و همان‌جا اتمی است. عرض‌های پرکاربرد این‌ها هستند:
      </p>
      <table>
        <thead>
          <tr>
            <th>عرض</th>
            <th>بازه</th>
            <th>مثال</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <Ltr>u4</Ltr>
            </td>
            <td>
              <Ltr>0</Ltr> تا <Ltr>15</Ltr>
            </td>
            <td>تعداد تمرین روزانه</td>
          </tr>
          <tr>
            <td>
              <Ltr>u8</Ltr>
            </td>
            <td>
              <Ltr>0</Ltr> تا <Ltr>255</Ltr>
            </td>
            <td>شمارنده بازدید یک صفحه</td>
          </tr>
          <tr>
            <td>
              <Ltr>i8</Ltr>
            </td>
            <td>
              <Ltr>-128</Ltr> تا <Ltr>127</Ltr>
            </td>
            <td>اختلاف امتیاز یک مسابقه</td>
          </tr>
        </tbody>
      </table>

      <h2>سرریز: وقتی عدد از عرض خانه بیشتر می‌شود</h2>
      <p>
        اگر تعداد تمرین‌های کاربر از ۱۵ بیشتر شود چه اتفاقی می‌افتد؟ به این
        وضعیت <Ltr>Overflow</Ltr> یا سرریز می‌گوییم و <Ltr>Redis</Ltr> سه رفتار
        برای آن دارد:
      </p>
      <ul>
        <li>
          <strong>
            <Ltr>WRAP</Ltr>
          </strong>
          : مقدار از ابتدا شروع می‌شود؛ یعنی ۱۵ با یک واحد افزایش به صفر تبدیل
          می‌شود. این رفتار پیش‌فرض است.
        </li>
        <li>
          <strong>
            <Ltr>SAT</Ltr>
          </strong>
          : مقدار روی حداکثر مجاز، یعنی ۱۵، باقی می‌ماند.
        </li>
        <li>
          <strong>
            <Ltr>FAIL</Ltr>
          </strong>
          : عملیات انجام نمی‌شود و مقدار <Ltr>nil</Ltr> برگردانده می‌شود.
        </li>
      </ul>
      <p>
        برای اینکه شمارنده در ۱۵ متوقف شود، رفتار را در همان دستور مشخص کنید:
      </p>
      <CodeBlock
        language="bash"
        code={`BITFIELD tasks:today OVERFLOW SAT INCRBY u4 #2 1`}
      />
      <Callout variant="danger" title="WRAP پیش‌فرض، بی‌صدا خراب می‌کند">
        <p>
          اگر <Ltr>OVERFLOW</Ltr> را ننویسید، <Ltr>WRAP</Ltr> اجرا می‌شود و
          شمارنده از ۱۵ به صفر می‌چرخد؛ بدون هیچ خطا یا هشداری. برای شمارنده‌ای
          که سقفش را می‌دانید، <Ltr>SAT</Ltr> یا <Ltr>FAIL</Ltr> انتخاب
          آگاهانه‌تری است.
        </p>
      </Callout>

      <h2>همه‌چیز در یک سناریو</h2>
      <p>
        نمایش زیر همان سامانه آموزشی را گام‌به‌گام دنبال می‌کند: ابتدا با{' '}
        <Ltr>Bitmap</Ltr> حضور هشت کاربر را ثبت می‌کنیم، بعد با{' '}
        <Ltr>BITOP</Ltr> دو روز را مقایسه می‌کنیم و در پایان با{' '}
        <Ltr>BitField</Ltr> تعداد تمرین‌ها و رفتار سرریز را می‌بینیم.
      </p>
      <RedisBitmapsExplainer />
      <p>
        به گام ۷ نگاه کنید: با اینکه کاربر ۳ سه بار <Ltr>SETBIT</Ltr> شده،{' '}
        <Ltr>BITCOUNT</Ltr> همچنان ۳ است، چون روشن کردن دوباره یک بیت مقدارش را
        عوض نمی‌کند. در گام ۸ هم ببینید که یک <Ltr>offset</Ltr> بزرگ چطور کل
        رشته را تا <Ltr>125000</Ltr> بایت بزرگ می‌کند. در تب سوم، گام‌های ۲۰ تا
        ۲۳ همان عدد ۱۵ را در سه رفتار <Ltr>WRAP</Ltr>، <Ltr>SAT</Ltr> و{' '}
        <Ltr>FAIL</Ltr> مقایسه می‌کنند.
      </p>

      <h2>Bitmap یا BitField؟</h2>
      <table>
        <thead>
          <tr>
            <th>نیاز</th>
            <th>انتخاب</th>
            <th>دلیل</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>وضعیت بله یا خیر برای هر کاربر</td>
            <td>
              <Ltr>Bitmap</Ltr>
            </td>
            <td>یک بیت برای هر کاربر؛ کمترین حافظه</td>
          </tr>
          <tr>
            <td>شمارنده کوچک با سقف مشخص</td>
            <td>
              <Ltr>BitField</Ltr>
            </td>
            <td>چند بیت برای هر خانه و افزایش اتمی</td>
          </tr>
          <tr>
            <td>عدد بزرگ‌تر از عرض‌های مجاز</td>
            <td>
              <Ltr>Hash</Ltr>
            </td>
            <td>عرض <Ltr>BitField</Ltr> حداکثر ۶۴ بیت است</td>
          </tr>
          <tr>
            <td>مجموعه اعضای یکتا بدون شناسه پیوسته</td>
            <td>
              <Ltr>Set</Ltr>
            </td>
            <td>وابسته به <Ltr>offset</Ltr> نیست</td>
          </tr>
        </tbody>
      </table>
      <Callout variant="info" title="هر دو روی String سوارند">
        <p>
          <Ltr>Bitmap</Ltr> و <Ltr>BitField</Ltr> نوع داده مستقلی نیستند؛ هر دو
          روی ساختار <Ltr>String</Ltr> کار می‌کنند و امکان دسترسی مستقیم به
          بیت‌های آن را فراهم می‌سازند. به همین دلیل <Ltr>GET</Ltr>،{' '}
          <Ltr>SET</Ltr>، <Ltr>STRLEN</Ltr> و حتی <Ltr>BITOP</Ltr> روی همان
          کلید کار می‌کنند.
        </p>
      </Callout>

      <DeepDive title="ترتیب بیت‌ها، عرض‌های مجاز و دستورهای تکمیلی">
        <DeepDiveSection title="offset از کدام سمت شمرده می‌شود؟">
          <p>
            <Ltr>Redis</Ltr> بیت‌های هر بایت را از پرارزش‌ترین بیت، یعنی{' '}
            <Ltr>MSB</Ltr>، می‌شمارد. یعنی <Ltr>offset 0</Ltr> چپ‌ترین بیت بایت
            اول است و <Ltr>offset 7</Ltr> راست‌ترین بیت همان بایت. نمودار بالا هم
            به همین ترتیب کشیده شده است؛ اگر با ابزار دیگری بیت‌ها را از راست
            بشمارید، نتیجه جابه‌جا می‌شود.
          </p>
          <p>
            وقتی <Ltr>SETBIT</Ltr> روی <Ltr>offset</Ltr>ای بزرگ‌تر از طول فعلی
            اجرا شود، رشته با بایت‌های صفر تا همان نقطه بزرگ می‌شود. بیشترین طول
            یک <Ltr>String</Ltr> در <Ltr>Redis</Ltr> ۵۱۲ مگابایت است، پس
            بزرگ‌ترین <Ltr>offset</Ltr> مجاز <Ltr>2^32 − 1</Ltr> است.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="عرض‌های مجاز در BitField">
          <p>
            عرض نوع می‌تواند از <Ltr>u1</Ltr> تا <Ltr>u63</Ltr> برای اعداد بدون
            علامت و از <Ltr>i1</Ltr> تا <Ltr>i64</Ltr> برای اعداد علامت‌دار
            باشد. اعداد علامت‌دار با متمم دو ذخیره می‌شوند. عرض <Ltr>u64</Ltr>{' '}
            وجود ندارد؛ اگر به عدد بزرگ‌تری نیاز دارید، از <Ltr>Hash</Ltr> یا
            یک <Ltr>String</Ltr> معمولی استفاده کنید.
          </p>
          <p>
            آفست را می‌توانید مستقیم به بیت بدهید یا با <Ltr>#</Ltr> ضرب در عرض
            کنید: در <Ltr>u8</Ltr>، عدد <Ltr>#3</Ltr> یعنی بیت <Ltr>24</Ltr>.
            همین قرارداد باعث می‌شود جابه‌جایی عرض خانه، محاسبه آفست‌ها را ساده
            نگه دارد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="خواندن فقط‌خواندنی و جست‌وجوی بیت">
          <p>
            اگر فقط می‌خوانید، <Ltr>BITFIELD_RO</Ltr> را به کار ببرید؛ فقط{' '}
            <Ltr>GET</Ltr> را می‌پذیرد و در محیط‌های <Ltr>read-only</Ltr> هم
            اجرا می‌شود.
            برای پیدا کردن اولین بیت ۰ یا ۱ از <Ltr>BITPOS</Ltr> استفاده کنید:
          </p>
          <CodeBlock
            language="bash"
            code={`BITPOS active:today 0      # اولین کاربر غیرفعال
BITPOS active:today 1      # اولین کاربر فعال`}
          />
          <p>
            <Ltr>BITPOS</Ltr> برای پیمایش دسته‌ای هم کاربرد دارد؛ مثلاً برای
            یافتن کاربران فعال بدون خواندن تک‌تک بیت‌ها.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="BITOP روی رشته‌های با طول نابرابر">
          <p>
            اگر کلیدهای ورودی طول یکسانی نداشته باشند، رشته‌های کوتاه‌تر در
            محاسبه با صفر پر می‌شوند و طول نتیجه برابر بلندترین ورودی است.{' '}
            <Ltr>NOT</Ltr> یک ورودی می‌گیرد و طول نتیجه همان طول ورودی است.
            خروجی <Ltr>BITOP</Ltr> یک کلید معمولی است؛ اگر بعداً لازمش ندارید،
            با <Ltr>DEL</Ltr> پاکش کنید.
          </p>
        </DeepDiveSection>
      </DeepDive>
    </>
  )
}

export function RedisHyperLogLogContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        فرض کنید می‌خواهیم بدانیم امروز چند کاربر مختلف از سایت بازدید
        کرده‌اند. اگر یک کاربر ۱۰۰ بار هم وارد سایت شود، باید فقط یک بار شمرده
        شود.
      </p>
      <p>
        با <Ltr>Set</Ltr> می‌توانیم شناسه کاربران را ذخیره کنیم و با{' '}
        <Ltr>SCARD</Ltr> تعدادشان را به دست بیاوریم. اما اگر روزانه میلیون‌ها
        کاربر داشته باشیم، نگهداری این همه شناسه حافظه زیادی مصرف می‌کند.
      </p>
      <p>
        اینجاست که{' '}
        <strong>
          <Ltr>HyperLogLog</Ltr> (<Ltr>HLL</Ltr>)
        </strong>{' '}
        به کار می‌آید.
      </p>

      <h2>شمارش بدون ذخیره تمام اعضا</h2>
      <p>
        <Ltr>HyperLogLog</Ltr> یک ساختار داده احتمالاتی است که تعداد عناصر یکتا
        را به‌صورت تقریبی محاسبه می‌کند.
      </p>
      <p>
        به‌جای نگهداری خود شناسه‌ها، آن‌ها را هش می‌کند و با ثبت الگوهای آماری
        حاصل از هش‌ها، تعداد عناصر یکتا را تخمین می‌زند.
      </p>
      <p>
        مزیت مهم آن این است که حتی برای شمارش میلیون‌ها عنصر یکتا، حداکثر حدود
        ۱۲ کیلوبایت حافظه برای ساختار شمارش نیاز دارد و خطای استاندارد تخمین
        آن حدود ۰٫۸۱ درصد است.
      </p>

      <h2>ثبت و شمارش بازدیدکنندگان</h2>
      <p>
        با دستور <Ltr>PFADD</Ltr> شناسه بازدیدکنندگان را ثبت می‌کنیم:
      </p>
      <CodeBlock
        language="bash"
        code={`PFADD visitors:today user:1 user:2 user:3
PFADD visitors:today user:1 user:2`}
      />
      <p>
        حالا با <Ltr>PFCOUNT</Ltr> تعداد کاربران یکتا را می‌گیریم:
      </p>
      <CodeBlock
        language="bash"
        code={`PFCOUNT visitors:today
(integer) 3`}
      />
      <p>با اینکه پنج بازدید ثبت کردیم، فقط سه کاربر متفاوت داشتیم.</p>
      <p>
        حتی می‌توانیم تعداد کاربران یکتای امروز و دیروز را با هم تخمین بزنیم:
      </p>
      <CodeBlock
        language="bash"
        code={`PFCOUNT visitors:today visitors:yesterday`}
      />
      <p>
        کاربری که هر دو روز از سایت بازدید کرده باشد، در شمارش ترکیبی تکراری
        محسوب می‌شود.
      </p>

      <h2>چه زمانی Set و چه زمانی HyperLogLog؟</h2>
      <ul>
        <li>
          <strong>
            <Ltr>Set</Ltr>:
          </strong>{' '}
          وقتی تعداد دقیق، فهرست اعضا یا بررسی عضویت یک کاربر برایمان مهم است.
        </li>
        <li>
          <strong>
            <Ltr>HyperLogLog</Ltr>:
          </strong>{' '}
          وقتی فقط تعداد تقریبی اعضای یکتا را می‌خواهیم و مصرف حافظه اهمیت دارد.
        </li>
      </ul>
      <p>
        در <Ltr>HyperLogLog</Ltr> نمی‌توانیم فهرست بازدیدکنندگان را دریافت کنیم
        یا بفهمیم کاربر خاصی امروز از سایت بازدید کرده است یا نه، چون اساساً
        شناسه‌های آن‌ها را نگه نداشته‌ایم.
      </p>
    </>
  )
}

export function RedisGeospatialContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        فرض کنید در اپلیکیشن سفارش غذا، مشتری سفارشی ثبت کرده و باید پیک‌های
        نزدیک به رستوران را پیدا کنید. اگر هزاران پیک داشته باشید، خواندن همه
        موقعیت‌ها و محاسبه فاصله در برنامه هم کند است و هم ترافیک شبکه زیادی
        می‌سازد.
      </p>
      <p>
        قابلیت <Ltr>Geospatial</Ltr> در <Ltr>Redis</Ltr> همین پرسش را روی سرور
        پاسخ می‌دهد: موقعیت‌ها را ذخیره می‌کنیم و بعد می‌پرسیم «چه کسی در شعاع ۲
        کیلومتری این نقطه است؟» <Ltr>Redis</Ltr> فاصله‌ها را حساب می‌کند،
        می‌تواند نتیجه‌ها را مرتب کند و فقط همان چند پیک را برمی‌گرداند.
      </p>
      <p>
        این درس از ذخیره مختصات شروع می‌شود، بعد جست‌وجوی شعاعی را می‌بینیم و در
        پایان می‌فهمیم <Ltr>Redis</Ltr> این جست‌وجو را چطور روی یک{' '}
        <Ltr>Sorted Set</Ltr> انجام می‌دهد.
      </p>

      <h2>ذخیره موقعیت با GEOADD</h2>
      <p>
        هر پیک یک عضو از یک کلید <Ltr>Geospatial</Ltr> است. نام کلید را{' '}
        <Ltr>couriers</Ltr> می‌گذاریم و برای هر پیک مختصات و شناسه‌اش را
        می‌نویسیم. رستوران هم در نقطه <Ltr>51.3890, 35.6890</Ltr> قرار دارد:
      </p>
      <CodeBlock
        language="bash"
        code={`GEOADD couriers 51.3890 35.6990 "courier:1"
GEOADD couriers 51.3890 35.6660 "courier:2"
GEOADD couriers 51.4020 35.6920 "courier:3"
GEOADD couriers 51.3680 35.6800 "courier:4"`}
      />
      <p>هر خط چهار بخش دارد:</p>
      <ul>
        <li>
          <Ltr>couriers</Ltr> نام کلید است.
        </li>
        <li>
          عدد اول طول جغرافیایی (<Ltr>Longitude</Ltr>) است؛ فاصله شرقی-غربی از
          نصف‌النهار مبدأ.
        </li>
        <li>
          عدد دوم عرض جغرافیایی (<Ltr>Latitude</Ltr>) است؛ فاصله شمالی-جنوبی از
          خط استوا.
        </li>
        <li>
          <Ltr>courier:1</Ltr> شناسه پیک است؛ همان عضوی که بعداً در نتیجه
          جست‌وجو می‌بینید.
        </li>
      </ul>
      <p>
        خروجی <Ltr>GEOADD</Ltr> تعداد عضوهای تازه است. اگر همان شناسه را با
        مختصات جدید دوباره بنویسید، عضو تکراری ساخته نمی‌شود و موقعیت قبلی
        به‌روزرسانی می‌شود:
      </p>
      <CodeBlock
        language="bash"
        code={`GEOADD couriers CH 51.3950 35.6880 "courier:2"`}
      />
      <p>
        بدون <Ltr>CH</Ltr> خروجی <Ltr>0</Ltr> است، چون عضو تازه‌ای اضافه نشده؛
        با <Ltr>CH</Ltr> تعداد عضوهای اضافه‌شده یا تغییرکرده شمرده می‌شود. برای
        خواندن مختصات ذخیره‌شده از <Ltr>GEOPOS</Ltr> و برای فاصله دو عضو از{' '}
        <Ltr>GEODIST</Ltr> استفاده کنید:
      </p>
      <CodeBlock
        language="bash"
        code={`GEOPOS couriers "courier:1"
GEODIST couriers "courier:1" "courier:2" km`}
      />
      <Callout variant="danger" title="ترتیب طول و عرض را جابه‌جا نکنید">
        <p>
          <Ltr>GEOADD</Ltr> اول طول جغرافیایی و بعد عرض جغرافیایی می‌گیرد. اگر{' '}
          <Ltr>51.3890</Ltr> و <Ltr>35.6990</Ltr> را برعکس بنویسید، هر دو عدد
          در محدوده مجاز هستند و <Ltr>Redis</Ltr> خطا نمی‌دهد؛ فقط نقطه در جای
          اشتباهی ذخیره می‌شود. طول جغرافیایی باید بین <Ltr>-180</Ltr> و{' '}
          <Ltr>180</Ltr> و عرض جغرافیایی بین <Ltr>-85.05112878</Ltr> و{' '}
          <Ltr>85.05112878</Ltr> باشد. نواحی نزدیک قطب‌ها قابل ایندکس نیستند.
        </p>
      </Callout>

      <h2>پیدا کردن پیک‌های نزدیک با GEOSEARCH</h2>
      <p>
        حالا می‌خواهیم پیک‌هایی را پیدا کنیم که در شعاع ۲ کیلومتری رستوران
        هستند:
      </p>
      <CodeBlock
        language="bash"
        code={`GEOSEARCH couriers FROMLONLAT 51.3890 35.6890 BYRADIUS 2 km ASC WITHDIST`}
      />
      <p>خروجی نمونه:</p>
      <CodeBlock
        language="text"
        code={`1) 1) "courier:2"
   2) "0.5533"
2) 1) "courier:1"
   2) "1.1123"
3) 1) "courier:3"
   2) "1.2209"`}
      />
      <p>هر بخش این دستور یک نقش دارد:</p>
      <ul>
        <li>
          <Ltr>FROMLONLAT 51.3890 35.6890</Ltr> مرکز جست‌وجو را با مختصات مشخص
          می‌کند.
        </li>
        <li>
          <Ltr>BYRADIUS 2 km</Ltr> می‌گوید فقط اعضای داخل دایره ۲ کیلومتری
          برگردند.
        </li>
        <li>
          <Ltr>ASC</Ltr> نتیجه‌ها را از نزدیک‌ترین به دورترین مرتب می‌کند.
        </li>
        <li>
          <Ltr>WITHDIST</Ltr> فاصله هر نتیجه از مرکز را هم برمی‌گرداند؛ واحد آن
          همان واحد شعاع است.
        </li>
      </ul>
      <p>
        اگر مرکز جست‌وجو خودش یکی از اعضای کلید باشد، <Ltr>FROMMEMBER</Ltr>{' '}
        کوتاه‌تر است:
      </p>
      <CodeBlock
        language="bash"
        code={`GEOSEARCH couriers FROMMEMBER "courier:1" BYRADIUS 1 km ASC WITHDIST`}
      />
      <p>
        برای محدوده مستطیلی به‌جای دایره از <Ltr>BYBOX</Ltr> استفاده کنید؛ عرض
        و ارتفاع را به همان واحد می‌دهد:
      </p>
      <CodeBlock
        language="bash"
        code={`GEOSEARCH couriers FROMLONLAT 51.3890 35.6890 BYBOX 2 3 km ASC`}
      />
      <p>
        با <Ltr>WITHCOORD</Ltr> مختصات هر نتیجه هم برگردانده می‌شود و با{' '}
        <Ltr>COUNT</Ltr> می‌توانید سقف تعداد نتیجه‌ها را تعیین کنید.{' '}
        <Ltr>GEOSEARCH</Ltr> از <Ltr>Redis 6.2</Ltr> اضافه شده و جای دستور
        قدیمی‌تر <Ltr>GEORADIUS</Ltr> را گرفته است.
      </p>
      <Callout variant="warning" title="COUNT سقف تعداد است، نه فیلتر فاصله">
        <p>
          <Ltr>COUNT</Ltr> فقط سقف تعداد نتیجه است. اگر <Ltr>ANY</Ltr> را هم
          اضافه کنید، <Ltr>Redis</Ltr> به‌محض رسیدن به تعداد کافی متوقف می‌شود
          و ممکن است نزدیک‌ترین‌ها را برنگرداند. برای «نزدیک‌ترین‌ها» همیشه{' '}
          <Ltr>ASC</Ltr> را صریحاً بنویسید و <Ltr>ANY</Ltr> را فقط وقتی بزنید
          که هر نتیجه داخل محدوده قابل قبول است.
        </p>
      </Callout>

      <h2>همه‌چیز در یک سناریو</h2>
      <p>
        شکل زیر همان چهار پیک را گام‌به‌گام دنبال می‌کند: در تب اول موقعیت‌ها با{' '}
        <Ltr>GEOADD</Ltr> نوشته می‌شوند و در تب دوم دایره جست‌وجو، فاصله‌ها و
        نتیجه مرتب‌شده را می‌بینید.
      </p>
      <RedisGeospatialExplainer />
      <p>
        به گام ۶ نگاه کنید: <Ltr>courier:2</Ltr> با <Ltr>CH</Ltr> به‌روزرسانی
        شده و همچنان یک عضو است، نه دو عضو. در گام ۸ شعاع به <Ltr>1 km</Ltr> کم
        می‌شود و فقط نزدیک‌ترین پیک می‌ماند. در گام ۹ ببینید که{' '}
        <Ltr>COUNT 2</Ltr> چطور پیکی را که داخل دایره است حذف می‌کند. گام ۱۰ هم
        نشان می‌دهد مرکز جست‌وجو می‌تواند خود یک عضو باشد.
      </p>

      <h2>پشت صحنه: Sorted Set و Geohash</h2>
      <p>
        کلید <Ltr>Geospatial</Ltr> یک ساختار جدید نیست؛ همان{' '}
        <Ltr>Sorted Set</Ltr> است. هر پیک عضو این مجموعه است و به‌جای یک امتیاز
        معمولی، یک عدد <Ltr>Geohash</Ltr> به آن داده می‌شود. <Ltr>Redis</Ltr>{' '}
        طول و عرض جغرافیایی را به یک عدد ۵۲ بیتی تبدیل می‌کند که بیت‌های دو
        مختصات در هم بافته شده‌اند. نقاط نزدیک معمولاً عددهای نزدیک می‌گیرند؛
        به همین دلیل جست‌وجوی محدوده را می‌توان به چند بازه روی{' '}
        <Ltr>score</Ltr> تبدیل کرد.
      </p>
      <p>
        در نتیجه <Ltr>GEOADD</Ltr> و <Ltr>GEOSEARCH</Ltr> فقط پوسته خوانا
        هستند. <Ltr>ZREM</Ltr>، <Ltr>ZCARD</Ltr> و بقیه دستورهای{' '}
        <Ltr>Sorted Set</Ltr> هم روی همین کلید کار می‌کنند، اما{' '}
        <Ltr>ZSCORE</Ltr> عددی برمی‌گرداند که برای انسان معنا ندارد.
      </p>
      <p>
        فاصله‌ها با فرمول <Ltr>Haversine</Ltr> روی یک کره حساب می‌شوند، نه روی
        بیضوی واقعی زمین. این تقریب برای «نزدیک‌ترین پیک» کافی است، اما خطای آن
        در بدترین حالت تا حدود <Ltr>0.5%</Ltr> می‌رسد. همچنین مختصاتی که{' '}
        <Ltr>GEOPOS</Ltr> برمی‌گرداند ممکن است چند رقم آخرش با ورودی اولیه فرق
        کند، چون داخل <Ltr>Geohash</Ltr> گرد شده است.
      </p>
      <DeepDive title="Geohash و محدوده جست‌وجو دقیقاً چطور کار می‌کنند؟">
        <DeepDiveSection title="از مختصات تا عدد ۵۲ بیتی">
          <p>
            طول جغرافیایی بازه‌ای ۳۶۰ درجه و عرض جغرافیایی (در محدوده مجاز{' '}
            <Ltr>Redis</Ltr>) بازه‌ای حدود ۱۷۰ درجه دارد. <Ltr>Redis</Ltr> هر
            محور را به ۲۶ بیت تقسیم می‌کند و بیت‌ها را یکی‌یکی در هم می‌بافد:
            یک بیت عرض، یک بیت طول، تا ۵۲ بیت. عدد حاصل دقیقاً در مانتیس ۵۳
            بیتی یک <Ltr>double</Ltr> جا می‌شود و بدون گم‌شدن دقت ذخیره
            می‌شود.
          </p>
          <p>
            هر خانه حاصل از این تقسیم‌بندی در حدود چند ده سانتی‌متر است. برای
            همین است که مختصات ذخیره‌شده و مختصات بازگشتی <Ltr>GEOPOS</Ltr>{' '}
            ممکن است کمی با هم فرق کنند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="چرا جست‌وجوی شعاعی سریع است؟">
          <p>
            <Ltr>Redis</Ltr> شکل جست‌وجو (دایره یا مستطیل) را به یک محدوده
            مکانی تبدیل می‌کند. بعد خانه مرکزی و هشت خانه همسایه‌اش را انتخاب
            می‌کند، بیت‌های کم‌اهمیت‌تر <Ltr>score</Ltr> را کنار می‌گذارد و برای
            هر خانه یک بازه عددی می‌سازد. روی <Ltr>Sorted Set</Ltr> فقط همین
            بازه‌ها را می‌خواند، نه همه اعضا.
          </p>
          <p>
            در پایان اعضای هر خانه را بررسی می‌کند، آن‌هایی که بیرون شکل هستند
            کنار می‌گذارد و فاصله خط مستقیم را حساب می‌کند. به همین دلیل تعداد
            اعضای کلید می‌تواند خیلی بیشتر از تعداد نتیجه باشد، بدون اینکه
            همه‌شان خوانده شوند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="دقت فاصله و مختصات">
          <p>
            فرمول <Ltr>Haversine</Ltr> زمین را کره فرض می‌کند. برای مسیرهای
            شهری این تقریب معمولاً کافی است، اما برای کارهای دقیق نقشه‌برداری
            یا مرزهای حقوقی مناسب نیست. خطای حداکثری حدود <Ltr>0.5%</Ltr> است؛
            یعنی در فاصله ۱۰ کیلومتری ممکن است حدود ۵۰ متر اختلاف داشته باشید.
          </p>
          <p>
            دقت ذخیره مختصات هم بی‌نهایت نیست؛ عدد ۵۲ بیتی در حد کمتر از یک
            متر دقت دارد. اگر به دقت بالاتر یا هندسه پیچیده نیاز دارید،{' '}
            <Ltr>Redis</Ltr> ابزار درستی نیست.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>محدودیت‌ها و اشتباه‌های رایج</h2>
      <p>
        <Ltr>Geospatial</Ltr> برای «چه چیزی نزدیک من است؟» ساخته شده، نه برای
        مسیریابی. چند نکته را قبل از استفاده در نظر بگیرید:
      </p>
      <ul>
        <li>
          <strong>فاصله خط مستقیم است.</strong> نزدیک‌ترین پیک از نظر جغرافیایی
          ممکن است پشت یک رودخانه یا در ترافیک باشد و دیرتر برسد. برای زمان
          رسیدن و مسیر رانندگی به موتور مسیریابی نیاز دارید.
        </li>
        <li>
          <strong>همه‌چیز در حافظه است.</strong> ایندکس <Ltr>Geospatial</Ltr>{' '}
          هم مثل بقیه <Ltr>Redis</Ltr> در <Ltr>RAM</Ltr> نگه داشته می‌شود. برای
          میلیون‌ها نقطه، مصرف حافظه را از پیش حساب کنید.
        </li>
        <li>
          <strong>انقضای هر عضو جداگانه نیست.</strong> <Ltr>TTL</Ltr> روی کلید
          اعمال می‌شود، نه روی یک پیک. اگر می‌خواهید موقعیت هر پیک جدا منقضی
          شود، به ساختار دیگری کنار این کلید نیاز دارید.
        </li>
        <li>
          <strong>امتیازها را دستی عوض نکنید.</strong> اگر با <Ltr>ZADD</Ltr> یک
          امتیاز معمولی روی همین کلید بنویسید، <Ltr>GEOSEARCH</Ltr> آن را
          به‌عنوان <Ltr>Geohash</Ltr> تفسیر می‌کند و نتیجه بی‌معنا می‌شود؛{' '}
          <Ltr>GEOADD</Ltr> هم موقعیت را با یک <Ltr>Geohash</Ltr> جدید بازنویسی
          می‌کند.
        </li>
        <li>
          <strong>هر کلید یک ایندکس مستقل است.</strong> برای شهرها، پیک‌ها و
          فروشگاه‌ها کلیدهای جدا بسازید تا جست‌وجو روی مجموعه درست انجام شود.
        </li>
        <li>
          <strong>حذف با ZREM انجام می‌شود.</strong> دستور <Ltr>GEODEL</Ltr>{' '}
          وجود ندارد؛ چون کلید یک <Ltr>Sorted Set</Ltr> است، از <Ltr>ZREM</Ltr>{' '}
          استفاده کنید.
        </li>
      </ul>
      <Callout variant="warning" title="فاصله خط مستقیم، زمان رسیدن نیست">
        <p>
          اگر برای انتخاب پیک به زمان رسیدن، ترافیک یا مسیر یک‌طرفه نیاز دارید،
          خروجی <Ltr>GEOSEARCH</Ltr> فقط یک فهرست کاندیداست. در ادامه با سرویس
          مسیریابی زمان واقعی را حساب کنید و بعد انتخاب نهایی را انجام دهید.
        </p>
      </Callout>

      <h2>کجا مناسب است؟</h2>
      <table>
        <thead>
          <tr>
            <th>نیاز</th>
            <th>Redis Geospatial</th>
            <th>PostGIS</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>جست‌وجوی سریع «نزدیک من» با شعاع یا مستطیل</td>
            <td>مناسب؛ ساده و در حافظه</td>
            <td>مناسب؛ اما سنگین‌تر</td>
          </tr>
          <tr>
            <td>مسیر رانندگی و زمان رسیدن</td>
            <td>کافی نیست</td>
            <td>با افزونه مسیریابی</td>
          </tr>
          <tr>
            <td>چندضلعی، تقاطع و هندسه پیچیده</td>
            <td>پشتیبانی نمی‌کند</td>
            <td>پشتیبانی می‌کند</td>
          </tr>
          <tr>
            <td>دقت ژئودتیک بالا</td>
            <td>تقریبی</td>
            <td>بالاتر</td>
          </tr>
        </tbody>
      </table>
      <p>
        اگر فقط می‌خواهید چند صد هزار نقطه را در حافظه نگه دارید و سریع
        نزدیک‌ترین‌ها را پیدا کنید، <Ltr>Geospatial</Ltr> <Ltr>Redis</Ltr>{' '}
        گزینه ساده و سریعی است. اگر جست‌وجوهای هندسی پیچیده یا دقت بالا
        می‌خواهید، <Ltr>PostGIS</Ltr> یا یک موتور مکانی تخصصی انتخاب بهتری است.
      </p>

      <p>
        در درس بعدی سراغ ساختارهای احتمالاتی می‌رویم؛ ابزارهایی که با حافظه
        بسیار کم به پرسش‌هایی مثل «آیا این آیتم قبلاً دیده شده؟» پاسخ می‌دهند.
      </p>
    </>
  )
}

export function RedisProbabilisticContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        فرض کنید یک فروشگاه اینترنتی با ۱۰۰ میلیون محصول دارید. روزانه
        درخواست‌های زیادی برای شناسه‌هایی دریافت می‌کنید که اصلاً در فروشگاه
        وجود ندارند. چطور می‌توانیم بدون مراجعه به دیتابیس، جلوی این
        درخواست‌های بیهوده را بگیریم؟
      </p>
      <p>
        یک راه این است که شناسه تمام محصولات را در یک <Ltr>Set</Ltr> ذخیره
        کنیم؛ اما نگهداری ۱۰۰ میلیون شناسه حافظه زیادی مصرف می‌کند. اینجاست
        که فیلترهای احتمالاتی به کار می‌آیند.
      </p>

      <h2>Bloom Filter چیست؟</h2>
      <p>
        <Ltr>Bloom Filter</Ltr> به‌جای ذخیره خود شناسه‌ها، با استفاده از چند
        تابع هش، تعدادی بیت را در یک آرایه بیتی روشن می‌کند.
      </p>
      <p>هنگام جست‌وجو، همان بیت‌ها بررسی می‌شوند و فیلتر یکی از دو پاسخ را می‌دهد:</p>
      <ul>
        <li>
          <strong>قطعاً وجود ندارد:</strong> حداقل یکی از بیت‌ها خاموش است.
        </li>
        <li>
          <strong>احتمالاً وجود دارد:</strong> همه بیت‌ها روشن هستند؛ اما ممکن
          است شناسه‌های دیگری آن‌ها را روشن کرده باشند.
        </li>
      </ul>
      <CodeBlock
        language="bash"
        code={`BF.ADD products 101
BF.ADD products 102
BF.EXISTS products 101
(integer) 1
BF.EXISTS products 999
(integer) 0`}
      />
      <p>
        اگر نتیجه صفر باشد، نیازی به مراجعه به دیتابیس نداریم. اگر یک باشد،
        باید وجود محصول را در دیتابیس بررسی کنیم. به حالتی که فیلتر به‌اشتباه
        وجود یک شناسه را تأیید می‌کند،{' '}
        <strong>
          <Ltr>False Positive</Ltr>
        </strong>{' '}
        یا مثبت کاذب می‌گویند.
      </p>

      <h2>Cuckoo Filter چه تفاوتی دارد؟</h2>
      <p>
        فرض کنید محصولی از فروشگاه حذف شود. در <Ltr>Bloom Filter</Ltr> نمی‌توانیم
        به‌سادگی بیت‌های مربوط به آن را خاموش کنیم؛ چون ممکن است با محصولات
        دیگر مشترک باشند.
      </p>
      <p>
        <Ltr>Cuckoo Filter</Ltr> به‌جای بیت‌های مشترک، اثر انگشت کوچکی (
        <Ltr>Fingerprint</Ltr>) از هر شناسه نگه می‌دارد و امکان حذف را هم فراهم
        می‌کند.
      </p>
      <CodeBlock
        language="bash"
        code={`CF.ADD products:cf 101
CF.EXISTS products:cf 101
CF.DEL products:cf 101`}
      />
      <p>
        اگر فقط به افزودن و بررسی وجود داده نیاز دارید، <Ltr>Bloom Filter</Ltr>{' '}
        انتخاب مناسبی است. اگر حذف داده هم اهمیت دارد، <Ltr>Cuckoo Filter</Ltr>{' '}
        گزینه مناسب‌تری است. هر دو احتمال مثبت کاذب دارند.
      </p>

      <h2>Redis Stack چیست؟</h2>
      <p>
        <Ltr>Redis Stack</Ltr> مجموعه‌ای از قابلیت‌های توسعه‌یافته{' '}
        <Ltr>Redis</Ltr> بود که از طریق ماژول‌ها ارائه می‌شدند:
      </p>
      <ul>
        <li>
          <strong>
            <Ltr>RedisBloom</Ltr>:
          </strong>{' '}
          ساختارهای احتمالی مانند <Ltr>Bloom</Ltr> و <Ltr>Cuckoo</Ltr>
        </li>
        <li>
          <strong>
            <Ltr>RedisJSON</Ltr>:
          </strong>{' '}
          ذخیره و مدیریت داده‌های <Ltr>JSON</Ltr>
        </li>
        <li>
          <strong>
            <Ltr>RediSearch</Ltr>:
          </strong>{' '}
          جست‌وجو و ایندکس‌گذاری پیشرفته
        </li>
        <li>
          <strong>
            <Ltr>RedisTimeSeries</Ltr>:
          </strong>{' '}
          مدیریت داده‌های سری زمانی
        </li>
      </ul>

      <Callout variant="info" title="از Redis 8 به بعد">
        <p>
          از <Ltr>Redis 8</Ltr> به بعد، این قابلیت‌ها در توزیع اصلی{' '}
          <Ltr>Redis</Ltr> ادغام شده‌اند و دیگر برای استفاده از آن‌ها نیازی به
          نصب جداگانه <Ltr>Redis Stack</Ltr> نیست.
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
