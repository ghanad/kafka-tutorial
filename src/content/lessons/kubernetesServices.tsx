import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const clusterIpYaml = `apiVersion: v1
kind: Service
metadata:
  name: shop-db
  namespace: shop
spec:
  type: ClusterIP        # پیش‌فرض است و می‌شود ننوشت
  selector:
    app: shop-db
  ports:
    - name: postgres
      port: 5432          # پورتی که مشتری‌ها صدا می‌زنند
      targetPort: 5432    # پورتی که کانتینر گوش می‌دهد
      protocol: TCP`

const serviceList = `$ kubectl get svc -n shop
NAME       TYPE        CLUSTER-IP      EXTERNAL-IP   PORT(S)     AGE
shop-db    ClusterIP   10.96.148.23    <none>        5432/TCP    3d
shop-web   ClusterIP   10.96.201.7     <none>        80/TCP      3d`

const nodePortYaml = `apiVersion: v1
kind: Service
metadata:
  name: shop-web-nodeport
  namespace: shop
spec:
  type: NodePort
  selector:
    app: shop-web
  ports:
    - port: 80
      targetPort: 8080
      nodePort: 30080     # اختیاری؛ اگر ننویسید خودش انتخاب می‌کند`

const loadBalancerYaml = `apiVersion: v1
kind: Service
metadata:
  name: shop-web-lb
  namespace: shop
spec:
  type: LoadBalancer
  selector:
    app: shop-web
  ports:
    - port: 80
      targetPort: 8080`

const externalNameYaml = `apiVersion: v1
kind: Service
metadata:
  name: legacy-db
  namespace: shop
spec:
  type: ExternalName
  externalName: db.internal.example.com`

const headlessStatefulSetYaml = `apiVersion: v1
kind: Service
metadata:
  name: shop-db-headless
  namespace: shop
spec:
  clusterIP: None
  selector:
    app: shop-db
  ports:
    - name: postgres
      port: 5432
      targetPort: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: shop-db
  namespace: shop
spec:
  serviceName: shop-db-headless   # همین‌جا به سرویس headless وصل می‌شود
  replicas: 3
  selector:
    matchLabels:
      app: shop-db
  template:
    metadata:
      labels:
        app: shop-db
    spec:
      containers:
        - name: postgres
          image: registry.local/postgres:16
          ports:
            - name: postgres
              containerPort: 5432`

const headlessDig = `# نام سرویس: آدرس همهٔ پادهای سالم
$ dig +short shop-db-headless.shop.svc.cluster.local
10.244.1.7
10.244.2.3
10.244.2.9

# نام یک پاد مشخص: فقط آدرس همان پاد
$ dig +short shop-db-1.shop-db-headless.shop.svc.cluster.local
10.244.2.3`

const debugCommands = `# فهرست سرویس‌ها و آدرس‌هایشان
kubectl get svc -n shop

# جزئیات، از جمله selector و پورت‌ها
kubectl describe svc shop-db -n shop

# چه پادهایی واقعاً پشت سرویس هستند؟
kubectl get endpointslices -n shop \\
  -l kubernetes.io/service-name=shop-db`

export function KubernetesServicesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        در درس‌های پیشین دیدیم هر <Ltr>Pod</Ltr> آدرس مستقل خودش را دارد و{' '}
        <Ltr>CNI</Ltr> این آدرس را به آن می‌دهد. اما پادها عمر کوتاه دارند: یک
        استقرار تازه، یک <Ltr>crash</Ltr>، یا جابه‌جایی به نود دیگر کافی است تا
        پاد با <Ltr>IP</Ltr> دیگری برگردد. اگر پاد وب بخواهد به دیتابیس وصل شود،
        نمی‌تواند روی <Ltr>IP</Ltr> پادها حساب کند. <Ltr>Service</Ltr> پاسخ
        همین مشکل است: یک نام و یک آدرس ثابت که همیشه به مجموعه‌ای از پادهای
        سالم اشاره می‌کند. در این درس می‌بینیم یک <Ltr>Service</Ltr> از چه
        بخش‌هایی ساخته می‌شود و پنج شکل رایج آن کدام‌اند و هر کدام کجا به کار
        می‌آیند. سازوکار دقیق هدایت بسته را در درس‌های بعدی باز می‌کنیم.
      </p>

      <h2>Service از چه چیزی ساخته می‌شود؟</h2>
      <p>
        ساده‌ترین <Ltr>Service</Ltr> سه چیز دارد: یک <strong>selector</strong>{' '}
        که می‌گوید کدام پادها عضو این سرویس‌اند، یک <strong>port</strong> که
        مشتری‌ها با آن تماس می‌گیرند، و یک <strong>targetPort</strong> که پورت
        واقعی کانتینر است.
      </p>
      <CodeBlock
        code={clusterIpYaml}
        language="yaml"
        filename="shop-db-service.yaml"
      />
      <p>
        نکتهٔ کلیدی این است که <Ltr>Service</Ltr> پادها را با{' '}
        <strong>برچسب</strong> پیدا می‌کند، نه با نام. هر پادی که برچسب{' '}
        <Ltr>app=shop-db</Ltr> داشته باشد و <Ltr>Ready</Ltr> باشد، خودکار عضو
        سرویس می‌شود؛ پاد تازه هم بدون هیچ تغییری در <Ltr>Service</Ltr> اضافه
        می‌شود. همین ویژگی است که پادهای ناپایدار را پشت یک آدرس ثابت جمع
        می‌کند.
      </p>
      <table>
        <thead>
          <tr>
            <th>فیلد</th>
            <th>معنا</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>selector</Ltr></td>
            <td>برچسب پادهایی که عضو سرویس‌اند</td>
          </tr>
          <tr>
            <td><Ltr>port</Ltr></td>
            <td>پورتی که سرویس روی آن گوش می‌دهد؛ مشتری این را صدا می‌زند</td>
          </tr>
          <tr>
            <td><Ltr>targetPort</Ltr></td>
            <td>پورتی که برنامه داخل کانتینر روی آن گوش می‌دهد</td>
          </tr>
          <tr>
            <td><Ltr>protocol</Ltr></td>
            <td>معمولاً <Ltr>TCP</Ltr>؛ <Ltr>UDP</Ltr> و <Ltr>SCTP</Ltr> هم پشتیبانی می‌شوند</td>
          </tr>
        </tbody>
      </table>
      <p>
        <Ltr>port</Ltr> و <Ltr>targetPort</Ltr> می‌توانند یکی باشند، ولی لازم
        نیست. اگر برنامه‌تان روی <Ltr>8080</Ltr> گوش می‌دهد، می‌توانید سرویس را
        روی <Ltr>80</Ltr> بدهید تا مشتری‌ها پورت پیش‌فرض را صدا بزنند. حتی
        می‌توانید به‌جای عدد، نام پورت تعریف‌شده در کانتینر را بدهید؛ برای
        سرویس‌هایی که پورتشان بین نسخه‌ها عوض می‌شود مفید است.
      </p>

      <h2>ClusterIP: آدرس ثابت داخل کلاستر</h2>
      <p>
        حالت پیش‌فرض <Ltr>Service</Ltr> همین است: یک <Ltr>IP</Ltr> مجازی که فقط
        از داخل کلاستر قابل دسترسی است. پایگاه‌داده، کش، سرویس داخلی و هر چیزی
        که نباید از بیرون دیده شود، معمولاً <Ltr>ClusterIP</Ltr> است.
      </p>
      <CodeBlock code={serviceList} language="bash" filename="bash" />
      <p>
        آن <Ltr>10.96.148.23</Ltr> روی هیچ کارت شبکه‌ای نشسته است. فقط قواعد
        شبکه روی نودها می‌دانند بسته‌های این آدرس را به کدام پادها بفرستند. به
        همین دلیل <Ltr>ping</Ltr> کردن <Ltr>ClusterIP</Ltr> معیار خوبی نیست؛
        خیلی از پیاده‌سازی‌ها به <Ltr>ICMP</Ltr> پاسخ نمی‌دهند. برای آزمایش، یک
        اتصال <Ltr>TCP</Ltr> واقعی به همان پورت بزنید.
      </p>

      <h2>NodePort: یک درِ ثابت روی هر نود</h2>
      <p>
        اگر ترافیک باید از بیرون کلاستر بیاید و هنوز <Ltr>LoadBalancer</Ltr>{' '}
        ندارید، <Ltr>NodePort</Ltr> ساده‌ترین راه است. کوبرنتیز یک پورت در بازهٔ
        پیش‌فرض <Ltr>30000</Ltr> تا <Ltr>32767</Ltr> روی <strong>هر نود</strong>{' '}
        باز می‌کند و ترافیک آن را به سرویس می‌رساند. یعنی با{' '}
        <Ltr>http://&lt;IP هر نود&gt;:30080</Ltr> به برنامه می‌رسید، فرقی نمی‌کند
        پاد روی کدام نود باشد.
      </p>
      <CodeBlock
        code={nodePortYaml}
        language="yaml"
        filename="shop-web-nodeport.yaml"
      />
      <p>
        <Ltr>NodePort</Ltr> در واقع روی یک <Ltr>ClusterIP</Ltr> سوار می‌شود؛
        پس هم آدرس داخلی دارد و هم پورت خارجی. مناسب محیط آزمایشی، کلاسترهای
        بدون ابر و دسترسی موقت است. اما برای تولید معمولاً کافی نیست: پورت‌های
        بالا و غیراستاندارد، وابستگی به <Ltr>IP</Ltr> نودها، نداشتن{' '}
        <Ltr>TLS</Ltr> و مسیریابی <Ltr>HTTP</Ltr>، و نیاز به باز کردن همان پورت
        در فایروال. در عمل جلوی <Ltr>NodePort</Ltr> یک <Ltr>Ingress</Ltr> یا
        متعادل‌کنندهٔ بار می‌گذارند.
      </p>

      <h2>LoadBalancer: آدرس خارجی از ابر</h2>
      <p>
        <Ltr>LoadBalancer</Ltr> همان <Ltr>NodePort</Ltr> است به‌اضافهٔ یک
        متعادل‌کنندهٔ بار بیرونی. در ابر، کنترلر ابری یک آدرس خارجی می‌گیرد و
        ترافیک را به نودها می‌رساند. تا وقتی آن آدرس آماده نشود،{' '}
        <Ltr>EXTERNAL-IP</Ltr> روی <Ltr>pending</Ltr> می‌ماند.
      </p>
      <CodeBlock
        code={loadBalancerYaml}
        language="yaml"
        filename="shop-web-lb.yaml"
      />
      <p>
        هر <Ltr>LoadBalancer</Ltr> معمولاً یک منبع ابری و هزینهٔ جداگانه دارد؛
        برای ده سرویس، ده متعادل‌کنندهٔ بار می‌گیرید. به همین دلیل در عمل اغلب
        یک <Ltr>Ingress</Ltr> یا <Ltr>Gateway</Ltr> می‌گذارند و مسیریابی چند
        سرویس را با آن انجام می‌دهند. اگر کلاسترتان روی سرور خودتان است و ابری
        در کار نیست، این نوع بدون کنترلر ابری آماده نمی‌شود؛ راه‌حل رایج{' '}
        <Ltr>MetalLB</Ltr> یا استفاده از <Ltr>NodePort</Ltr> و{' '}
        <Ltr>Ingress</Ltr> است.
      </p>

      <h2>ExternalName: فقط یک نام دیگر</h2>
      <p>
        <Ltr>ExternalName</Ltr> هیچ پاد و هیچ ترافیکی را هدایت نمی‌کند. فقط یک
        نام <Ltr>DNS</Ltr> می‌سازد که به یک نام دیگر اشاره می‌کند؛ مثل{' '}
        <Ltr>CNAME</Ltr>. وقتی برنامه‌ای داخل کلاستر می‌خواهد به دیتابیس بیرونی
        وصل شود، این نوع اجازه می‌دهد در کد همان نام سرویس را بنویسید و بعداً
        مقصد را در <Ltr>YAML</Ltr> عوض کنید.
      </p>
      <CodeBlock
        code={externalNameYaml}
        language="yaml"
        filename="legacy-db.yaml"
      />
      <Callout variant="warning" title="ExternalName پروکسی نیست">
        این سرویس هیچ اتصالی را عبور نمی‌دهد، پس نه بررسی سلامت دارد، نه پخش
        بار، نه امکان تغییر پورت. فقط نام حل می‌شود و بقیهٔ کار با کلاینت است.
        اگر کلاینت <Ltr>CNAME</Ltr> را دنبال نکند یا نام میزبان برای{' '}
        <Ltr>TLS</Ltr> مهم باشد، ممکن است به مشکل بخورید. برای سرویس‌های بیرونی
        که به بررسی سلامت و پخش بار نیاز دارند، معمولاً یک{' '}
        <Ltr>Service</Ltr> بدون selector و <Ltr>EndpointSlice</Ltr> دستی
        مناسب‌تر است.
      </Callout>

      <h2>Headless: بدون آدرس مجازی</h2>
      <p>
        تا اینجا همهٔ سرویس‌ها یک آدرس مجازی داشتند که ترافیک را بین پادها پخش
        می‌کرد. اما بعضی برنامه‌ها دقیقاً همین پخش بار خودکار را نمی‌خواهند؛
        می‌خواهند بدانند چند پاد وجود دارد و هر کدام کیست. نمونهٔ روشن، یک
        خوشهٔ پایگاه‌داده است: یک پاد اصلی (primary) و دو پاد تکرارشونده
        (replica). اگر همهٔ درخواست‌ها را به‌صورت تصادفی بین این سه پخش کنید،
        نوشتن ممکن است به replica برسد و شکست بخورد.
      </p>
      <p>
        راه‌حل، سرویسی با <Ltr>clusterIP: None</Ltr> است. به این حالت{' '}
        <Ltr>Headless</Ltr> می‌گویند: هیچ <Ltr>IP</Ltr> مجازی ساخته نمی‌شود و
        هیچ ترافیکی هم پروکسی نمی‌شود. تنها کاری که می‌کند این است که{' '}
        <Ltr>DNS</Ltr> را وادار می‌کند آدرس تک‌تک پادهای عضو را برگرداند.
      </p>
      <CodeBlock
        code={headlessStatefulSetYaml}
        language="yaml"
        filename="shop-db-headless.yaml"
      />
      <p>
        سرویس به‌تنهایی کافی نیست؛ برای اینکه هر پاد نام پایدار خودش را داشته
        باشد، معمولاً آن را به یک <Ltr>StatefulSet</Ltr> وصل می‌کنید. فیلد{' '}
        <Ltr>serviceName</Ltr> همان پیوند است. نتیجه این است که پادها نام‌هایی
        مثل <Ltr>shop-db-0</Ltr>، <Ltr>shop-db-1</Ltr> و <Ltr>shop-db-2</Ltr>{' '}
        می‌گیرند و این نام‌ها با بازسازی پاد عوض نمی‌شوند.
      </p>
      <CodeBlock code={headlessDig} language="bash" filename="bash" />
      <p>
        تفاوت را ببینید: پرسیدن نام سرویس، فهرست همهٔ <Ltr>IP</Ltr>ها را
        برمی‌گرداند، اما پرسیدن نام یک پاد فقط آدرس همان پاد را. این نام کامل
        به این شکل ساخته می‌شود:{' '}
        <Ltr>&lt;pod&gt;.&lt;service&gt;.&lt;namespace&gt;.svc.cluster.local</Ltr>
        . همین قابلیت است که به هر پاد هویت شبکه‌ای پایدار می‌دهد.
      </p>

      <h3>یک مثال واقعی: خوشهٔ سه‌نودی پایگاه‌داده</h3>
      <p>
        فرض کنید سه پاد پایگاه‌داده داریم و <Ltr>shop-db-0</Ltr> نقش primary
        دارد. پادهای replica در فایل تنظیمات خودشان می‌نویسند «به{' '}
        <Ltr>shop-db-0.shop-db-headless.shop.svc.cluster.local:5432</Ltr> وصل
        شو» و نیازی به دانستن <Ltr>IP</Ltr> ندارند. اگر <Ltr>shop-db-0</Ltr>{' '}
        روی نود دیگری بازسازی شود و <Ltr>IP</Ltr> تازه بگیرد، نامش همان می‌ماند
        و <Ltr>DNS</Ltr> آدرس تازه را برمی‌گرداند.
      </p>
      <p>
        کلاینتی که می‌خواهد بخواند، می‌تواند فهرست کامل را بگیرد و خودش یکی را
        انتخاب کند؛ مثلاً یک replica را برای خواندن. در زمان جابه‌جایی نقش
        primary هم برنامه می‌تواند با پرسیدن دوبارهٔ <Ltr>DNS</Ltr> وضعیت تازه
        را ببیند، به شرطی که خودش منطق تشخیص و تلاش دوباره داشته باشد.
      </p>
      <Callout variant="info" title="چرا این برای StatefulSet لازم است؟">
        پادهای <Ltr>StatefulSet</Ltr> برخلاف <Ltr>Deployment</Ltr>ها هویت
        دارند: نام ثابت، حجم ذخیره‌سازی ثابت و ترتیب راه‌اندازی. اعضای یک خوشه
        باید بتوانند یکدیگر را با نام صدا بزنند تا رأی‌گیری، همگام‌سازی و
        انتخاب رهبر ممکن شود. یک <Ltr>ClusterIP</Ltr> معمولی این هویت را از
        بین می‌برد، چون همه پشت یک آدرس پنهان می‌شوند.
      </Callout>

      <h3>کاربردهای رایج Headless</h3>
      <ul>
        <li>
          <strong>پایگاه‌داده‌ها و سامانه‌های خوشه‌ای:</strong> مثل{' '}
          <Ltr>PostgreSQL</Ltr>، <Ltr>MySQL</Ltr>،{' '}
          <Ltr>Elasticsearch</Ltr>، <Ltr>Kafka</Ltr> و <Ltr>ZooKeeper</Ltr> که
          هر عضو باید آدرس بقیه را بداند.
        </li>
        <li>
          <strong>کلاینت‌هایی با پخش بار سمت خودشان:</strong> در{' '}
          <Ltr>gRPC</Ltr>، یک اتصال طولانی به یک پاد می‌چسبد و پخش بار سطح
          اتصال فایدهٔ کمی دارد. کلاینت می‌تواند فهرست پادها را از{' '}
          <Ltr>DNS</Ltr> بگیرد و هر درخواست را به پاد دیگری بفرستد.
        </li>
        <li>
          <strong>سرویس‌هایی که باید تک‌تک اعضا را آدرس‌دهی کنند:</strong> مثل
          ارسال دستور به یک پاد مشخص برای نگه‌داری یا عیب‌یابی.
        </li>
      </ul>
      <p>
        در همهٔ این موارد، برنامه باید خودش پخش بار، تشخیص خرابی و تلاش دوباره
        را انجام دهد. <Ltr>Headless</Ltr> فقط فهرست را می‌دهد؛ بقیهٔ کار با
        شماست.
      </p>

      <h3>نکته‌هایی که در عمل به آن‌ها می‌خورید</h3>
      <ul>
        <li>
          فقط پادهای <Ltr>Ready</Ltr> در <Ltr>DNS</Ltr> ظاهر می‌شوند. اگر
          اعضای خوشه برای راه‌اندازی اولیه باید یکدیگر را ببینند،{' '}
          <Ltr>publishNotReadyAddresses: true</Ltr> را روی سرویس بگذارید تا
          پادهای آماده‌نشده هم آدرس داشته باشند.
        </li>
        <li>
          رکوردهای <Ltr>DNS</Ltr> کش می‌شوند. کلاینتی که فهرست را یک بار
          گرفته، تا پایان <Ltr>TTL</Ltr> فهرست قدیمی را می‌بیند؛ پس تغییر
          پادها فوراً دیده نمی‌شود.
        </li>
        <li>
          اگر پورت را در سرویس نام بدهید (مثل <Ltr>name: postgres</Ltr>)،
          رکورد <Ltr>SRV</Ltr> هم ساخته می‌شود که نام میزبان و پورت را با هم
          برمی‌گرداند. بعضی کلاینت‌ها و کتابخانه‌ها همین رکورد را می‌خوانند.
        </li>
        <li>
          <Ltr>Headless</Ltr> بدون selector هم ممکن است: در این حالت خودتان
          <Ltr>EndpointSlice</Ltr> را می‌سازید و آدرس‌ها را دستی تعیین می‌کنید.
          برای سرویس‌های بیرونی یا موارد خاص به کار می‌آید.
        </li>
      </ul>
      <Callout variant="warning" title="Headless جایگزین متعادل‌کنندهٔ بار نیست">
        هیچ لایه‌ای بین کلاینت و پادها نیست. اگر برنامه فقط اولین{' '}
        <Ltr>IP</Ltr> را انتخاب کند، همهٔ بار روی یک پاد می‌افتد و با مرگ آن
        پاد، اتصال قطع می‌شود. برای وب‌سرویس معمولی <Ltr>ClusterIP</Ltr>{' '}
        انتخاب درست است؛ <Ltr>Headless</Ltr> را فقط وقتی انتخاب کنید که
        واقعاً به هویت تک‌تک پادها نیاز دارید.
      </Callout>

      <h2>کدام نوع را انتخاب کنم؟</h2>
      <table>
        <thead>
          <tr>
            <th>نوع</th>
            <th>از کجا در دسترس است</th>
            <th>کاربرد معمول</th>
            <th>نکته</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>ClusterIP</Ltr></td>
            <td>فقط داخل کلاستر</td>
            <td>سرویس‌های داخلی</td>
            <td>پیش‌فرض و امن‌ترین انتخاب</td>
          </tr>
          <tr>
            <td><Ltr>NodePort</Ltr></td>
            <td>هر نود، روی یک پورت بالا</td>
            <td>آزمایش، کلاستر بدون ابر</td>
            <td>وابسته به <Ltr>IP</Ltr> نود و فایروال</td>
          </tr>
          <tr>
            <td><Ltr>LoadBalancer</Ltr></td>
            <td>یک <Ltr>IP</Ltr> خارجی</td>
            <td>ورود ترافیک اینترنتی</td>
            <td>نیازمند کنترلر ابری؛ هر سرویس هزینه دارد</td>
          </tr>
          <tr>
            <td><Ltr>ExternalName</Ltr></td>
            <td>فقط نام <Ltr>DNS</Ltr></td>
            <td>اشاره به سرویس بیرونی</td>
            <td>بدون پروکسی و بررسی سلامت</td>
          </tr>
          <tr>
            <td><Ltr>Headless</Ltr></td>
            <td>آدرس تکی پادها</td>
            <td>پایگاه‌دادهٔ خوشه‌ای، <Ltr>gRPC</Ltr></td>
            <td>پخش بار با خود برنامه است</td>
          </tr>
        </tbody>
      </table>

      <h2>مسیر یک درخواست، خیلی کوتاه</h2>
      <p>
        پشت صحنه سه قطعه در کارند و در درس‌های بعدی هر کدام را جدا می‌بینیم:
      </p>
      <ol>
        <li>
          <Ltr>Service</Ltr> فقط یک تعریف است: selector و پورت‌ها.
        </li>
        <li>
          کنترلر <Ltr>EndpointSlice</Ltr> مدام پادهای سالمِ منطبق با selector را
          در یک فهرست به‌روز نگه می‌دارد.
        </li>
        <li>
          <Ltr>kube-proxy</Ltr> روی هر نود این فهرست را می‌خواند و قواعد شبکه را
          می‌نویسد تا بستهٔ <Ltr>ClusterIP</Ltr> به یکی از آن پادها برسد.
        </li>
      </ol>
      <p>
        پس <Ltr>Service</Ltr> خودش بسته‌ای جابه‌جا نمی‌کند؛ فقط می‌گوید «چه
        کسانی عضو هستند». اگر عضویت اشتباه باشد، هیچ لایهٔ دیگری نمی‌تواند
        درستش کند.
      </p>

      <h2>عیب‌یابی سریع</h2>
      <p>
        بیشتر مشکلات <Ltr>Service</Ltr> در دو جا ریشه دارند: فهرست پادها خالی
        است، یا پورت اشتباه است. این سه دستور معمولاً کافی‌اند:
      </p>
      <CodeBlock code={debugCommands} language="bash" filename="bash" />
      <ul>
        <li>
          اگر <Ltr>endpointslices</Ltr> خالی است، selector را با برچسب پادها
          مقایسه کنید و ببینید پادها <Ltr>Ready</Ltr> هستند یا نه.
        </li>
        <li>
          اگر فهرست پر است ولی اتصال رد می‌شود، <Ltr>targetPort</Ltr> را با
          پورتی که برنامه واقعاً روی آن گوش می‌دهد مقایسه کنید.
        </li>
        <li>
          اگر از بیرون جواب نمی‌گیرید، فایروال نود، بازهٔ{' '}
          <Ltr>nodePort</Ltr> و وضعیت <Ltr>EXTERNAL-IP</Ltr> را بررسی کنید.
        </li>
      </ul>

      <h2>اشتباه‌های رایج</h2>
      <Callout variant="danger" title="port و targetPort را یکی فرض نکنید">
        <Ltr>port</Ltr> چیزی است که سرویس ارائه می‌دهد و <Ltr>targetPort</Ltr>{' '}
        چیزی است که کانتینر روی آن گوش می‌دهد. اگر برنامه روی{' '}
        <Ltr>8080</Ltr> باشد و <Ltr>targetPort</Ltr> را <Ltr>80</Ltr> بگذارید،
        سرویس آدرس درست می‌دهد ولی اتصال به پاد شکست می‌خورد.
      </Callout>
      <Callout variant="warning" title="Headless را برای پخش بار انتخاب نکنید">
        <Ltr>Headless</Ltr> هیچ متعادل‌کننده‌ای ندارد. اگر کلاینت فقط اولین{' '}
        <Ltr>IP</Ltr> را بگیرد، همهٔ بار روی یک پاد می‌افتد. برای وب‌سرویس
        معمولی <Ltr>ClusterIP</Ltr> انتخاب درست است.
      </Callout>
      <Callout variant="warning" title="از LoadBalancer در کلاستر بدون ابر انتظار معجزه نداشته باشید">
        بدون کنترلر ابری، <Ltr>EXTERNAL-IP</Ltr> روی <Ltr>pending</Ltr> می‌ماند.
        این خرابی نیست؛ یعنی کسی نیست که آن را بسازد. راه‌حل{' '}
        <Ltr>MetalLB</Ltr> یا <Ltr>NodePort</Ltr> به‌همراه <Ltr>Ingress</Ltr>{' '}
        است.
      </Callout>
      <Callout variant="info" title="Service جای Ingress نیست">
        <Ltr>Service</Ltr> ترافیک را به پادها می‌رساند. ترجمهٔ دامنه،{' '}
        <Ltr>TLS</Ltr> و مسیریابی بر اساس مسیر <Ltr>HTTP</Ltr> کار{' '}
        <Ltr>Ingress</Ltr> یا <Ltr>Gateway API</Ltr> است. این دو مکمل‌اند، نه
        جایگزین.
      </Callout>

      <DeepDive title="دو تنظیم که در تولید به کار می‌آیند">
        <DeepDiveSection title="externalTrafficPolicy و حفظ IP کلاینت">
          <p>
            در <Ltr>NodePort</Ltr> و <Ltr>LoadBalancer</Ltr>، مقدار پیش‌فرض{' '}
            <Ltr>Cluster</Ltr> است: ترافیک می‌تواند به پادِ روی هر نودی برود،
            اما <Ltr>IP</Ltr> کلاینت در این مسیر عوض می‌شود. با{' '}
            <Ltr>Local</Ltr> فقط پادهای همان نود مقصد را می‌گیرند و{' '}
            <Ltr>IP</Ltr> واقعی کلاینت حفظ می‌شود؛ به قیمت اینکه نودهای بدون
            پاد سالم، ترافیک را رد می‌کنند و توزیع بار یکنواخت‌تر می‌شود. اگر
            محدودیت نرخ یا لاگ بر اساس <Ltr>IP</Ltr> کلاینت دارید، این تنظیم
            مهم می‌شود.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="sessionAffinity">
          <p>
            پیش‌فرض <Ltr>None</Ltr> است و هر اتصال تازه می‌تواند به پاد دیگری
            برود. با <Ltr>ClientIP</Ltr>، اتصال‌های یک کلاینت برای مدتی به همان
            پاد می‌روند. این یک چسبندگی ساده و سطح <Ltr>L4</Ltr> است، نه
            جایگزین <Ltr>session</Ltr> واقعی؛ اگر پاد بمیرد، نشست هم از دست
            می‌رود. برای برنامه‌های بدون حالت، بهتر است اصلاً به آن نیاز نداشته
            باشید.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>جمع‌بندی</h2>
      <ul>
        <li>
          <Ltr>Service</Ltr> یک نام و آدرس ثابت جلوی پادهای ناپایدار می‌گذارد و
          اعضا را با برچسب انتخاب می‌کند.
        </li>
        <li>
          <Ltr>ClusterIP</Ltr> پیش‌فرض و مناسب سرویس‌های داخلی است؛{' '}
          <Ltr>NodePort</Ltr> و <Ltr>LoadBalancer</Ltr> راه ورود از بیرون‌اند.
        </li>
        <li>
          <Ltr>ExternalName</Ltr> فقط یک نام <Ltr>DNS</Ltr> است و{' '}
          <Ltr>Headless</Ltr> آدرس و نام پایدار تک‌تک پادها را می‌دهد، بدون
          پخش بار.
        </li>
        <li>
          <Ltr>port</Ltr>، <Ltr>targetPort</Ltr> و <Ltr>selector</Ltr> سه
          جایی هستند که بیشتر خطاها از آن‌ها می‌آید.
        </li>
      </ul>
      <p>
        تا اینجا فهمیدیم <Ltr>Service</Ltr> چه چیزی را تعریف می‌کند. اما فهرست
        پادهای پشت آن کجا نگه‌داری می‌شود و با تغییر پادها چطور به‌روز می‌ماند؟
        موضوع درس بعد، <Ltr>EndpointSlice</Ltr> است.
      </p>
    </>
  )
}
