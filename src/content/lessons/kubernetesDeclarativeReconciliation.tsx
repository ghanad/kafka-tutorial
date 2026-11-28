import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'
import { ReconciliationExplainer } from '../../components/simulators/ReconciliationExplainer'

const imperativeCommands = `# رویکرد دستوری: قدم‌به‌قدم به کلاستر می‌گویید چه کند
kubectl create deployment shop-api --image=registry.local/shop-api:1.4.0 --replicas=3
kubectl scale deployment shop-api --replicas=5
kubectl delete pod shop-api-6d9f7c8b5d-4kx2p`

const declarativeManifest = `# رویکرد اعلانی: فقط وضعیت مطلوب را توصیف می‌کنید
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shop-api
  namespace: shop
spec:
  replicas: 3
  selector:
    matchLabels:
      app: shop-api
  template:
    metadata:
      labels:
        app: shop-api
    spec:
      containers:
        - name: api
          image: registry.local/shop-api:1.4.0`

const applyLoop = `# هر بار همان فایل را اعمال کنید؛ نتیجه تکرارپذیر است
kubectl apply -f shop-api-deployment.yaml

# یک پاد را عمداً حذف کنید و ببینید کلاستر خودش جای آن را پر می‌کند
kubectl delete pod shop-api-6d9f7c8b5d-4kx2p -n shop
kubectl get pods -n shop -l app=shop-api`

export function KubernetesDeclarativeReconciliationContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        در درس قبل دیدیم کنترل‌پلین و نودها چطور کنار هم کار می‌کنند. اما یک
        سؤال باقی ماند: وقتی می‌گویید «سه نسخه از <Ltr>shop-api</Ltr> اجرا شود»،
        کلاستر چطور می‌فهمد الان چند نسخه در حال اجراست و اگر یکی از کار بیفتد
        چه کند؟ پاسخ در مدل <strong>اعلانی</strong> (<Ltr>declarative</Ltr>) و
        چیزی است که به آن <strong>حلقهٔ آشتی</strong>{' '}
        (<Ltr>reconciliation loop</Ltr>) می‌گویند. این درس همان پایه‌ای است که
        خودترمیمی، مقیاس‌پذیری و <Ltr>GitOps</Ltr> روی آن ساخته می‌شوند.
      </p>

      <h2>دستوری در برابر اعلانی</h2>
      <p>
        در رویکرد <strong>دستوری</strong> (<Ltr>imperative</Ltr>) مجموعه‌ای از
        دستورها را پشت سر هم اجرا می‌کنید و هر دستور یک تغییر فوری است. در
        رویکرد <strong>اعلانی</strong> (<Ltr>declarative</Ltr>) به‌جای گفتن «چه
        کاری بکن»، می‌گویید «وضعیت نهایی چه باید باشد». تفاوت را با یک مثال
        ببینید:
      </p>
      <CodeBlock code={imperativeCommands} language="bash" filename="bash" />
      <p>
        در نمونهٔ بالا اگر بعد از دستور دوم کسی تعداد نسخه‌ها را دستی عوض کند یا
        یک پاد حذف شود، هیچ‌کس آن را به حالت قبلی برنمی‌گرداند؛ چون کلاستر فقط
        دستورهای اجراشده را می‌داند، نه هدف نهایی را. حالا همان خواسته را
        اعلانی بنویسید:
      </p>
      <CodeBlock code={declarativeManifest} language="yaml" filename="shop-api-deployment.yaml" />
      <p>
        این فایل می‌گوید «وضعیت مطلوب: دقیقاً سه پاد از این برنامه». مهم نیست
        الان صفر پاد دارید یا پنج پاد؛ کلاستر وظیفه دارد خودش را به این عدد
        برساند. همین یک جمله کل تفاوت را می‌سازد.
      </p>

      <h2>وضعیت مطلوب و وضعیت واقعی</h2>
      <p>
        هر منبع در کوبرنتیز دو تصویر دارد: آنچه شما می‌خواهید و آنچه واقعاً
        هست. این دو را با هم اشتباه نگیرید:
      </p>
      <table>
        <thead>
          <tr>
            <th>مفهوم</th>
            <th>معنا</th>
            <th>کجا ذخیره می‌شود</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>desired state</Ltr> (وضعیت مطلوب)</td>
            <td>آنچه در <Ltr>spec</Ltr> نوشته‌اید؛ مثلاً <Ltr>replicas: 3</Ltr></td>
            <td>فیلد <Ltr>spec</Ltr> در <Ltr>etcd</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>actual state</Ltr> (وضعیت واقعی)</td>
            <td>آنچه الان در کلاستر اجرا می‌شود؛ چند پاد واقعاً زنده‌اند</td>
            <td>فیلد <Ltr>status</Ltr> که کنترلرها به‌روز می‌کنند</td>
          </tr>
        </tbody>
      </table>
      <p>
        نکتهٔ ظریف این است که شما هرگز <Ltr>status</Ltr> را دستی نمی‌نویسید.
        شما فقط <Ltr>spec</Ltr> را تعیین می‌کنید و کلاستر <Ltr>status</Ltr> را
        گزارش می‌دهد. اگر این دو یکی نباشند، یعنی <strong>اختلاف</strong>{' '}
        (<Ltr>drift</Ltr>) داریم و باید کسی آن را ببندد.
      </p>

      <h2>حلقهٔ آشتی: مشاهده، مقایسه، اقدام</h2>
      <p>
        <Ltr>reconciliation loop</Ltr> یک چرخهٔ بی‌پایان است که هر کنترلر اجرا
        می‌کند: وضعیت واقعی را <strong>مشاهده</strong> می‌کند، با وضعیت مطلوب{' '}
        <strong>مقایسه</strong> می‌کند و اگر اختلافی بود <strong>اقدام</strong>{' '}
        می‌کند. سپس دوباره از اول. در نمودار زیر همین چرخه را روی یک{' '}
        <Ltr>Deployment</Ltr> با <Ltr>replicas: 3</Ltr> دنبال کنید؛ می‌بینید
        کلاستر چطور بدون هیچ دستور اضافه‌ای خودش را ترمیم می‌کند.
      </p>

      <ReconciliationExplainer />

      <p>
        به گام‌های ۴ و ۵ دقت کنید: کسی به کنترلر نگفت «یک پاد کم شد». کنترلر
        فقط نتیجه را دید؛ وضعیت واقعی با وضعیت مطلوب نمی‌خواند و خودش تصمیم
        گرفت. در گام ۹ هم حذف دستی یک پاد، دوباره وضعیت را از هدف دور کرد و
        کنترلر آن را جبران کرد. این دقیقاً همان چیزی است که به آن{' '}
        <strong>خودترمیمی</strong> (<Ltr>self-healing</Ltr>) می‌گویند.
      </p>

      <h2>چرا این مدل این‌قدر مهم است؟</h2>
      <ul>
        <li>
          <strong>تکرارپذیری:</strong> همان فایل را هر بار و روی هر کلاستر
          اعمال کنید، نتیجه یکسان است. اجرای دوبارهٔ <Ltr>apply</Ltr> خطا
          نمی‌دهد چون هدف همان هدف قبلی است.
        </li>
        <li>
          <strong>خودترمیمی:</strong> پاد مرده، نود خراب یا تغییر دستی، همه
          دوباره به سمت وضعیت مطلوب کشیده می‌شوند.
        </li>
        <li>
          <strong>اصلاح انحراف:</strong> اگر کسی بیرون از چرخه چیزی را عوض کند،
          کنترلر آن را برمی‌گرداند؛ کلاستر همیشه به سمت هدف می‌رود.
        </li>
        <li>
          <strong>پایهٔ <Ltr>GitOps</Ltr>:</strong> وقتی وضعیت مطلوب در یک فایل
          و در <Ltr>Git</Ltr> زندگی می‌کند، خود <Ltr>Git</Ltr> منبع حقیقت
          می‌شود و ابزارهایی مثل <Ltr>ArgoCD</Ltr> همان حلقه را از بیرون اجرا
          می‌کنند.
        </li>
      </ul>
      <CodeBlock code={applyLoop} language="bash" filename="bash" />

      <h2>کنترلرها همه‌جا هستند</h2>
      <p>
        حلقهٔ آشتی فقط مخصوص <Ltr>Deployment</Ltr> نیست؛ تقریباً همهٔ رفتار
        «هوشمند» کلاستر از همین الگو می‌آید. چند نمونهٔ آشنا:
      </p>
      <table>
        <thead>
          <tr>
            <th>کنترلر</th>
            <th>وضعیت مطلوب</th>
            <th>چه چیزی را آشتی می‌دهد</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>Deployment</Ltr> / <Ltr>ReplicaSet</Ltr></td>
            <td>تعداد مشخصی پاد</td>
            <td>کمبود یا زیادی پاد را با ساخت و حذف جبران می‌کند</td>
          </tr>
          <tr>
            <td><Ltr>Node controller</Ltr></td>
            <td>هر نود سالم و آماده باشد</td>
            <td>نود <Ltr>NotReady</Ltr> را علامت می‌زند و پادهایش را جابه‌جا می‌کند</td>
          </tr>
          <tr>
            <td><Ltr>Endpoints</Ltr> / <Ltr>EndpointSlice</Ltr> controller</td>
            <td>آدرس پادهای آماده در سرویس</td>
            <td>لیست نقاط انتهایی سرویس را با پادهای <Ltr>Ready</Ltr> هم‌تراز می‌کند</td>
          </tr>
          <tr>
            <td><Ltr>Job</Ltr> controller</td>
            <td>تعداد مشخصی اجرای موفق</td>
            <td>تا رسیدن به تعداد موفق، پاد تازه می‌سازد</td>
          </tr>
        </tbody>
      </table>

      <DeepDive title="پشت صحنه: watch، سطح‌محور بودن و سازگاری نهایی">
        <DeepDiveSection title="watch به‌جای نظرسنجی دوره‌ای">
          <p>
            کنترلرها هر ثانیه <Ltr>etcd</Ltr> را نمی‌خوانند. آن‌ها از طریق{' '}
            <Ltr>kube-apiserver</Ltr> یک جریان <Ltr>watch</Ltr> باز می‌کنند و
            هر تغییر را به‌صورت رویداد دریافت می‌کنند. سپس یک نسخهٔ محلی از
            وضعیت را در حافظه نگه می‌دارند تا مقایسه سریع باشد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="سطح‌محور، نه رویدادمحور">
          <p>
            مهم‌ترین ویژگی این حلقه این است که به «وضعیت فعلی» نگاه می‌کند، نه
            به «رویدادی که رخ داد». اگر یک رویداد از دست برود، دور بعدی حلقه
            دوباره اختلاف را می‌بیند و جبران می‌کند. به همین دلیل است که
            کوبرنتیز در برابر گم شدن یک پیام هم مقاوم است.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="سازگاری نهایی">
          <p>
            وقتی <Ltr>apply</Ltr> می‌کنید، کلاستر در همان لحظه به وضعیت مطلوب
            نمی‌رسد. چند ثانیه طول می‌کشد تا کنترلرها و <Ltr>scheduler</Ltr> و{' '}
            <Ltr>kubelet</Ltr> کارشان را انجام دهند. این یعنی سیستم{' '}
            <strong>نهایتاً</strong> (<Ltr>eventually</Ltr>) همگرا می‌شود، نه
            فوراً. برای همین در اسکریپت‌ها باید منتظر <Ltr>Ready</Ltr> بمانید،
            نه اینکه بلافاصله بعد از <Ltr>apply</Ltr> فرض کنید همه‌چیز آماده
            است.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="چرا حلقه بی‌پایان است">
          <p>
            حلقه هیچ‌وقت «تمام» نمی‌شود؛ حتی وقتی همه‌چیز هم‌تراز است، کنترلر
            به تماشا ادامه می‌دهد. چون وضعیت واقعی هر لحظه ممکن است تغییر کند
            (نود خراب شود، پاد حذف شود، منابع تمام شود)، کلاستر باید همیشه
            آمادهٔ واکنش باشد.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباه‌های رایج</h2>
      <Callout variant="warning" title="apply فوری نیست">
        بعد از <Ltr>kubectl apply</Ltr> انتظار نداشته باشید پادها همان لحظه{' '}
        <Ltr>Running</Ltr> باشند. ساخت شیء، زمان‌بندی و کشیدن ایمیج زمان
        می‌برد. اگر جایی منتظر آماده شدن هستید، وضعیت را با{' '}
        <Ltr>kubectl rollout status</Ltr> یا <Ltr>kubectl wait</Ltr> دنبال
        کنید.
      </Callout>
      <Callout variant="danger" title="status را دستی ویرایش نکنید">
        <Ltr>status</Ltr> گزارش کلاستر است، نه ورودی شما. اگر آن را دستی عوض
        کنید، کنترلر در دور بعد دوباره آن را با واقعیت هم‌تراز می‌کند و تغییرتان
        از بین می‌رود. فقط <Ltr>spec</Ltr> را تغییر دهید.
      </Callout>
      <Callout variant="danger" title="تغییر دستی، پایدار نیست">
        اگر پادی را دستی حذف کنید یا منبعی را با <Ltr>kubectl edit</Ltr> عوض
        کنید، ممکن است تا دور بعدی حلقه دوام بیاورد اما پایدار نیست. تغییر
        پایدار باید در فایل وضعیت مطلوب ثبت شود، نه در کلاستر.
      </Callout>
      <Callout variant="warning" title="کاهش replicas یعنی حذف، نه تعلیق">
        وقتی <Ltr>replicas</Ltr> را کم می‌کنید، کنترلر پادهای اضافه را واقعاً
        حذف می‌کند. اگر می‌خواهید برنامه را موقتاً متوقف کنید ولی تعریفش بماند،
        بهتر است آن را به صفر نبرید و به‌جایش از مقیاس صفر آگاهانه یا تعلیق
        استفاده کنید.
      </Callout>

      <h2>جمع‌بندی</h2>
      <p>
        در مدل اعلانی شما فقط وضعیت مطلوب را در <Ltr>spec</Ltr> توصیف می‌کنید و
        کلاستر با حلقهٔ آشتی آن را به واقعیت تبدیل می‌کند. هر کنترلر مدام
        وضعیت واقعی را با وضعیت مطلوب مقایسه می‌کند و اختلاف را می‌بندد؛ به همین
        دلیل پاد مرده جایگزین می‌شود، تغییر دستی اصلاح می‌شود و <Ltr>GitOps</Ltr>{' '}
        ممکن می‌شود. حالا که می‌دانیم کلاستر چطور به سمت هدف می‌رود، در درس بعد
        همین مسیر را قدم‌به‌قدم دنبال می‌کنیم: از لحظهٔ <Ltr>kubectl apply</Ltr>{' '}
        تا وقتی پاد واقعاً اجرا می‌شود.
      </p>
    </>
  )
}
