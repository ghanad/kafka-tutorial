import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { DiagramPlaceholder } from '../../components/ui/DiagramPlaceholder'
import { Ltr } from '../../components/ui/Ltr'
import { KubeProxyVsCiliumExplainer } from '../../components/simulators/KubeProxyVsCiliumExplainer'

export function CiliumCniComparisonContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        در درس قبل دیدیم <Ltr>CNI</Ltr> یک قرارداد است و همهٔ افزونه‌ها یک رابط
        را رعایت می‌کنند. پس چرا نتیجهٔ آن‌ها این‌قدر متفاوت است؟ چون قرارداد فقط
        رابط را تعیین می‌کند، نه نحوهٔ انتقال بسته. همان سناریوی وب و پایگاه داده
        را نگه می‌داریم و این بار می‌پرسیم: هر <Ltr>CNI</Ltr> بسته را از کدام
        مسیر می‌برد و چه چیزی روی آن مسیر می‌سازد؟
      </p>

      <h2>۱. چرا CNIها متفاوت‌اند؟ تفاوت datapath</h2>
      <p>
        بیشترین تفاوت <Ltr>CNI</Ltr>ها در <Ltr>datapath</Ltr> است؛ یعنی جایی که
        تصمیم گرفته می‌شود بسته چطور از مبدأ به مقصد برسد:
      </p>
      <ul>
        <li>
          <strong>
            <Ltr>iptables</Ltr>:
          </strong>{' '}
          برای هر <Ltr>Service</Ltr> چند زنجیرهٔ پشت سر هم ساخته می‌شود. هر بستهٔ
          جدید باید این زنجیره‌ها را پیمایش کند؛ با زیاد شدن <Ltr>Service</Ltr>ها،
          زنجیره بلندتر و تصمیم کندتر می‌شود.
        </li>
        <li>
          <strong>
            <Ltr>IPVS</Ltr>:
          </strong>{' '}
          به‌جای زنجیره‌های طولانی از جدول هش <Ltr>kernel</Ltr> استفاده می‌شود؛{' '}
          <Ltr>lookup</Ltr> سریع‌تر و مقیاس‌پذیرتر است. اما همچنان یک جزء جدا با
          قواعد خودش است و بخشی از کارها مثل <Ltr>masquerade</Ltr> هنوز از{' '}
          <Ltr>iptables</Ltr> استفاده می‌کند.
        </li>
        <li>
          <strong>تونل:</strong> بسته داخل <Ltr>VXLAN</Ltr> یا <Ltr>Geneve</Ltr>{' '}
          پیچیده می‌شود. ساده برای راه‌اندازی، اما سربار بسته‌بندی دارد.
        </li>
        <li>
          <strong>
            <Ltr>eBPF</Ltr>:
          </strong>{' '}
          برنامه‌ای در <Ltr>kernel</Ltr> در همان نقطه‌ای که بسته عبور می‌کند
          تصمیم می‌گیرد و به‌جای پیمایش زنجیره، در <Ltr>map</Ltr> جست‌وجو
          می‌کند. همین تفاوت است که ترکیب مسیریابی، توزیع بار و سیاست را در یک{' '}
          <Ltr>datapath</Ltr> ممکن می‌کند.
        </li>
      </ul>
      <p>
        این تفاوت‌ها روی کارایی در مقیاس، مشاهده‌پذیری، توان سیاست‌گذاری و
        پیچیدگی عملیاتی اثر مستقیم دارند.
      </p>

      <DeepDive title="iptables، IPVS یا eBPF؛ تفاوت کجا ظاهر می‌شود؟">
        <DeepDiveSection title="iptables">
          <p>
            در <Ltr>iptables</Ltr>، <Ltr>kube-proxy</Ltr> برای هر{' '}
            <Ltr>Service</Ltr> چند زنجیره می‌سازد: یکی برای خود سرویس، یکی برای
            انتخاب <Ltr>backend</Ltr> و یکی برای هر <Ltr>endpoint</Ltr>. هر
            بستهٔ جدید این زنجیره‌ها را از بالا به پایین طی می‌کند؛ پس زمان تصمیم
            با تعداد{' '}
            <Ltr>Service</Ltr>ها خطی رشد می‌کند و هر تغییر endpoint بخشی از
            قاعده‌ها را بازنویسی می‌کند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="IPVS">
          <p>
            در <Ltr>IPVS</Ltr>، به‌جای زنجیره‌های طولانی از جدول هش{' '}
            <Ltr>kernel</Ltr> استفاده می‌شود؛ <Ltr>lookup</Ltr> سریع‌تر است،
            اما همچنان یک جزء جدا با قواعد خودش داریم.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="eBPF">
          <p>
            در <Ltr>eBPF</Ltr>، قاعده‌ها به map تبدیل می‌شوند و برنامهٔ{' '}
            <Ltr>eBPF</Ltr> در همان نقطهٔ عبور بسته تصمیم می‌گیرد. به‌روزرسانی{' '}
            <Ltr>map</Ltr> افزایشی است و برای مسیرهای رایج نیازی به پیمایش
            زنجیره نیست.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <DiagramPlaceholder
        title="iptables در برابر eBPF"
        description={
          <>
            نشان دهد در <Ltr>iptables</Ltr> زنجیرهٔ قواعد با تعداد{' '}
            <Ltr>Service</Ltr>ها بلندتر می‌شود و هر بسته باید آن را طی کند؛ در{' '}
            <Ltr>eBPF</Ltr> یک برنامه در نقطهٔ عبور بسته با lookup در map تصمیم
            می‌گیرد.
          </>
        }
        elements={
          <>
            زنجیرهٔ قواعد <Ltr>iptables</Ltr>، بسته‌های ورودی، فلش پیمایش زنجیره،
            برنامهٔ <Ltr>eBPF</Ltr>، map، فلش lookup و فلش خروجی.
          </>
        }
      />

      <h2>۲. جایگزینی kube-proxy توسط Cilium</h2>
      <p>
        یادآوری از درس قبل: <Ltr>kube-proxy</Ltr> یک controller است که قواعد{' '}
        <Ltr>Service</Ltr> را برنامه‌ریزی می‌کند و <Ltr>kernel</Ltr> آن‌ها را
        اعمال می‌کند. <Ltr>Cilium</Ltr> می‌تواند همان تصمیم را در <Ltr>eBPF</Ltr>{' '}
        بگیرد و اصلاً به <Ltr>kube-proxy</Ltr> نیاز نداشته باشد. در این حالت،
        ترجمهٔ <Ltr>ClusterIP</Ltr> به IP پاد و انتخاب <Ltr>backend</Ltr> در
        همان <Ltr>datapath</Ltr> انجام می‌شود.
      </p>
      <p>
        در نسخه‌های جدید <Ltr>Cilium</Ltr>، گزینهٔ{' '}
        <Ltr className="font-mono">kubeProxyReplacement</Ltr> بولین است:{' '}
        <Ltr className="font-mono">true</Ltr> یعنی <Ltr>Cilium</Ltr> مسئولیت
        لایهٔ <Ltr>Service</Ltr> را کامل بر عهده می‌گیرد و <Ltr>kube-proxy</Ltr>{' '}
        لازم نیست؛ <Ltr className="font-mono">false</Ltr> یعنی{' '}
        <Ltr>kube-proxy</Ltr> می‌ماند و <Ltr>Cilium</Ltr> فقط شبکهٔ پاد و سیاست
        را انجام می‌دهد. حالت‌های چندوضعیتی قدیمی دیگر پشتیبانی نمی‌شوند و نباید
        مبنای طراحی قرار بگیرند.
      </p>

      <KubeProxyVsCiliumExplainer />

      <p>
        مزیت این کار سه چیز است: یک <Ltr>datapath</Ltr> به جای دو، یک جزء کمتر
        برای ارتقا و عیب‌یابی، و تصمیم مبتنی بر <Ltr>lookup</Ltr> در{' '}
        <Ltr>map</Ltr> به جای پیمایش زنجیره. اگر{' '}
        <Ltr className="font-mono">kubeProxyReplacement</Ltr> را{' '}
        <Ltr className="font-mono">false</Ltr> بگذارید، ترکیب اشکالی ندارد، اما
        دو مسیر موازی برای یک کار دارید و عیب‌یابی سخت‌تر می‌شود.
      </p>

      <h2>۳. جدول مقایسه</h2>
      <table>
        <thead>
          <tr>
            <th>معیار</th>
            <th>
              <Ltr>Cilium</Ltr>
            </th>
            <th>
              <Ltr>Calico</Ltr>
            </th>
            <th>
              <Ltr>Flannel</Ltr>
            </th>
            <th>
              <Ltr>Antrea</Ltr>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <Ltr>datapath</Ltr> اصلی
            </td>
            <td>
              <Ltr>eBPF</Ltr> (حالت <Ltr>iptables</Ltr> هم دارد)
            </td>
            <td>
              <Ltr>iptables</Ltr> یا <Ltr>eBPF</Ltr>
            </td>
            <td>
              تونل <Ltr>VXLAN</Ltr> یا <Ltr>host-gw</Ltr>
            </td>
            <td>
              <Ltr>Open vSwitch</Ltr>
            </td>
          </tr>
          <tr>
            <td>سیاست شبکه</td>
            <td>
              <Ltr>L3/L4</Ltr> و <Ltr>L7</Ltr>
            </td>
            <td>
              <Ltr>L3/L4</Ltr> کامل، <Ltr>L7</Ltr> محدودتر
            </td>
            <td>ندارد</td>
            <td>
              <Ltr>L3/L4</Ltr> و <Ltr>L7</Ltr> در نسخه‌های جدید
            </td>
          </tr>
          <tr>
            <td>
              جایگزینی <Ltr>kube-proxy</Ltr>
            </td>
            <td>بله</td>
            <td>
              در حالت <Ltr>eBPF</Ltr> بله
            </td>
            <td>خیر</td>
            <td>بله</td>
          </tr>
          <tr>
            <td>مناسب چه کسی</td>
            <td>
              امنیت <Ltr>L7</Ltr>، مشاهده‌پذیری و شبکهٔ پیشرفته
            </td>
            <td>
              تیم‌های آشنا با شبکهٔ <Ltr>IP</Ltr> و سیاست <Ltr>L3/L4</Ltr>
            </td>
            <td>کلاستر ساده و آزمایشی</td>
            <td>
              محیط‌های <Ltr>VMware</Ltr> و <Ltr>NSX</Ltr>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        در یک خط دربارهٔ بقیهٔ قابلیت‌ها: <Ltr>Cilium</Ltr> رمزنگاری{' '}
        <Ltr>WireGuard</Ltr> و <Ltr>IPsec</Ltr> و مشاهده‌پذیری{' '}
        <Ltr>Hubble</Ltr> را دارد؛ <Ltr>Calico</Ltr> فقط <Ltr>WireGuard</Ltr>{' '}
        دارد و <Ltr>IPsec</Ltr> ندارد؛ <Ltr>Flannel</Ltr> بسته به backend
        انتخابی با <Ltr>WireGuard</Ltr> امکان‌پذیر است، ولی قابلیت امنیتی پیشرفته
        ندارد؛ <Ltr>Antrea</Ltr> هم <Ltr>IPsec</Ltr> و هم <Ltr>WireGuard</Ltr>{' '}
        دارد و ابزارهای مشاهده‌پذیری خودش را.
      </p>
      <p>
        این جدول بر اساس نسخه‌های رایج فعلی است و قابلیت‌ها در نسخه‌های جدید
        تغییر می‌کند. قبل از انتخاب، مستندات همان نسخه‌ای را که نصب می‌کنید
        ببینید.
      </p>

      <h2>۴. هر CNI در یک تا دو جمله</h2>
      <ul>
        <li>
          <strong>
            <Ltr>Calico</Ltr>:
          </strong>{' '}
          جاافتاده‌ترین گزینه در کنار <Ltr>Cilium</Ltr>؛ مدل ذهنی‌اش شبکهٔ IP
          بومی با <Ltr>BGP</Ltr> و سیاست‌های <Ltr>L3/L4</Ltr> است. اگر تیم با{' '}
          <Ltr>iptables</Ltr> و مسیریابی سنتی راحت است، انتخاب کم‌ریسک‌تری است.
        </li>
        <li>
          <strong>
            <Ltr>Flannel</Ltr>:
          </strong>{' '}
          ساده‌ترین گزینه؛ یک تونل <Ltr>VXLAN</Ltr> می‌سازد تا پادها روی نودهای
          مختلف همدیگر را ببینند. سیاست شبکه ندارد و برای کلاستر آزمایشی یا
          محیطی که امنیت شبکه اولویت نیست مناسب است.
        </li>
        <li>
          <strong>
            <Ltr>Antrea</Ltr>:
          </strong>{' '}
          بر پایهٔ <Ltr>Open vSwitch</Ltr> و محبوب در محیط‌های{' '}
          <Ltr>VMware</Ltr> و <Ltr>NSX</Ltr>؛ سیاست <Ltr>L3/L4</Ltr> و در
          نسخه‌های جدید <Ltr>L7</Ltr> دارد و می‌تواند جای <Ltr>kube-proxy</Ltr>{' '}
          را بگیرد.
        </li>
      </ul>

      <h2>۵. Cilium چه چیزی را متفاوت می‌کند؟</h2>
      <p>
        <Ltr>Cilium</Ltr> هم همان قرارداد <Ltr>CNI</Ltr> را رعایت می‌کند؛
        تفاوتش در چیزهایی است که روی همان <Ltr>datapath</Ltr> می‌سازد:
      </p>
      <ul>
        <li>
          <strong>
            سیاست مبتنی بر <Ltr>identity</Ltr>:
          </strong>{' '}
          سیاست‌ها به برچسب‌ها گره می‌خورند، نه به IP؛ پس با ری‌استارت پادها
          نمی‌شکنند.
        </li>
        <li>
          <strong>
            <Ltr>datapath</Ltr> یکپارچه:
          </strong>{' '}
          مسیریابی، توزیع بار <Ltr>Service</Ltr> و سیاست در یک برنامهٔ{' '}
          <Ltr>eBPF</Ltr> اجرا می‌شوند.
        </li>
        <li>
          <strong>
            سیاست <Ltr>L7</Ltr>:
          </strong>{' '}
          می‌توانید فقط متد یا مسیر مشخصی از{' '}
          <Ltr>HTTP</Ltr> را مجاز کنید، نه کل پورت را.
        </li>
        <li>
          <strong>مشاهده‌پذیری درونی:</strong> <Ltr>Hubble</Ltr> جریان‌ها را از
          همان نقطهٔ تصمیم می‌خواند.
        </li>
        <li>
          <strong>
            فراتر از <Ltr>CNI</Ltr>:
          </strong>{' '}
          <Ltr>ClusterMesh</Ltr> برای چند کلاستر و <Ltr>Tetragon</Ltr> برای
          امنیت <Ltr>runtime</Ltr> در همان اکوسیستم‌اند.
        </li>
      </ul>

      <h2>۶. هزینه‌ها و ملاحظات عملی Cilium</h2>
      <p>این قابلیت‌ها رایگان نیستند. قبل از انتخاب، این هزینه‌ها را جدی بگیرید:</p>
      <ul>
        <li>
          <strong>
            نسخهٔ <Ltr>kernel</Ltr>:
          </strong>{' '}
          قابلیت‌های <Ltr>eBPF</Ltr> به <Ltr>kernel</Ltr> نسبتاً جدید وابسته‌اند.
          روی <Ltr>kernel</Ltr>های قدیمی یا کلاسترهای مدیریت‌شده‌ای که انتخاب{' '}
          <Ltr>kernel</Ltr> را به شما نمی‌دهند، ممکن است بعضی قابلیت‌ها در دسترس
          نباشند.
        </li>
        <li>
          <strong>بار عملیاتی بیشتر:</strong> <Ltr>Cilium</Ltr> چند جزء دارد؛
          معمولاً agent، operator و <Ltr>Hubble</Ltr>، و در بعضی حالت‌ها{' '}
          <Ltr>Envoy</Ltr>. در محیط <Ltr>airgap</Ltr> باید همهٔ این{' '}
          <Ltr>image</Ltr>ها را جداگانه <Ltr>mirror</Ltr>، مدیریت و نسخه‌گذاری
          کنید.
        </li>
        <li>
          <strong>دشواری تغییر CNI روی کلاستر زنده:</strong> تغییر <Ltr>CNI</Ltr>{' '}
          یک <Ltr>rolling restart</Ltr> ساده نیست؛ شبکهٔ پادها در میانهٔ کار عوض
          می‌شود. معمولاً به برنامهٔ مهاجرت، پنجرهٔ نگهداری یا بازسازی کلاستر
          نیاز دارید.
        </li>
        <li>
          <strong>پیچیدگی مفهومی:</strong> برای عیب‌یابی باید <Ltr>eBPF</Ltr> و{' '}
          <Ltr>datapath</Ltr> را بفهمید. این همان چیزی است که بقیهٔ این دوره
          برایش ساخته شده است.
        </li>
      </ul>

      <h2>۷. راهنمای انتخاب</h2>
      <p>
        انتخاب <Ltr>CNI</Ltr> را با «محبوبیت» انجام ندهید. این معیارها را به
        ترتیب اهمیت در محیط خودتان بررسی کنید:
      </p>
      <ul>
        <li>
          <strong>امنیت لایهٔ کاربرد:</strong> اگر باید ترافیک <Ltr>HTTP</Ltr> را
          بر اساس متد یا مسیر محدود کنید، <Ltr>Cilium</Ltr> گزینهٔ مستقیم است و{' '}
          <Ltr>Antrea</Ltr> در نسخه‌های جدید هم <Ltr>L7</Ltr> دارد.
        </li>
        <li>
          <strong>مشاهده‌پذیری:</strong> اگر جریان‌های شبکه و تصمیم‌های سیاست را
          باید بدون ابزار جانبی ببینید، <Ltr>Hubble</Ltr> در <Ltr>Cilium</Ltr>{' '}
          مزیت روشنی دارد.
        </li>
        <li>
          <strong>
            جایگزینی <Ltr>kube-proxy</Ltr>:
          </strong>{' '}
          اگر می‌خواهید یک <Ltr>datapath</Ltr> و یک جزء کمتر داشته باشید،{' '}
          <Ltr>Cilium</Ltr>، <Ltr>Calico</Ltr> در حالت <Ltr>eBPF</Ltr> و{' '}
          <Ltr>Antrea</Ltr> این کار را می‌کنند.
        </li>
        <li>
          <strong>آشنایی تیم:</strong> اگر تیم با <Ltr>iptables</Ltr>،{' '}
          <Ltr>BGP</Ltr> و مدل سنتی شبکه راحت است، <Ltr>Calico</Ltr>{' '}
          کم‌ریسک‌تر است. اگر تیم ظرفیت یادگیری <Ltr>eBPF</Ltr> را دارد،{' '}
          <Ltr>Cilium</Ltr> گزینهٔ قوی‌تری است.
        </li>
        <li>
          <strong>
            نسخهٔ <Ltr>kernel</Ltr>:
          </strong>{' '}
          اگر <Ltr>kernel</Ltr> قدیمی است یا کنترلش دست شما نیست، گزینه‌های
          مبتنی بر <Ltr>iptables</Ltr> یا <Ltr>Open vSwitch</Ltr> را جدی‌تر
          بررسی کنید.
        </li>
        <li>
          <strong>
            محیط <Ltr>airgap</Ltr>:
          </strong>{' '}
          هر جزء اضافه یعنی <Ltr>image</Ltr> اضافه برای <Ltr>mirror</Ltr> و
          نسخه‌گذاری. اگر تیم عملیات کوچک است، این هزینه را در تصمیم لحاظ کنید.
        </li>
        <li>
          <strong>شبکهٔ زیرین:</strong> اگر تیم شبکه می‌تواند <Ltr>CIDR</Ltr>{' '}
          پادها را با <Ltr>BGP</Ltr> تبلیغ کند، <Ltr>native routing</Ltr> گزینهٔ
          خوبی است. اگر نه، <Ltr>overlay</Ltr> ساده‌تر راه می‌افتد.
        </li>
      </ul>

      <h2>۸. نکات کلیدی</h2>
      <ul>
        <li>
          تفاوت اصلی <Ltr>CNI</Ltr>ها در <Ltr>datapath</Ltr> است:{' '}
          <Ltr>iptables</Ltr>، <Ltr>IPVS</Ltr>، تونل یا <Ltr>eBPF</Ltr>.
        </li>
        <li>
          <Ltr>Cilium</Ltr> می‌تواند <Ltr>kube-proxy</Ltr> را کامل جایگزین کند؛
          در نسخه‌های جدید <Ltr className="font-mono">kubeProxyReplacement</Ltr>{' '}
          فقط <Ltr className="font-mono">true</Ltr> یا{' '}
          <Ltr className="font-mono">false</Ltr> است.
        </li>
        <li>
          <Ltr>Cilium</Ltr> با identity، سیاست <Ltr>L7</Ltr> و{' '}
          <Ltr>Hubble</Ltr> متمایز می‌شود؛ هزینه‌اش <Ltr>kernel</Ltr> جدیدتر،
          بار عملیاتی بیشتر و مهاجرت سخت‌تر است.
        </li>
        <li>
          انتخاب درست به نیاز امنیتی، مشاهده‌پذیری، تیم عملیات،{' '}
          <Ltr>kernel</Ltr> و محدودیت‌های محیط بستگی دارد، نه به محبوبیت.
        </li>
      </ul>

      <h2>۹. خودسنجی</h2>
      <p>
        <strong>
          ۱. تفاوت اصلی مسیر <Ltr>kube-proxy</Ltr> و <Ltr>Cilium</Ltr> کجاست؟
        </strong>
      </p>
      <p>
        در <Ltr>kube-proxy</Ltr>، قواعد در <Ltr>kernel</Ltr> (<Ltr>netfilter</Ltr>{' '}
        یا <Ltr>IPVS</Ltr>) اعمال می‌شوند و بسته از زنجیره‌ها یا جدول عبور می‌کند؛
        در <Ltr>Cilium</Ltr>، برنامهٔ <Ltr>eBPF</Ltr> در نقطهٔ عبور بسته با{' '}
        <Ltr>lookup</Ltr> در <Ltr>map</Ltr> تصمیم می‌گیرد.
      </p>
      <p>
        <strong>
          ۲. چرا تغییر <Ltr>CNI</Ltr> روی کلاستر زنده سخت است؟
        </strong>
      </p>
      <p>
        چون شبکهٔ پادها در میانهٔ کار عوض می‌شود و به برنامهٔ مهاجرت، پنجرهٔ
        نگهداری یا بازسازی کلاستر نیاز دارد؛ یک <Ltr>rolling restart</Ltr> ساده
        کافی نیست.
      </p>
      <p>
        <strong>
          ۳. در چه شرایطی <Ltr>Calico</Ltr> یا <Ltr>Flannel</Ltr> انتخاب
          منطقی‌تری از <Ltr>Cilium</Ltr> است؟
        </strong>
      </p>
      <p>
        اگر تیم با <Ltr>iptables</Ltr> و <Ltr>BGP</Ltr> راحت است و سیاست{' '}
        <Ltr>L3/L4</Ltr> کافی است، <Ltr>Calico</Ltr> کم‌ریسک‌تر است. اگر فقط
        اتصال سادهٔ پادها لازم است و امنیت شبکه اولویت نیست، <Ltr>Flannel</Ltr>{' '}
        ساده‌ترین گزینه است.
      </p>
    </>
  )
}
