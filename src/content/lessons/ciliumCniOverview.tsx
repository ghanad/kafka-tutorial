import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'
import { ServiceRequestFlowDiagram } from '../../components/diagrams/ServiceRequestFlowDiagram'
import { KubeProxyVsCiliumExplainer } from '../../components/simulators/KubeProxyVsCiliumExplainer'

const cniConfig = `# /etc/cni/net.d/10-cilium.conflist (نمونهٔ ساده‌شده)
{
  "cniVersion": "1.0.0",
  "name": "cilium",
  "plugins": [
    {
      "type": "cilium-cni",
      "ipam": {
        "type": "cilium"
      }
    }
  ]
}`

const inspectCni = `# کانفیگ فعال CNI روی یک نود
ls /etc/cni/net.d/

# باینری‌های CNI که kubelet صدا می‌زند
ls /opt/cni/bin/

# کدام CNI در کلاستر فعال است؟
kubectl -n kube-system get pods -o wide | grep -Ei 'cilium|calico|flannel|antrea|weave'`

export function CiliumCniOverviewContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        قبل از این‌که وارد معماری Cilium شویم، باید بدانیم Cilium اصلاً چه نقشی
        در کلاستر دارد. Cilium یک <Ltr>CNI</Ltr> است؛ اما این عبارت برای خیلی‌ها
        مبهم است. در این درس اول یادآوری می‌کنیم <Ltr>CNI</Ltr> چیست و دقیقاً چه
        کاری انجام می‌دهد و مرز کارش با <Ltr>kube-proxy</Ltr> کجاست، بعد Cilium
        را با <Ltr>Calico</Ltr>، <Ltr>Flannel</Ltr> و <Ltr>Antrea</Ltr> مقایسه
        می‌کنیم تا بدانید چرا این دوره روی Cilium تمرکز دارد و کجا انتخاب‌های
        دیگر منطقی‌ترند.
      </p>

      <Callout variant="info" title="CNI یک محصول نیست، یک قرارداد است">
        <Ltr>CNI</Ltr> مخفف <Ltr>Container Network Interface</Ltr> است: یک
        مشخصه (<Ltr>spec</Ltr>) و مجموعه‌ای از کتابخانه‌ها که تعیین می‌کند
        <Ltr>kubelet</Ltr> چطور به یک افزونهٔ شبکه بگوید «برای این Pod شبکه
        بساز». خود کوبرنتیز شبکهٔ Podها را پیاده‌سازی نمی‌کند؛ فقط این قرارداد را
        صدا می‌زند.
      </Callout>

      <h2>۱. CNI دقیقاً چه کاری انجام می‌دهد؟</h2>
      <p>
        مدل شبکهٔ کوبرنتیز روی سه انتظار بنا شده است؛ این سه مورد پایهٔ همهٔ
        بحث‌های این دوره‌اند، پس دقیق بخوانیدشان:
      </p>
      <ul>
        <li>
          <strong>هر Pod آدرس IP یکتای خودش را دارد.</strong> این آدرس با نود و
          با هیچ Pod دیگری شریک نیست؛ به همین دلیل می‌توان یک Pod را مستقیماً با
          IP خودش خطاب کرد، نه با پورت روی نود.
        </li>
        <li>
          <strong>
            Podها بدون <Ltr>NAT</Ltr> با هم صحبت می‌کنند.
          </strong>{' '}
          بسته از Pod مبدأ با همان IP مبدأ به Pod مقصد می‌رسد و در مسیر هیچ
          ترجمهٔ آدرسی لازم نیست؛ هر Pod دیگری را با آدرس واقعی‌اش می‌بیند.
        </li>
        <li>
          <strong>نودها هم می‌توانند به Podها برسند.</strong> دسترسی به Pod محدود
          به داخل کلاستر نیست؛ <Ltr>kubelet</Ltr>، <Ltr>kube-proxy</Ltr> و
          ابزارهای روی نود باید بتوانند به IP پاد وصل شوند و پاسخ بگیرند.
        </li>
      </ul>
      <p>
        <strong>
          هیچ‌کدام از این سه مورد داخل خود کوبرنتیز پیاده نشده است.
        </strong>{' '}
        کوبرنتیز فقط انتظارش را تعریف می‌کند و اجرای آن را به افزونهٔ شبکه
        می‌سپارد. وقتی یک Pod ساخته می‌شود، <Ltr>kubelet</Ltr> از{' '}
        <Ltr>CRI</Ltr> می‌خواهد <Ltr>sandbox</Ltr> شبکه را بسازد و سپس یک
        افزونهٔ <Ltr>CNI</Ltr> را با عملیات <Ltr>ADD</Ltr> صدا می‌زند.
      </p>
      <p>
        آن افزونه در عمل این کارها را انجام می‌دهد:
      </p>
      <ul>
        <li>
          یک جفت <Ltr>veth</Ltr> می‌سازد و یک سر آن را داخل{' '}
          <Ltr>network namespace</Ltr> پاد می‌برد.
        </li>
        <li>
          از یک سازوکار <Ltr>IPAM</Ltr> به پاد آدرس IP می‌دهد.
        </li>
        <li>
          مسیرها و قواعد لازم را طوری تنظیم می‌کند که بسته‌ها به مقصد درست برسند.
        </li>
        <li>
          نتیجه را به شکل یک ساختار <Ltr>JSON</Ltr> به <Ltr>kubelet</Ltr>
          برمی‌گرداند تا آدرس و مسیرها ثبت شوند.
        </li>
      </ul>
      <p>
        وقتی Pod حذف می‌شود، <Ltr>kubelet</Ltr> عملیات <Ltr>DEL</Ltr> را صدا
        می‌زند تا منابع آزاد شوند. نسخه‌های جدیدتر یک عملیات <Ltr>CHECK</Ltr> هم
        دارند که سلامت پیکربندی را بررسی می‌کند.
      </p>

      <h2>۲. کانفیگ CNI کجا زندگی می‌کند؟</h2>
      <p>
        افزونه‌های <Ltr>CNI</Ltr> باینری‌های مستقلی هستند که معمولاً در{' '}
        <Ltr className="font-mono">/opt/cni/bin</Ltr> قرار می‌گیرند. این‌که کدام
        افزونه و با چه تنظیماتی اجرا شود، در فایل‌های{' '}
        <Ltr className="font-mono">/etc/cni/net.d</Ltr> توصیف می‌شود. یک نمونهٔ
        ساده‌شده برای Cilium چنین است:
      </p>
      <CodeBlock code={cniConfig} language="json" filename="10-cilium.conflist" />
      <p>
        برای دیدن وضعیت واقعی روی یک نود، همین دو مسیر کافی است. توجه کنید که
        کانفیگ <Ltr>CNI</Ltr> محلیِ هر نود است؛ به همین دلیل نصب اشتباه یا
        نیمه‌کارهٔ یک افزونه روی یک نود می‌تواند فقط همان نود را خراب کند.
      </p>
      <CodeBlock code={inspectCni} language="bash" filename="inspect-cni.sh" />

      <h2>۳. CNI چه چیزی را انجام نمی‌دهد؟</h2>
      <p>
        بزرگ‌ترین منبع سردرگمی همین‌جاست. <Ltr>CNI</Ltr> فقط مسئول اتصال شبکهٔ
        پاد است؛ بقیهٔ قابلیت‌های شبکه معمولاً کار اجزای دیگری است:
      </p>
      <table>
        <thead>
          <tr>
            <th>نیاز</th>
            <th>معمولاً چه چیزی انجام می‌دهد</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>آدرس و اتصال Pod</td>
            <td>
              افزونهٔ <Ltr>CNI</Ltr>
            </td>
          </tr>
          <tr>
            <td>
              آدرس مجازی <Ltr>Service</Ltr> و توزیع بار
            </td>
            <td>
              <Ltr>kube-proxy</Ltr> (یا جایگزین آن مثل Cilium)
            </td>
          </tr>
          <tr>
            <td>نام‌گذاری سرویس‌ها</td>
            <td>
              <Ltr>CoreDNS</Ltr>
            </td>
          </tr>
          <tr>
            <td>اعمال سیاست شبکه</td>
            <td>
              خود افزونهٔ <Ltr>CNI</Ltr>، اگر پیاده‌سازی کرده باشد
            </td>
          </tr>
          <tr>
            <td>رمزنگاری ترافیک بین نودها</td>
            <td>
              افزونهٔ <Ltr>CNI</Ltr> یا ابزار جداگانه، بسته به انتخاب شما
            </td>
          </tr>
        </tbody>
      </table>
      <Callout variant="warning" title="سیاست شبکه بخشی از خود CNI نیست">
        مشخصهٔ <Ltr>CNI</Ltr> هیچ الزامی برای پشتیبانی از{' '}
        <Ltr>NetworkPolicy</Ltr> ندارد. بعضی افزونه‌ها آن را کامل پیاده می‌کنند،
        بعضی فقط بخشی را، و بعضی اصلاً. اگر امنیت شبکه برایتان مهم است، این را
        جزو معیار انتخاب بررسی کنید، نه یک قابلیت بدیهی.
      </Callout>

      <h2>۴. kube-proxy و CNI چه تفاوتی دارند؟</h2>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        این دو را زیاد با هم اشتباه می‌گیرند، چون هر دو به «شبکه» مربوط‌اند؛ اما
        دو نقش جدا دارند. اگر فقط یک جمله از این درس یادتان بماند، همین باشد:{' '}
        <strong>
          <Ltr>CNI</Ltr> بسته را به <Ltr>Pod</Ltr> می‌رساند؛{' '}
          <Ltr>kube-proxy</Ltr> تصمیم می‌گیرد بستهٔ <Ltr>Service</Ltr> به کدام{' '}
          <Ltr>Pod</Ltr> برسد.
        </strong>{' '}
        Cilium هر دو نقش را در یک <Ltr>datapath</Ltr> با <Ltr>eBPF</Ltr> انجام
        می‌دهد و به همین دلیل می‌تواند جای <Ltr>kube-proxy</Ltr> را بگیرد.
      </p>
      <p>برای روشن شدن مرز کار، این دو را جدا ببینید:</p>
      <ul>
        <li>
          <strong>CNI — لایهٔ اتصال:</strong> وقتی Pod ساخته می‌شود، رابط{' '}
          <Ltr>veth</Ltr> می‌سازد، IP می‌دهد و مسیرها را طوری تنظیم می‌کند که
          Pod با Podهای دیگر و با نودها بدون <Ltr>NAT</Ltr> حرف بزند. کارش با
          «رساندن بسته به مقصد واقعی» تمام می‌شود و از <Ltr>Service</Ltr> هیچ
          نمی‌داند.
        </li>
        <li>
          <strong>kube-proxy — لایهٔ سرویس:</strong> آدرس مجازی{' '}
          <Ltr>ClusterIP</Ltr> را می‌شناسد، بسته‌های آن را با <Ltr>DNAT</Ltr> به
          یکی از Podهای پشت سرویس ترجمه می‌کند، بار را بین آن‌ها پخش می‌کند و
          پاسخ را به همان <Ltr>ClusterIP</Ltr> برمی‌گرداند. <Ltr>NodePort</Ltr>{' '}
          و <Ltr>LoadBalancer</Ltr> هم کار همین لایه است.
        </li>
      </ul>
      <p>
        پس این دو رقیب نیستند؛ پشت سر هم کار می‌کنند: <Ltr>kube-proxy</Ltr> بسته
        را به IP یک Pod تبدیل می‌کند و <Ltr>CNI</Ltr> آن بسته را به همان Pod
        می‌رساند. به همین دلیل در یک کلاستر معمولی هر دو را دارید.
      </p>
      <p>
        شکل زیر همین مسیر را برای یک درخواست، گام‌به‌گام نشان می‌دهد: یک Pod فقط
        نام سرویس را می‌شناسد، <Ltr>CoreDNS</Ltr> آدرس <Ltr>ClusterIP</Ltr> را
        برمی‌گرداند، <Ltr>kube-proxy</Ltr> آن را با <Ltr>DNAT</Ltr> به IP یک Pod
        تبدیل می‌کند و در پایان <Ltr>CNI</Ltr> بسته را به همان Pod می‌رساند. به
        شماره‌های روی فلش‌ها دقت کنید؛ ترتیب همان ترتیبی است که در یک درخواست
        واقعی رخ می‌دهد.
      </p>
      <ServiceRequestFlowDiagram />
      <p>
        نکتهٔ اصلی دربارهٔ Cilium همین‌جاست: Cilium یک <Ltr>CNI</Ltr> است (لایهٔ
        اتصال را انجام می‌دهد)، اما منطق لایهٔ سرویس را هم داخل همان{' '}
        <Ltr>datapath</Ltr> پیاده کرده است. یعنی می‌تواند نقش{' '}
        <Ltr>kube-proxy</Ltr> را هم بر عهده بگیرد و در حالت{' '}
        <Ltr>kubeProxyReplacement</Ltr> آن را کامل حذف کند. مزیت این کار:
      </p>
      <ul>
        <li>
          <strong>یک datapath به جای دو:</strong> به‌جای زنجیره‌های{' '}
          <Ltr>iptables</Ltr> (یا <Ltr>IPVS</Ltr>) در کنار مسیریابی CNI، همهٔ
          تصمیم‌ها در یک برنامهٔ <Ltr>eBPF</Ltr> گرفته می‌شوند.
        </li>
        <li>
          <strong>یک جزء کمتر:</strong> حذف <Ltr>kube-proxy</Ltr> یعنی یک
          DaemonSet کمتر برای ارتقا، عیب‌یابی و رصد.
        </li>
        <li>
          <strong>مقیاس‌پذیری بهتر:</strong> تصمیم با lookup در map گرفته می‌شود،
          نه با پیمایش زنجیره‌ای که با تعداد <Ltr>Service</Ltr>ها بلندتر می‌شود.
        </li>
        <li>
          <strong>یکپارچگی با سیاست:</strong> توزیع بار و سیاست شبکه در همان نقطه
          اجرا می‌شوند، پس رفتار قابل‌پیش‌بینی‌تر و مشاهده‌پذیرتر است.
        </li>
      </ul>
      <Callout variant="info" title="اگر kube-proxy را حذف نکنید چه می‌شود؟">
        Cilium بدون <Ltr>kubeProxyReplacement</Ltr> هم کار می‌کند؛ در این حالت{' '}
        <Ltr>kube-proxy</Ltr> همان نقش قبلی را دارد و Cilium فقط شبکهٔ پاد و
        سیاست را بر عهده می‌گیرد. این ترکیب اشکالی ندارد، اما دو مسیر موازی برای
        یک کار دارید و عیب‌یابی سخت‌تر می‌شود.
      </Callout>
      <p>
        شکل زیر همان یک درخواست را دو بار دنبال می‌کند: یک بار روی مسیر{' '}
        <Ltr>kube-proxy</Ltr> و یک بار روی مسیر Cilium. با دکمه‌های گام جلو
        بروید و ببینید مقصد بسته دقیقاً کجا عوض می‌شود.
      </p>
      <KubeProxyVsCiliumExplainer />
      <DeepDive title="iptables، IPVS یا eBPF؛ تفاوت کجا ظاهر می‌شود؟">
        <DeepDiveSection title="iptables">
          <p>
            <Ltr>kube-proxy</Ltr> برای هر <Ltr>Service</Ltr> چند زنجیرهٔ پشت سر
            هم می‌سازد: یکی برای خود سرویس، یکی برای انتخاب backend و یکی برای هر
            endpoint. هر بستهٔ جدید باید این زنجیره‌ها را از بالا به پایین پیمایش
            کند؛ پس زمان تصمیم با تعداد <Ltr>Service</Ltr>ها خطی رشد می‌کند و هر
            تغییر endpoint باعث بازنویسی بخشی از قاعده‌ها می‌شود.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="IPVS">
          <p>
            در حالت <Ltr>IPVS</Ltr>، <Ltr>kube-proxy</Ltr> به‌جای زنجیره‌های
            طولانی از جدول هش هسته استفاده می‌کند؛ lookup سریع‌تر و مقیاس‌پذیرتر
            است. اما همچنان یک جزء جدا با قواعد خودش است و بخشی از کارها (مثل{' '}
            <Ltr>masquerade</Ltr>) هنوز از <Ltr>iptables</Ltr> استفاده می‌کند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="eBPF">
          <p>
            Cilium قاعده‌ها را به map تبدیل می‌کند و برنامهٔ <Ltr>eBPF</Ltr> در
            همان نقطه‌ای که بسته عبور می‌کند تصمیم می‌گیرد. به‌روزرسانی map
            افزایشی است و برای مسیرهای رایج نیازی به پیمایش زنجیره نیست؛ همین
            تفاوت است که جایگزینی <Ltr>kube-proxy</Ltr> را ممکن می‌کند.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>۵. چرا CNIها این‌قدر متفاوت‌اند؟</h2>
      <p>
        مشخصهٔ <Ltr>CNI</Ltr> فقط رابط را تعریف می‌کند، نه نحوهٔ انتقال بسته. به
        همین دلیل هر افزونه می‌تواند <Ltr>datapath</Ltr> خودش را بسازد: یکی
        بسته‌ها را در یک تونل <Ltr>VXLAN</Ltr> می‌پیچد، یکی مسیرهای بومی شبکه را
        ترجیح می‌دهد، یکی از <Ltr>iptables</Ltr> استفاده می‌کند و یکی مثل Cilium
        منطق را با <Ltr>eBPF</Ltr> داخل هسته اجرا می‌کند. این تفاوت‌ها روی
        کارایی، پیچیدگی عملیاتی و قابلیت‌های امنیتی اثر مستقیم دارند.
      </p>

      <h2>۶. مقایسهٔ Cilium با سایر CNIها</h2>
      <p>
        جدول زیر خلاصه‌ای است از افزونه‌هایی که بیشتر در کلاسترهای واقعی دیده
        می‌شوند. ستون‌ها را به‌عنوان «پیش‌فرض رایج» بخوانید، نه قانون مطلق؛
        بیشتر این ابزارها حالت‌های پیکربندی متعددی دارند.
      </p>
      <table>
        <thead>
          <tr>
            <th>معیار</th>
            <th>Cilium</th>
            <th>Calico</th>
            <th>Flannel</th>
            <th>Antrea</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Datapath اصلی</td>
            <td>
              <Ltr>eBPF</Ltr> (با حالت <Ltr>iptables</Ltr> هم موجود است)
            </td>
            <td>
              <Ltr>iptables</Ltr> یا <Ltr>eBPF</Ltr> (حالت جدید)
            </td>
            <td>
              تونل سادهٔ <Ltr>VXLAN</Ltr> یا <Ltr>host-gw</Ltr>
            </td>
            <td>
              <Ltr>Open vSwitch</Ltr> با <Ltr>eBPF</Ltr>
            </td>
          </tr>
          <tr>
            <td>سیاست شبکه</td>
            <td>
              L3/L4 و L7 با <Ltr>CiliumNetworkPolicy</Ltr>
            </td>
            <td>
              L3/L4 کامل، L7 محدودتر
            </td>
            <td>ندارد</td>
            <td>
              L3/L4 و بخشی از L7
            </td>
          </tr>
          <tr>
            <td>جایگزینی kube-proxy</td>
            <td>بله، کامل</td>
            <td>
              در حالت <Ltr>eBPF</Ltr> بله
            </td>
            <td>خیر</td>
            <td>بله</td>
          </tr>
          <tr>
            <td>رمزنگاری</td>
            <td>
              <Ltr>WireGuard</Ltr> و <Ltr>IPsec</Ltr>
            </td>
            <td>
              <Ltr>WireGuard</Ltr> و <Ltr>IPsec</Ltr>
            </td>
            <td>خیر (به‌صورت پیش‌فرض)</td>
            <td>
              <Ltr>IPsec</Ltr>
            </td>
          </tr>
          <tr>
            <td>مشاهده‌پذیری</td>
            <td>
              <Ltr>Hubble</Ltr> و متریک‌های غنی
            </td>
            <td>
              <Ltr>Felix</Ltr> و متریک‌های پایه
            </td>
            <td>حداقلی</td>
            <td>
              ابزارهای <Ltr>Antrea</Ltr>
            </td>
          </tr>
          <tr>
            <td>پیچیدگی عملیاتی</td>
            <td>متوسط تا بالا</td>
            <td>متوسط</td>
            <td>کم</td>
            <td>متوسط</td>
          </tr>
          <tr>
            <td>مناسب‌ترین کاربرد</td>
            <td>
              امنیت، مشاهده‌پذیری و شبکهٔ پیشرفته
            </td>
            <td>
              شبکهٔ عمومی با سیاست‌های L3/L4
            </td>
            <td>
              کلاستر ساده و سریع
            </td>
            <td>
              محیط‌های <Ltr>VMware</Ltr> و <Ltr>NSX</Ltr>
            </td>
          </tr>
        </tbody>
      </table>

      <h3>Calico</h3>
      <p>
        <Ltr>Calico</Ltr> قدیمی‌ترین و جاافتاده‌ترین گزینه در کنار Cilium است.
        مدل ذهنی‌اش «شبکهٔ IP بومی با سیاست‌های دقیق» است و در حالت{' '}
        <Ltr>BGP</Ltr> می‌تواند بدون تونل و با مسیریابی واقعی کار کند. اگر
        تیم شما بیشتر به <Ltr>iptables</Ltr> و مدل سنتی شبکه عادت دارد،
        <Ltr>Calico</Ltr> انتخاب کم‌ریسک‌تری است. اما برای سیاست‌های لایهٔ
        کاربرد و مشاهده‌پذیری عمیق، به اندازهٔ Cilium یکپارچه نیست.
      </p>

      <h3>Flannel</h3>
      <p>
        <Ltr>Flannel</Ltr> ساده‌ترین گزینه است: یک تونل <Ltr>VXLAN</Ltr> می‌سازد
        تا پادها روی نودهای مختلف همدیگر را ببینند. نه سیاست شبکه دارد، نه
        جایگزین <Ltr>kube-proxy</Ltr> می‌شود و نه مشاهده‌پذیری چندانی. برای
        کلاستر آزمایشی یا محیطی که امنیت شبکه در آن اولویت نیست، انتخاب سریع و
        کم‌دردسری است.
      </p>

      <h3>Antrea</h3>
      <p>
        <Ltr>Antrea</Ltr> بر پایهٔ <Ltr>Open vSwitch</Ltr> ساخته شده و در
        محیط‌هایی که <Ltr>VMware</Ltr> یا <Ltr>NSX</Ltr> دارند محبوب است. سیاست
        شبکه و جایگزینی <Ltr>kube-proxy</Ltr> را پشتیبانی می‌کند و از نظر
        قابلیت به Cilium نزدیک است، اما اکوسیستم و ابزارهای مشاهده‌پذیری‌اش
        کوچک‌ترند.
      </p>

      <h2>۷. Cilium چه چیزی را متفاوت می‌کند؟</h2>
      <p>
        Cilium هم یک <Ltr>CNI</Ltr> است و همان قرارداد را رعایت می‌کند؛ تفاوتش
        در چیزهایی است که روی همان datapath می‌سازد:
      </p>
      <ul>
        <li>
          <strong>تصمیم مبتنی بر identity:</strong> سیاست‌ها به برچسب‌ها گره
          می‌خورند، نه به آدرس IP؛ پس با ری‌استارت پادها نمی‌شکنند.
        </li>
        <li>
          <strong>یکپارچگی datapath:</strong> مسیریابی، توزیع بار سرویس و سیاست
          در یک برنامهٔ <Ltr>eBPF</Ltr> اجرا می‌شوند، نه در چند زنجیرهٔ جدا.
        </li>
        <li>
          <strong>سیاست L7:</strong> می‌توانید فقط متد یا مسیر مشخصی از{' '}
          <Ltr>HTTP</Ltr> را مجاز کنید، نه کل پورت را.
        </li>
        <li>
          <strong>مشاهده‌پذیری درونی:</strong> <Ltr>Hubble</Ltr> جریان‌ها را از
          همان نقطهٔ تصمیم می‌خواند.
        </li>
        <li>
          <strong>فراتر از CNI:</strong> <Ltr>ClusterMesh</Ltr> برای چند کلاستر
          و <Ltr>Tetragon</Ltr> برای امنیت runtime هم در همان اکوسیستم‌اند.
        </li>
      </ul>
      <p>
        این قابلیت‌ها رایگان نیستند: Cilium از نظر مفهومی سنگین‌تر از{' '}
        <Ltr>Flannel</Ltr> است و برای عیب‌یابی باید <Ltr>eBPF</Ltr> و{' '}
        <Ltr>datapath</Ltr> را بفهمید. دقیقاً همین‌جاست که بقیهٔ این دوره معنا
        پیدا می‌کند.
      </p>

      <h2>۸. کدام را انتخاب کنیم؟</h2>
      <ul>
        <li>
          اگر فقط می‌خواهید پادها به هم برسند و کار تمام است:{' '}
          <Ltr>Flannel</Ltr>.
        </li>
        <li>
          اگر سیاست‌های L3/L4 و مسیریابی بومی شبکه اولویت دارد:{' '}
          <Ltr>Calico</Ltr>.
        </li>
        <li>
          اگر امنیت لایهٔ کاربرد، مشاهده‌پذیری و جایگزینی <Ltr>kube-proxy</Ltr>{' '}
          مهم است: Cilium.
        </li>
        <li>
          اگر زیرساخت شما <Ltr>VMware</Ltr> یا <Ltr>NSX</Ltr> است:{' '}
          <Ltr>Antrea</Ltr> را جدی بررسی کنید.
        </li>
      </ul>
      <Callout variant="tip" title="معیار عملی">
        انتخاب CNI را با «محبوبیت» انجام ندهید؛ با سه پرسش انجام دهید: چه سطحی
        از سیاست شبکه لازم دارید، چه کسی باید آن را عیب‌یابی کند، و آیا تیم شما
        ظرفیت یادگیری <Ltr>eBPF</Ltr> را دارد یا نه.
      </Callout>

      <DeepDive title="جزئیات مشخصهٔ CNI: نسخه‌ها، زنجیره و IPAM">
        <DeepDiveSection title="conflist و زنجیرهٔ افزونه‌ها">
          <p>
            بعضی کانفیگ‌ها یک افزونهٔ واحد دارند و بعضی یک{' '}
            <Ltr>conflist</Ltr> با چند افزونه پشت سر هم. در مدل زنجیره‌ای،
            افزونه‌ها به‌ترتیب اجرا می‌شوند و هر کدام می‌تواند بخشی از کار را
            انجام دهد؛ مثلاً یکی رابط بسازد و دیگری <Ltr>IPAM</Ltr> را بر عهده
            بگیرد. Cilium معمولاً همهٔ این کارها را در یک افزونه جمع می‌کند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="IPAM یعنی چه؟">
          <p>
            <Ltr>IPAM</Ltr> مخفف <Ltr>IP Address Management</Ltr> است: تصمیم
            می‌گیرد کدام آدرس به کدام پاد برسد و چطور آزاد شود. پیاده‌سازی‌های
            رایج شامل <Ltr>host-local</Ltr> (هر نود یک بازهٔ محلی)،{' '}
            <Ltr>whereabouts</Ltr> (توزیع‌شده) و IPAM اختصاصی خود Cilium است که
            می‌تواند از استخرهای کلاستری یا حتی شبکهٔ ابری تغذیه شود.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="نسخهٔ مشخصه چرا مهم است؟">
          <p>
            نسخهٔ <Ltr>cniVersion</Ltr> در فایل کانفیگ تعیین می‌کند خروجی{' '}
            <Ltr>ADD</Ltr> چه شکلی باشد و کدام قابلیت‌ها (مثل{' '}
            <Ltr>CHECK</Ltr> یا <Ltr>GC</Ltr>) پشتیبانی شوند. ناسازگاری نسخه
            بین <Ltr>kubelet</Ltr> و افزونه یکی از خطاهای رایج هنگام نصب دستی
            است.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباه‌های رایج</h2>
      <Callout variant="danger" title="انتظار سیاست شبکه از هر CNI">
        <Ltr>CNI</Ltr> بودن به معنی پشتیبانی از <Ltr>NetworkPolicy</Ltr> نیست.
        <Ltr>Flannel</Ltr> هیچ سیاستی اعمال نمی‌کند؛ اگر روی آن حساب کنید،
        ترافیک بدون محدودیت رد و بدل می‌شود.
      </Callout>
      <Callout variant="danger" title="اشتباه گرفتن CNI با kube-proxy">
        دادن IP به پاد و مسیریابی به آن، کار <Ltr>CNI</Ltr> است. تبدیل آدرس{' '}
        <Ltr>Service</Ltr> به پاد و توزیع بار، کار <Ltr>kube-proxy</Ltr> است؛
        مگر این‌که مثل Cilium آن نقش را هم بر عهده بگیرید.
      </Callout>
      <Callout variant="warning" title="نصب هم‌زمان دو CNI">
        اگر دو افزونهٔ <Ltr>CNI</Ltr> هم‌زمان فعال باشند، کانفیگ‌ها با هم
        رقابت می‌کنند و نتیجهٔ مسیریابی غیرقابل‌پیش‌بینی می‌شود. قبل از نصب
        Cilium مطمئن شوید <Ltr>CNI</Ltr> پیش‌فرض کلاستر خاموش شده است.
      </Callout>

      <h2>جمع‌بندی</h2>
      <ul className="rounded-xl bg-slate-100 p-4 font-bold text-slate-800 dark:bg-slate-800/80 dark:text-slate-200">
        <li>
          <Ltr>CNI</Ltr> یک قرارداد برای ساخت شبکهٔ پاد است، نه یک شبکهٔ آماده.
        </li>
        <li>
          کار اصلی آن ساخت رابط، دادن IP و تنظیم مسیر است؛ سرویس و DNS جدا هستند.
        </li>
        <li>
          ترجمهٔ آدرس <Ltr>Service</Ltr> به Pod کار <Ltr>kube-proxy</Ltr> است؛
          Cilium همین کار را با <Ltr>eBPF</Ltr> انجام می‌دهد و می‌تواند جای آن را
          بگیرد.
        </li>
        <li>
          تفاوت CNIها در <Ltr>datapath</Ltr>، سیاست، رمزنگاری و مشاهده‌پذیری است.
        </li>
        <li>
          Cilium همان قرارداد را با <Ltr>eBPF</Ltr> و قابلیت‌های بیشتر پیاده
          می‌کند.
        </li>
        <li>
          انتخاب درست به نیاز امنیتی، تیم عملیات و زیرساخت شما بستگی دارد.
        </li>
      </ul>
      <p>
        حالا که جای Cilium در دنیای <Ltr>CNI</Ltr> روشن است، در درس بعد به
        اجزای درونی آن می‌رویم: <Ltr>Agent</Ltr>، <Ltr>Operator</Ltr>،{' '}
        <Ltr>Envoy</Ltr> و <Ltr>Hubble</Ltr> چطور کنار هم کار می‌کنند.
      </p>
    </>
  )
}
