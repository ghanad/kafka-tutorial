import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'
import { NetworkPolicyExplainer } from '../../components/simulators/NetworkPolicyExplainer'

const l3l4Policy = `apiVersion: cilium.io/v2
kind: CiliumNetworkPolicy
metadata:
  name: shop-api-ingress
  namespace: shop
spec:
  endpointSelector:
    matchLabels:
      app: shop-api
  ingress:
    - fromEndpoints:
        - matchLabels:
            app: web
      toPorts:
        - ports:
            - port: "8080"
              protocol: TCP`

const denyAllPolicy = `apiVersion: cilium.io/v2
kind: CiliumNetworkPolicy
metadata:
  name: shop-api-deny-all
  namespace: shop
spec:
  endpointSelector:
    matchLabels:
      app: shop-api
  # یک قاعدهٔ خالی: هیچ اجازه‌ای نمی‌دهد، فقط default-deny می‌سازد
  ingress:
    - {}`

const l7Policy = `apiVersion: cilium.io/v2
kind: CiliumNetworkPolicy
metadata:
  name: shop-api-l7
  namespace: shop
spec:
  endpointSelector:
    matchLabels:
      app: shop-api
  ingress:
    - fromEndpoints:
        - matchLabels:
            app: web
      toPorts:
        - ports:
            - port: "8080"
              protocol: TCP
          rules:
            http:
              # path یک regex کاملاً anchored است؛ /api/.* یعنی /api و زیرمسیرهایش
              - method: GET
                path: "/api/.*"`

const egressPolicy = `apiVersion: cilium.io/v2
kind: CiliumNetworkPolicy
metadata:
  name: shop-api-egress
  namespace: shop
spec:
  endpointSelector:
    matchLabels:
      app: shop-api
  egress:
    # ۱) اجازهٔ پرس‌وجوی DNS؛ بدون این قاعده toFQDNs و resolve نام‌ها کار نمی‌کند
    - toEndpoints:
        - matchLabels:
            "k8s:io.kubernetes.pod.namespace": kube-system
            k8s-app: kube-dns
      toPorts:
        - ports:
            - port: "53"
              protocol: UDP
          rules:
            dns:
              - matchPattern: "*"
    # ۲) یک مقصد داخلی مشخص
    - toEndpoints:
        - matchLabels:
            app: payments
      toPorts:
        - ports:
            - port: "8443"
              protocol: TCP
    # ۳) دسترسی به اینترنت فقط برای یک دامنه
    - toFQDNs:
        - matchName: "api.example.com"
      toPorts:
        - ports:
            - port: "443"
              protocol: TCP
    # ۴) نمونهٔ toEntities برای رسیدن به API سرور کلاستر
    - toEntities:
        - kube-apiserver
      toPorts:
        - ports:
            - port: "6443"
              protocol: TCP`

const applyCommands = `# اعمال و بررسی سیاست
kubectl apply -f shop-api-ingress.yaml
kubectl get cnp -n shop
kubectl describe cnp shop-api-ingress -n shop

# از داخل Podِ agent روی همان نود
kubectl -n kube-system exec ds/cilium -- cilium-dbg policy get
kubectl -n kube-system exec ds/cilium -- cilium-dbg endpoint list
kubectl -n kube-system exec ds/cilium -- cilium-dbg bpf policy get <endpoint-id>

# جریان‌های dropشده را ببینید (verdict در Hubble مقدار DROPPED دارد، نه DENIED)
hubble observe --namespace shop --verdict DROPPED`

export function CiliumNetworkPolicyContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        در فصل شبکه دیدیم که Cilium هر Pod را به یک <Ltr>identity</Ltr> تبدیل
        می‌کند و سیاست را در datapath اعمال می‌کند. اما سیاست را چطور می‌نویسیم؟
        این درس تفاوت سیاست‌های لایهٔ شبکه و لایهٔ کاربرد را روشن می‌کند، نحو{' '}
        <Ltr>CiliumNetworkPolicy</Ltr> را نشان می‌دهد و با نمونه‌های عملی توضیح
        می‌دهد چطور ترافیک را محدود کنیم.
      </p>

      <h2>۱. Kubernetes NetworkPolicy کافی نیست؟</h2>
      <p>
        Kubernetes یک منبع <Ltr>NetworkPolicy</Ltr> استاندارد دارد که در لایهٔ ۳
        و ۴ کار می‌کند: انتخاب Podها بر اساس label و اجازهٔ ورود یا خروج بر اساس
        Pod، namespace یا CIDR. اگر فقط به همین نیاز دارید، همان منبع کافی است و
        Cilium آن را پشتیبانی می‌کند.
      </p>
      <p>
        اما وقتی بخواهید قاعده‌ای در لایهٔ ۷ بنویسید (مثلاً فقط{' '}
        <Ltr className="font-mono">GET /api/.*</Ltr>)، یا به انتخابگرهای
        پیشرفته‌تر مثل دامنهٔ DNS، entity یا Service نیاز داشته باشید،{' '}
        <Ltr>CiliumNetworkPolicy</Ltr> وارد می‌شود.
      </p>
      <table>
        <thead>
          <tr>
            <th>قابلیت</th>
            <th>NetworkPolicy استاندارد</th>
            <th>CiliumNetworkPolicy</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>لایهٔ ۳ و ۴</td>
            <td>بله</td>
            <td>بله</td>
          </tr>
          <tr>
            <td>قواعد لایهٔ ۷ (HTTP)</td>
            <td>خیر</td>
            <td>بله</td>
          </tr>
          <tr>
            <td>انتخاب بر اساس دامنهٔ DNS (<Ltr>toFQDNs</Ltr>)</td>
            <td>خیر</td>
            <td>بله</td>
          </tr>
          <tr>
            <td>انتخاب بر اساس entity (<Ltr>world</Ltr>، <Ltr>kube-apiserver</Ltr>)</td>
            <td>خیر</td>
            <td>بله</td>
          </tr>
          <tr>
            <td>انتخاب بر اساس Service (<Ltr>toServices</Ltr>)</td>
            <td>خیر</td>
            <td>بله</td>
          </tr>
          <tr>
            <td>قواعد deny صریح (<Ltr>ingressDeny</Ltr> / <Ltr>egressDeny</Ltr>)</td>
            <td>خیر</td>
            <td>بله</td>
          </tr>
        </tbody>
      </table>

      <h2>۲. مدل «همه‌چیز رد، مگر آنچه مجاز است» — فقط در همان جهت</h2>
      <p>
        وقتی یک سیاست یک Pod را انتخاب می‌کند، آن Pod در جهتی که سیاست قاعده دارد
        به حالت <Ltr>default-deny</Ltr> می‌رود. دقت به «جهت» مهم است: سیاستی که
        فقط قاعدهٔ <Ltr>ingress</Ltr> دارد، فقط ورود را پیش‌فرض رد می‌کند و خروج آن
        Pod همچنان آزاد است؛ سیاستی که فقط <Ltr>egress</Ltr> دارد، برعکس.
      </p>
      <p>
        پس برخلاف این تصور رایج که سیاست فقط چیزی را مجاز می‌کند، انتخاب‌شدن یک Pod
        در یک جهت، بقیهٔ ترافیک همان جهت را به‌طور پیش‌فرض رد می‌کند.
      </p>
      <Callout variant="info" title="انتخاب‌شدن، نه نوشتن قاعده">
        تا وقتی هیچ سیاستی یک Pod را در یک جهت انتخاب نکند، همهٔ ترافیک آن جهت مجاز
        است. به‌محض اینکه یک سیاست آن Pod را در یک جهت انتخاب کند، در همان جهت
        همه‌چیز رد می‌شود مگر قواعدی که صریحاً اجازه داده‌اند. جهت دیگر دست‌نخورده
        می‌ماند.
      </Callout>
      <p>
        برای ساختن یک <Ltr>default-deny</Ltr> خالص در جهت ورود، یک قاعدهٔ خالی کافی
        است:
      </p>
      <CodeBlock code={denyAllPolicy} language="yaml" filename="shop-api-deny-all.yaml" />
      <p>
        این سیاست فقط ورود را می‌بندد؛ خروج Pod آزاد می‌ماند. برای بستن خروج هم باید
        یک سیاست <Ltr>egress</Ltr> جداگانه با قاعدهٔ خالی بنویسید.
      </p>

      <h2>۳. مسیر سیاست تا datapath</h2>
      <p>
        در توضیح تعاملی زیر یک سیاست مشخص را دنبال می‌کنیم: فقط{' '}
        <Ltr>app=web</Ltr> اجازه دارد به <Ltr>app=shop-api</Ltr> روی پورت{' '}
        <Ltr className="font-mono">8080</Ltr> وصل شود. ببینید سیاست چطور به map
        تبدیل می‌شود و یک منبع غیرمجاز کجا رد می‌شود.
      </p>

      <NetworkPolicyExplainer />

      <h2>۴. سیاست L3/L4 در عمل</h2>
      <p>
        این سیاست فقط اجازهٔ ورود از <Ltr>app=web</Ltr> روی پورت{' '}
        <Ltr className="font-mono">8080</Ltr> را می‌دهد. توجه کنید که{' '}
        <Ltr>endpointSelector</Ltr> تعیین می‌کند سیاست روی کدام Podها اعمال شود.
      </p>
      <CodeBlock code={l3l4Policy} language="yaml" filename="shop-api-ingress.yaml" />
      <Callout variant="warning" title="namespace در fromEndpoints">
        <Ltr className="font-mono">matchLabels: app: web</Ltr> به‌طور ضمنی فقط
        Podهای همان namespace سیاست را می‌گیرد. برای اجازه از Podهای namespace
        دیگر، label{' '}
        <Ltr className="font-mono">"k8s:io.kubernetes.pod.namespace": other-ns</Ltr>{' '}
        را هم در <Ltr>matchLabels</Ltr> بگذارید.
      </Callout>

      <h2>۵. سیاست L7: درک HTTP</h2>
      <p>
        همین سیاست را می‌توان دقیق‌تر کرد: فقط متد <Ltr>GET</Ltr> روی مسیرهای زیر{' '}
        <Ltr className="font-mono">/api</Ltr> مجاز باشد. اینجا eBPF بسته را به{' '}
        <Ltr>Envoy</Ltr> می‌فرستد تا درخواست HTTP را بخواند. بقیهٔ متدها یا
        مسیرها رد می‌شوند، حتی اگر از منبع مجاز آمده باشند.
      </p>
      <CodeBlock code={l7Policy} language="yaml" filename="shop-api-l7.yaml" />
      <Callout variant="danger" title="path و method هر دو regex هستند">
        مقدار <Ltr>path</Ltr> یک regex کاملاً anchored است، نه پیشوند. پس{' '}
        <Ltr className="font-mono">path: /api</Ltr> فقط خودِ <Ltr>/api</Ltr> را
        می‌گیرد و <Ltr>/api/products</Ltr> رد می‌شود. برای پوشش زیرمسیرها از{' '}
        <Ltr className="font-mono">path: "/api/.*"</Ltr> استفاده کنید (و اگر خودِ{' '}
        <Ltr>/api</Ltr> هم باید مجاز باشد،{' '}
        <Ltr className="font-mono">"/api(/.*)?"</Ltr>). <Ltr>method</Ltr> هم regex
        است؛ مثلاً <Ltr className="font-mono">"GET|HEAD"</Ltr>. این پرتکرارترین
        خطای خوانندگان در L7 است.
      </Callout>
      <Callout variant="warning" title="L7 و TLS">
        سیاست HTTP فقط وقتی قابل اعمال است که Cilium بتواند متن HTTP را ببیند. روی
        ترافیک رمزنگاری‌شده (<Ltr>HTTPS</Ltr> یا <Ltr>mTLS</Ltr>) بدون TLS
        inspection/termination، قاعدهٔ L7 کار نمی‌کند. اگر سرویس شما HTTPS است، اول
        باید TLS را در Ingress/Gateway خاتمه دهید.
      </Callout>
      <Callout variant="warning" title="هزینهٔ L7">
        سیاست L7 مسیر بسته را از Envoy عبور می‌دهد و منابع بیشتری مصرف می‌کند.
        اگر فقط به محدودسازی آدرس و پورت نیاز دارید، در لایهٔ L3/L4 بمانید.
      </Callout>
      <p>
        تفاوت مهم در عیب‌یابی: رد در L3/L4 به‌صورت drop بی‌صدا است و معمولاً timeout
        می‌بینید، ولی رد در L7 توسط Envoy معمولاً پاسخ <Ltr>HTTP 403</Ltr>
        برمی‌گرداند.
      </p>

      <h2>۶. سیاست خروج</h2>
      <p>
        سیاست فقط برای ورود نیست. با <Ltr>egress</Ltr> مشخص می‌کنید یک Pod اجازهٔ
        اتصال به چه مقاصدی را دارد؛ این برای محدود کردن دسترسی Pod به اینترنت یا
        سرویس‌های حساس بسیار مهم است. یک نکتهٔ کلیدی: به‌محض اینکه یک سیاست{' '}
        <Ltr>egress</Ltr> روی Pod اعمال شود، همان Pod در جهت خروج به{' '}
        <Ltr>default-deny</Ltr> می‌رود و اگر DNS را مجاز نکنید، حتی نمی‌تواند نام
        سرویس‌ها را resolve کند.
      </p>
      <CodeBlock code={egressPolicy} language="yaml" filename="shop-api-egress.yaml" />
      <p>
        قاعدهٔ اول DNS را مجاز می‌کند. قاعدهٔ دوم یک مقصد داخلی (سرویس{' '}
        <Ltr>payments</Ltr>) است، قاعدهٔ سوم دسترسی به اینترنت را به یک دامنه محدود
        می‌کند و قاعدهٔ چهارم نمونهٔ استفاده از <Ltr>toEntities</Ltr> برای رسیدن به
        API سرور است.
      </p>
      <Callout variant="info" title="toFQDNs چگونه کار می‌کند">
        Cilium خودش نام را resolve نمی‌کند. پاسخ‌های DNS خودِ Pod را از طریق DNS
        proxy می‌بیند و IPهای متناظر را با توجه به TTL یاد می‌گیرد. به همین دلیل
        باید ترافیک DNS به kube-dns را با{' '}
        <Ltr className="font-mono">rules: dns: - matchPattern: "*"</Ltr> مجاز
        کنید؛ بدون آن <Ltr>toFQDNs</Ltr> کار نمی‌کند.
      </Callout>

      <h2>۷. اعمال و بررسی</h2>
      <CodeBlock code={applyCommands} language="bash" filename="apply-policy.sh" />
      <p>
        در خروجی <Ltr>cilium-dbg endpoint list</Ltr> به ستون‌های{' '}
        <Ltr>INGRESS ENFORCEMENT</Ltr> و <Ltr>EGRESS ENFORCEMENT</Ltr> نگاه کنید؛
        همان‌ها نشان می‌دهند سیاستی روی Pod اعمال شده یا نه. خروجی{' '}
        <Ltr>kubectl describe cnp</Ltr> هم برای دیدن اعتبارسنجی و وضعیت سیاست
        مفید است.
      </p>
      <Callout variant="tip" title="حلقهٔ عیب‌یابی سه‌مرحله‌ای">
        ۱) با <Ltr>hubble observe --verdict DROPPED</Ltr> ببینید چه چیزی رد شده.
        ۲) دلیل drop را از Hubble بخوانید. ۳) با{' '}
        <Ltr>cilium-dbg endpoint get &lt;id&gt;</Ltr> و{' '}
        <Ltr>cilium-dbg bpf policy get &lt;id&gt;</Ltr> ببینید کدام سیاست روی آن
        endpoint نشسته است.
      </Callout>

      <DeepDive title="جزئیات: DNS، Kafka، ترکیب سیاست‌ها و اولویت">
        <DeepDiveSection title="toFQDNs و DNS proxy">
          <p>
            Cilium خودش نام را resolve نمی‌کند. DNS proxy پاسخ‌های DNS خودِ Pod را
            می‌بیند، IPهای مجاز را با توجه به TTL یاد می‌گیرد و در map می‌نویسد. به
            همین دلیل قاعدهٔ DNS الزامی است و اگر TTL کوتاه باشد، Cilium باید دوباره
            پاسخ‌ها را ببیند. برای دسترسی کنترل‌شده به سرویس‌های خارجی، این روش از
            نوشتن IP دستی امن‌تر است.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="سیاست لایهٔ ۷ برای Kafka (منسوخ)">
          <p>
            در نسخه‌های قدیمی Cilium می‌توانست پروتکل Kafka را در لایهٔ ۷ درک کند،
            اما این قابلیت داخل خود agent پیاده شده بود (نه فیلتر Envoy) و در
            نسخه‌های اخیر منسوخ و حذف شده است. اگر نسخهٔ شما جدید است، برای
            محدودسازی Kafka به L3/L4 یا ابزارهای دیگر تکیه کنید و نسخهٔ مستندات خود
            را بررسی کنید.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="ترکیب L3/L4 و L7 و اولویت deny">
          <p>
            سیاست‌های allow جمع می‌شوند: اگر هر سیاستی در همان جهت و برای همان
            ترافیک اجازه بدهد، ترافیک مجاز است. اما دو استثنا مهم دارد.
          </p>
          <p>
            اول، قواعد deny (<Ltr>ingressDeny</Ltr> / <Ltr>egressDeny</Ltr>) بر allow
            غلبه دارند؛ حتی اگر یک allow هم‌زمان وجود داشته باشد، deny برنده است.
          </p>
          <p>
            دوم، وقتی یک سیاست L4 بازتر و یک سیاست L7 هم‌زمان یک Pod را انتخاب کنند،
            قاعدهٔ L4 بازتر می‌تواند محدودیت L7 را دور بزند. مثال خود درس: اگر{' '}
            <Ltr>shop-api-ingress</Ltr> (فقط پورت ۸۰۸۰ از <Ltr>web</Ltr>) و{' '}
            <Ltr>shop-api-l7</Ltr> (همان پورت با{' '}
            <Ltr className="font-mono">GET /api/.*</Ltr>) را با هم apply کنید، چون
            L4 اجازهٔ همهٔ متدها روی ۸۰۸۰ را می‌دهد، محدودیت L7 عملاً خنثی می‌شود.
            برای اینکه L7 واقعاً اعمال شود، سیاست L4 و L7 را در یک شیء ادغام کنید.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="سیاست سراسری و host policy">
          <p>
            <Ltr>CiliumClusterwideNetworkPolicy</Ltr> نسخهٔ cluster-scoped است (بدون
            namespace) و برای اعمال یکسان روی کل کلاستر به‌کار می‌رود. با{' '}
            <Ltr>nodeSelector</Ltr> در همین منبع می‌توانید host policy بنویسید تا
            ترافیک خودِ نود (نه فقط Podها) کنترل شود.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباه‌های رایج</h2>
      <Callout variant="danger" title="اثر پیش‌فرض رد فقط در همان جهت">
        وقتی یک سیاست Pod را در یک جهت انتخاب می‌کند، فقط همان جهت پیش‌فرض رد می‌شود.
        سیاستی که فقط <Ltr>ingress</Ltr> دارد، خروج را باز می‌گذارد و برعکس. اگر
        می‌خواهید خروج هم بسته شود، باید یک سیاست <Ltr>egress</Ltr> جداگانه بنویسید.
      </Callout>
      <Callout variant="warning" title="انتخاب‌گر اشتباه">
        اگر <Ltr>endpointSelector</Ltr> با labelهای Pod هم‌خوان نباشد، سیاست روی
        هیچ Podی اعمال نمی‌شود و همه‌چیز باز می‌ماند — البته فقط اگر سیاست دیگری هم
        آن Pod را انتخاب نکند. یکی از علل رایج، ناهمخوانی namespace است؛{' '}
        <Ltr>matchLabels</Ltr> بدون label مربوط به namespace فقط همان namespace را
        می‌گیرد. همیشه با <Ltr>cilium-dbg endpoint list</Ltr> تأیید کنید.
      </Callout>
      <Callout variant="danger" title="استفاده از IP به‌جای label">
        برای Podهای داخل کلاستر، IP عوض می‌شود و سیاستی که به IP تکیه کند بعد از
        ری‌استارت می‌شکند؛ از label و identity استفاده کنید. البته{' '}
        <Ltr>toCIDR</Ltr> برای مقاصد خارجی (مثلاً یک سرویس بیرونی با IP ثابت)
        کاملاً مشروع است.
      </Callout>
      <Callout variant="warning" title="تغییر label، تغییر identity">
        سیاست به label انتخاب می‌کند، نه به شمارهٔ identity. اگر label یک Pod را
        طوری عوض کنید که selector دیگر نخواند، Pod از آن سیاست خارج می‌شود (فقط
        تغییر labelهای مرتبط با امنیت، identity را عوض می‌کند). بعد از هر تغییر
        label، با <Ltr>cilium-dbg endpoint list</Ltr> و{' '}
        <Ltr>cilium-dbg identity list</Ltr> تأیید کنید سیاست هنوز درست اعمال
        می‌شود.
      </Callout>
      <Callout variant="danger" title="فراموش کردن قاعدهٔ DNS در egress">
        کلاسیک‌ترین اشتباه خروج: بعد از نوشتن سیاست <Ltr>egress</Ltr>، Pod دیگر
        نمی‌تواند DNS بزند و همه‌چیز ظاهراً خراب می‌شود. ترافیک DNS به kube-dns را
        با <Ltr className="font-mono">rules: dns: - matchPattern: "*"</Ltr> مجاز
        کنید، وگرنه هم resolve نام‌ها و هم <Ltr>toFQDNs</Ltr> شکست می‌خورد.
      </Callout>
      <Callout variant="warning" title="path را پیشوند فرض نکن">
        <Ltr className="font-mono">path: /api</Ltr> فقط خودِ <Ltr>/api</Ltr> را
        می‌گیرد. برای زیرمسیرها از regex استفاده کنید:{' '}
        <Ltr className="font-mono">"/api/.*"</Ltr>.
      </Callout>

      <h2>جمع‌بندی</h2>
      <ul className="rounded-xl bg-slate-100 p-4 font-bold text-slate-800 dark:bg-slate-800/80 dark:text-slate-200">
        <li>NetworkPolicy استاندارد برای L3/L4 کافی است؛ CiliumNetworkPolicy برای L7 و بیشتر.</li>
        <li>انتخاب یک Pod در یک جهت، فقط همان جهت را پیش‌فرض رد می‌کند.</li>
        <li>سیاست به identity و map تبدیل می‌شود و در هسته اجرا می‌شود؛ deny بر allow غلبه دارد.</li>
        <li>سیاست L7 از Envoy استفاده می‌کند، path و method regex هستند و روی TLS بدون termination کار نمی‌کند.</li>
        <li>سیاست خروج را جدی بگیرید؛ قاعدهٔ DNS و toFQDNs را فراموش نکنید.</li>
        <li>عیب‌یابی: Hubble ← دلیل drop ← endpoint get / bpf policy get.</li>
      </ul>
      <p>
        حالا می‌دانیم چطور ترافیک را محدود کنیم. اما سیاست فقط می‌گوید چه کسی با
        چه کسی صحبت کند؛ اگر کسی ترافیک را روی شبکه شنود کند چه؟ در درس بعد
        رمزنگاری ترافیک با WireGuard و IPsec را بررسی می‌کنیم.
      </p>
    </>
  )
}
