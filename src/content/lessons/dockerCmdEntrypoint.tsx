import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const cmdExamples = `# فرم exec (توصیه‌شده)
CMD ["node", "server.js"]

# فرم shell
CMD node server.js

# اجرای ایمیج با دستور دیگر، CMD را نادیده می‌گیرد
docker run my-app:1.0 sh`

const entrypointExamples = `# ENTRYPOINT دستور ثابت است
ENTRYPOINT ["node", "server.js"]

# آرگومان‌های docker run به ENTRYPOINT اضافه می‌شوند
docker run my-app:1.0 --port 8080
# معادل: node server.js --port 8080`

const combined = `ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]

# docker run my-nginx            -> docker-entrypoint.sh nginx -g "daemon off;"
# docker run my-nginx bash       -> docker-entrypoint.sh bash`

const shellVsExec = `# فرم shell: شل فرایند اصلی می‌شود
CMD node server.js
# در واقع اجرا می‌شود: /bin/sh -c "node server.js"

# فرم exec: برنامه مستقیم اجرا می‌شود
CMD ["node", "server.js"]
# فرایند node همان PID 1 است`

export function DockerCmdEntrypointContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        دو دستور <Ltr>CMD</Ltr> و <Ltr>ENTRYPOINT</Ltr> تعیین می‌کنند کانتینر با
        چه فرایندی بالا بیاید. تفاوتشان کوچک به نظر می‌رسد اما روی رفتار{' '}
        <Ltr>docker run</Ltr>، ارسال سیگنال و خاموش‌شدن تمیز اثر مستقیم دارد. در
        این درس هر دو و تفاوت فرم <Ltr>shell</Ltr> و <Ltr>exec</Ltr> را روشن
        می‌کنیم.
      </p>

      <h2>CMD: دستور پیش‌فرض</h2>
      <p>
        <Ltr>CMD</Ltr> می‌گوید اگر کاربر دستوری در <Ltr>docker run</Ltr> نداد،
        چه چیزی اجرا شود. اگر دستور بدهید، <Ltr>CMD</Ltr> کامل نادیده گرفته
        می‌شود.
      </p>
      <CodeBlock code={cmdExamples} language="docker" filename="Dockerfile" />

      <h2>ENTRYPOINT: دستور ثابت</h2>
      <p>
        <Ltr>ENTRYPOINT</Ltr> فرایند اصلی را تعیین می‌کند و آرگومان‌های{' '}
        <Ltr>docker run</Ltr> به آن اضافه می‌شوند. این رفتار برای ایمیج‌هایی که
        مثل یک ابزار عمل می‌کنند ایده‌آل است.
      </p>
      <CodeBlock code={entrypointExamples} language="docker" filename="Dockerfile" />

      <h2>ترکیب CMD و ENTRYPOINT</h2>
      <p>
        رایج‌ترین الگو این است که <Ltr>ENTRYPOINT</Ltr> اسکریپت آماده‌سازی باشد و{' '}
        <Ltr>CMD</Ltr> آرگومان‌های پیش‌فرض آن را بدهد. اگر کاربر آرگومان بدهد،
        آرگومان‌های <Ltr>CMD</Ltr> جایگزین می‌شوند.
      </p>
      <CodeBlock code={combined} language="docker" filename="Dockerfile" />

      <h2>فرم shell در برابر exec</h2>
      <p>
        هر دو دستور را می‌توان به دو شکل نوشت. شکل <Ltr>exec</Ltr> یک آرایهٔ
        JSON است و برنامه را مستقیم اجرا می‌کند. شکل <Ltr>shell</Ltr> رشتهٔ ساده
        است و Docker آن را به <Ltr>/bin/sh -c</Ltr> می‌سپارد.
      </p>
      <CodeBlock code={shellVsExec} language="docker" filename="Dockerfile" />
      <table>
        <thead>
          <tr>
            <th>ویژگی</th>
            <th>فرم exec</th>
            <th>فرم shell</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>فرایند اصلی</td>
            <td>خود برنامه</td>
            <td><Ltr>/bin/sh</Ltr></td>
          </tr>
          <tr>
            <td>دریافت سیگنال</td>
            <td>مستقیم</td>
            <td>وابسته به شل</td>
          </tr>
          <tr>
            <td>جایگزینی متغیر</td>
            <td>خیر</td>
            <td>بله</td>
          </tr>
          <tr>
            <td>پیشنهاد</td>
            <td>تقریباً همیشه</td>
            <td>فقط برای نیاز خاص</td>
          </tr>
        </tbody>
      </table>

      <Callout variant="danger" title="SIGTERM به برنامه نمی‌رسد">
        در فرم shell، <Ltr>/bin/sh</Ltr> فرایند PID 1 است و برنامه فرزند آن است.
        وقتی <Ltr>docker stop</Ltr> اجرا می‌شود، سیگنال به شل می‌رسد و اغلب
        برنامهٔ شما فرصت خاموش‌شدن تمیز را پیدا نمی‌کند. نتیجه: قطع ناگهانی و
        از دست رفتن داده.
      </Callout>

      <h2>PID 1 و رفتار خاص آن</h2>
      <p>
        اولین فرایند داخل هر کانتینر PID 1 است. در لینوکس PID 1 رفتار ویژه‌ای
        دارد: سیگنال‌هایی که هندلر ندارند نادیده گرفته می‌شوند و فرایندهای یتیم
        باید جمع‌آوری شوند. اگر برنامهٔ شما برای این نقش ساخته نشده باشد، ممکن
        است سیگنال را نادیده بگیرد یا فرایندهای زامبی جمع نکند.
      </p>

      <DeepDive title="چرا شل سیگنال را forward نمی‌کند؟">
        <DeepDiveSection title="شل منتظر فرزند می‌ماند">
          <p>
            وقتی <Ltr>/bin/sh -c "node server.js"</Ltr> اجرا می‌شود، شل فرایند
            فرزند را می‌سازد و منتظر آن می‌ماند. سیگنال <Ltr>SIGTERM</Ltr> به
            شل می‌رسد، اما شل به‌طور خودکار آن را به فرزند منتقل نمی‌کند. بعضی
            شل‌ها با <Ltr>exec</Ltr> جایگزین می‌شوند، بعضی نه.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="راه‌حل: exec form یا init">
          <p>
            ساده‌ترین راه استفاده از فرم <Ltr>exec</Ltr> است تا برنامه مستقیم
            PID 1 شود. اگر به شل نیاز دارید، از <Ltr>tini</Ltr> یا{' '}
            <Ltr>dumb-init</Ltr> به‌عنوان PID 1 استفاده کنید؛ این ابزارها سیگنال
            را forward می‌کنند و فرایندهای زامبی را جمع می‌کنند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="گزینه init در Docker">
          <p>
            با <Ltr>docker run --init</Ltr> یک init کوچک به‌عنوان PID 1 تزریق
            می‌شود. این گزینه برای برنامه‌هایی که خودشان مدیریت سیگنال را درست
            انجام نمی‌دهند بسیار مفید است.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>نوشتن CMD به شکل shell بدون دلیل:</strong> سیگنال و خاموش‌شدن
          تمیز را خراب می‌کند.
        </li>
        <li>
          <strong>استفادهٔ هم‌زمان از CMD برای دستور اصلی و ENTRYPOINT برای همان دستور:</strong>{' '}
          آرگومان‌ها دوبار اعمال می‌شوند یا رفتار غیرمنتظره می‌سازند.
        </li>
        <li>
          <strong>انتظار override شدن ENTRYPOINT با docker run:</strong> فقط
          آرگومان‌ها اضافه می‌شوند؛ برای تغییر ENTRYPOINT باید{' '}
          <Ltr>--entrypoint</Ltr> بدهید.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>CMD</Ltr> پیش‌فرض قابل جایگزینی است و <Ltr>ENTRYPOINT</Ltr> فرایند
        ثابت. فرم <Ltr>exec</Ltr> را پیش‌فرض بگیرید تا سیگنال‌ها درست برسند و
        کانتینر تمیز خاموش شود. در درس بعد می‌بینیم چه چیزی هنگام build به
        Docker فرستاده می‌شود و چرا حجم آن مهم است.
      </p>
    </>
  )
}
