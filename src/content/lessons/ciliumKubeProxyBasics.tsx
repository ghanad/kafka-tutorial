import { Callout } from '../../components/ui/Callout'
import { Ltr } from '../../components/ui/Ltr'
import { KubeProxyRequestPathExplainer } from '../../components/simulators/KubeProxyRequestPathExplainer'

export function CiliumKubeProxyBasicsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        هر <Ltr>Pod</Ltr> آدرس مستقل خودش را دارد و <Ltr>CNI</Ltr> این آدرس را
        می‌دهد و بسته را به پاد می‌رساند. اما پادها ناپایدارند و هر لحظه ممکن است
        بمیرند و با <Ltr>IP</Ltr> تازه برگردند. پس یک برنامه چطور می‌تواند به
        «دیتابیس» وصل شود، بدون اینکه آدرس پادها را بداند؟ پاسخ{' '}
        <Ltr>Service</Ltr> است و کسی که آدرس ثابت آن را به پادهای واقعی وصل
        می‌کند، <Ltr>kube-proxy</Ltr> است. در این درس یک بسته را از{' '}
        <Ltr>Pod A</Ltr> تا <Ltr>Pod B</Ltr> دنبال می‌کنیم تا ببینیم{' '}
        <Ltr>kube-proxy</Ltr> دقیقاً کجای این مسیر است و کجا نیست.
      </p>

      <h2>مسیر یک بسته از Pod A تا Pod B</h2>
      <p>
        در توضیح تعاملی زیر یک بسته را از لحظهٔ پرسیدن نام سرویس تا رسیدن پاسخ
        دنبال می‌کنیم. به گام‌های ۴ و ۵ دقت کنید: همان‌جا مقصد بسته عوض می‌شود و{' '}
        <Ltr>conntrack</Ltr> این تبدیل را به یاد می‌سپارد. در گام ۸ می‌بینید که
        خود <Ltr>kube-proxy</Ltr> هیچ‌وقت در مسیر دادهٔ بسته نیست.
      </p>

      <KubeProxyRequestPathExplainer />

      <p>
        دو نکته از این مسیر بیرون می‌آید. اول اینکه تغییر مقصد روی همان نودی
        انجام می‌شود که <Ltr>Pod A</Ltr> رویش است، پس آدرس مجازی هیچ‌وقت روی
        شبکهٔ بین نودها دیده نمی‌شود. دوم اینکه انتخاب پاد برای هر{' '}
        <strong>اتصال</strong> انجام می‌شود، نه برای هر درخواست. مثل تماس تلفنی:
        وقتی به یک داخلی وصل شدید، تا قطع نکنید همان‌جا می‌مانید.
      </p>
      <Callout variant="warning" title="اتصال‌های طولانی به یک پاد می‌چسبند">
        اگر برنامه‌تان یک اتصال را باز نگه دارد و همه‌چیز را از آن بفرستد، همهٔ
        درخواست‌ها به یک پاد می‌روند. برای پخش بهتر بار روی چند پاد، معمولاً
        باید اتصال‌ها کوتاه باشند یا از <Ltr>keep-alive</Ltr> و یک متعادل‌کنندهٔ
        سطح <Ltr>L7</Ltr> استفاده کنید. <Ltr>kube-proxy</Ltr> سطح{' '}
        <Ltr>L4</Ltr> کار می‌کند و محتوای درخواست را نمی‌بیند.
      </Callout>

      <h2>kube-proxy چه کاری می‌کند و چه کاری نمی‌کند؟</h2>
      <p>
        <Ltr>kube-proxy</Ltr> خودش هیچ بسته‌ای را جابه‌جا نمی‌کند. روی هر نود
        جدول قاعده می‌نویسد و <Ltr>kernel</Ltr> آن را اجرا می‌کند. به همین دلیل
        مرز مسئولیت‌ها روشن است:
      </p>
      <table>
        <thead>
          <tr>
            <th>این کار</th>
            <th>کار چه کسی است</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>تبدیل <Ltr>ClusterIP</Ltr> به <Ltr>IP</Ltr> واقعی پاد</td>
            <td><Ltr>kube-proxy</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>IP</Ltr> دادن به پاد و رساندن بسته به آن</td>
            <td><Ltr>CNI</Ltr></td>
          </tr>
          <tr>
            <td>پیدا کردن <Ltr>ClusterIP</Ltr> از روی نام سرویس</td>
            <td><Ltr>CoreDNS</Ltr></td>
          </tr>
          <tr>
            <td>اعمال محدودیت‌های <Ltr>NetworkPolicy</Ltr></td>
            <td>معمولاً <Ltr>CNI</Ltr></td>
          </tr>
          <tr>
            <td>ورود ترافیک از بیرون کلاستر</td>
            <td><Ltr>Ingress</Ltr> یا <Ltr>Gateway API</Ltr></td>
          </tr>
        </tbody>
      </table>
      <p>
        این قواعد از فهرست پادهای آمادهٔ هر <Ltr>Service</Ltr> ساخته می‌شوند که
        در <Ltr>EndpointSlice</Ltr> نگه‌داری می‌شود. <Ltr>kube-proxy</Ltr> روی
        هر نود جداگانه اجرا می‌شود و جدول خودش را دارد؛ پس اگر روی یک نود مشکل
        داشته باشد، فقط پادهای همان نود نمی‌توانند به <Ltr>Service</Ltr>ها
        برسند.
      </p>

      <h2>اشتباه‌های رایج</h2>
      <Callout variant="danger" title="انتظار پخش بار روی هر درخواست نداشته باشید">
        <Ltr>kube-proxy</Ltr> اتصال را انتخاب می‌کند، نه درخواست را. اگر یک
        اتصال <Ltr>TCP</Ltr> طولانی را باز نگه دارید، همهٔ پیام‌ها به همان پاد
        می‌روند. برای پخش سطح درخواست به یک پروکسی <Ltr>L7</Ltr> یا{' '}
        <Ltr>Service Mesh</Ltr> نیاز دارید.
      </Callout>
      <Callout variant="warning" title="ClusterIP را پینگ نکنید">
        <Ltr>ClusterIP</Ltr> یک آدرس مجازی است که به هیچ کارت شبکه‌ای تعلق ندارد.
        بسیاری از پیاده‌سازی‌ها به <Ltr>ICMP</Ltr> پاسخ نمی‌دهند؛ نبودِ پاسخ{' '}
        <Ltr>ping</Ltr> لزوماً یعنی سرویس خراب نیست. با یک اتصال{' '}
        <Ltr>TCP</Ltr> واقعی به پورت سرویس آزمایش کنید.
      </Callout>
      <Callout variant="danger" title="kube-proxy جای Ingress نیست">
        <Ltr>kube-proxy</Ltr> ترافیک <Ltr>Service</Ltr> را در سطح شبکهٔ نود
        مسیریابی می‌کند. ترجمهٔ نام دامنه، <Ltr>TLS</Ltr> و مسیریابی بر اساس
        مسیر <Ltr>HTTP</Ltr> کار <Ltr>Ingress</Ltr> یا <Ltr>Gateway API</Ltr>{' '}
        است؛ این دو لایه را با هم اشتباه نگیرید.
      </Callout>

      <h2>جمع‌بندی</h2>
      <ul>
        <li>
          <Ltr>Service</Ltr> یک آدرس ثابت می‌دهد، چون پادها ناپایدارند و{' '}
          <Ltr>IP</Ltr>شان عوض می‌شود.
        </li>
        <li>
          آن آدرس (<Ltr>ClusterIP</Ltr>) مجازی است و جایی روی شبکه وجود ندارد.
        </li>
        <li>
          <Ltr>kube-proxy</Ltr> روی هر نود جدول قاعده می‌نویسد و <Ltr>kernel</Ltr>{' '}
          آن را اجرا می‌کند؛ خودش در مسیر داده نیست.
        </li>
        <li>
          انتخاب پاد برای هر اتصال است، نه برای هر درخواست.
        </li>
        <li>
          <Ltr>CNI</Ltr> بسته را به پاد می‌رساند؛ <Ltr>kube-proxy</Ltr> تصمیم
          می‌گیرد بستهٔ <Ltr>Service</Ltr> به کدام پاد برود.
        </li>
      </ul>
      <p>
        در درس بعد می‌بینیم Cilium چطور همین نقش را داخل datapath خودش برمی‌دارد
        و <Ltr>kube-proxy</Ltr> را کامل حذف می‌کند، و این جایگزینی چه معنایی برای
        تعادل بار و کارایی دارد.
      </p>
    </>
  )
}
