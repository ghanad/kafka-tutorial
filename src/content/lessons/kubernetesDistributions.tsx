import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const kindCommands = `# کلاستر چندنودی محلی با kind (Kubernetes in Docker)
kind create cluster --name practice --config kind-3nodes.yaml
kubectl get nodes`

const k3sCommands = `# نصب کلاستر تک‌نودی سبک با k3s روی یک ماشین لینوکسی
curl -sfL https://get.k3s.io | sh -
sudo kubectl get nodes`

const kubeadmCommands = `# ساخت کنترل‌پلین با kubeadm روی یک سرور آماده
sudo kubeadm init --pod-network-cidr=10.244.0.0/16
mkdir -p $HOME/.kube
sudo cp /etc/kubernetes/admin.conf $HOME/.kube/config
sudo chown $(id -u):$(id -g) $HOME/.kube/config

# سپس یک CNI نصب کنید تا پادها بتوانند با هم حرف بزنند
kubectl apply -f https://raw.githubusercontent.com/flannel-io/flannel/master/Documentation/kube-flannel.yml`

const managedCommands = `# نمونه: اتصال به یک کلاستر مدیریت‌شده
aws eks update-kubeconfig --name shop-prod --region eu-central-1
kubectl config current-context
kubectl get nodes`

export function KubernetesDistributionsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        تا اینجا با مفاهیم کلاستر، کنترل‌پلین و حلقهٔ آشتی آشنا شدیم. اما پیش از
        اینکه دست به <Ltr>kubectl</Ltr> ببریم، باید بدانیم روی چه کلاستری
        تمرین می‌کنیم. <Ltr>Kubernetes</Ltr> یک نرم‌افزار واحد نیست؛ مجموعه‌ای از
        اجزاست که شرکت‌ها و پروژه‌ها آن را به شکل‌های مختلف بسته‌بندی می‌کنند.
        این بسته‌بندی‌ها را <strong>توزیع</strong> (<Ltr>distribution</Ltr>)
        می‌نامند. انتخاب درست توزیع، اولین تصمیم عملی شماست.
      </p>

      <h2>توزیع یعنی چه؟</h2>
      <p>
        خود پروژهٔ <Ltr>Kubernetes</Ltr> (که به آن <Ltr>upstream</Ltr> می‌گویند)
        اجزای اصلی مثل <Ltr>kube-apiserver</Ltr>، <Ltr>kubelet</Ltr> و{' '}
        <Ltr>etcd</Ltr> را منتشر می‌کند، اما یک نصب‌کنندهٔ آماده و انتخاب‌های
        پیش‌فرض برای همهٔ محیط‌ها ندارد. هر توزیع، این اجزا را با انتخاب‌های
        خودش کنار هم می‌گذارد: کدام <Ltr>container runtime</Ltr>، کدام{' '}
        <Ltr>CNI</Ltr> برای شبکه، <Ltr>etcd</Ltr> جداگانه یا داخلی، و چه ابزاری
        برای نصب و ارتقا.
      </p>
      <table>
        <thead>
          <tr>
            <th>لایه</th>
            <th>انتخاب رایج</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>container runtime</Ltr></td>
            <td><Ltr>containerd</Ltr> (پیش‌فرض امروز) یا <Ltr>CRI-O</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>CNI</Ltr> (شبکه)</td>
            <td><Ltr>Calico</Ltr>، <Ltr>Cilium</Ltr>، <Ltr>Flannel</Ltr></td>
          </tr>
          <tr>
            <td>ذخیره‌سازی وضعیت</td>
            <td><Ltr>etcd</Ltr> خارجی یا داخلی، یا جایگزین سبک مثل <Ltr>SQLite</Ltr></td>
          </tr>
        </tbody>
      </table>

      <h2>گزینه‌های تمرین محلی</h2>
      <p>
        برای یادگیری و آزمایش، به یک کلاستر واقعی روی لپ‌تاپ نیاز دارید. سه
        گزینهٔ رایج:
      </p>
      <table>
        <thead>
          <tr>
            <th>ابزار</th>
            <th>چطور کار می‌کند</th>
            <th>مناسب برای</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>kind</Ltr></td>
            <td>هر نود یک کانتینر <Ltr>Docker</Ltr> است؛ کلاستر چندنودی واقعی روی یک ماشین</td>
            <td>آزمایش manifest، تست CI، شبیه‌سازی چند نود</td>
          </tr>
          <tr>
            <td><Ltr>minikube</Ltr></td>
            <td>یک کلاستر تک‌نودی با درایور محلی (Docker، VM و…)</td>
            <td>شروع سریع، فعال کردن addonها با یک دستور</td>
          </tr>
          <tr>
            <td><Ltr>k3d</Ltr></td>
            <td><Ltr>k3s</Ltr> داخل <Ltr>Docker</Ltr>؛ سبک و سریع</td>
            <td>محیط سبک برای توسعهٔ روزمره</td>
          </tr>
        </tbody>
      </table>
      <CodeBlock code={kindCommands} language="bash" filename="bash" />
      <Callout variant="tip" title="برای این دوره چه چیزی کافی است؟">
        یک کلاستر محلی با <Ltr>kind</Ltr> یا <Ltr>minikube</Ltr> برای تمرین
        همهٔ دستورهای این دوره کافی است. مهم این است که بتوانید کلاستر را
        بسازید، پاک کنید و دوباره بسازید؛ نه اینکه هزینهٔ ابری بدهید.
      </Callout>

      <h2>نصب روی سرور واقعی</h2>
      <p>
        اگر می‌خواهید کلاستر را خودتان روی سرور یا ماشین مجازی راه بیندازید،
        این توزیع‌ها رایج‌اند:
      </p>
      <table>
        <thead>
          <tr>
            <th>توزیع</th>
            <th>ویژگی کلیدی</th>
            <th>حجم منابع</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>kubeadm</Ltr></td>
            <td>ابزار رسمی برای ساخت کلاستر؛ انتخاب‌ها را خودتان می‌کنید</td>
            <td>متوسط تا سنگین</td>
          </tr>
          <tr>
            <td><Ltr>k3s</Ltr></td>
            <td>یک باینری سبک با <Ltr>etcd</Ltr> داخلی یا <Ltr>SQLite</Ltr>؛ عالی برای لبه و IoT</td>
            <td>سبک</td>
          </tr>
          <tr>
            <td><Ltr>RKE2</Ltr></td>
            <td>سخت‌شده و امن‌محور با پیش‌فرض‌های <Ltr>CIS</Ltr>؛ برای production جدی</td>
            <td>متوسط</td>
          </tr>
          <tr>
            <td><Ltr>k0s</Ltr></td>
            <td>یک باینری، بدون وابستگی به سیستم‌عامل خاص</td>
            <td>سبک</td>
          </tr>
          <tr>
            <td><Ltr>Talos</Ltr></td>
            <td>سیستم‌عامل مخصوص کلاستر، بدون دسترسی <Ltr>SSH</Ltr> و کاملاً اعلانی</td>
            <td>سبک تا متوسط</td>
          </tr>
        </tbody>
      </table>
      <CodeBlock code={k3sCommands} language="bash" filename="bash" />
      <p>
        <Ltr>kubeadm</Ltr> حالت پایه و آموزشی است: شما کنترل‌پلین را می‌سازید،
        یک <Ltr>CNI</Ltr> نصب می‌کنید و نودها را <Ltr>join</Ltr> می‌دهید. این
        کار بیشترین دید را به اجزا می‌دهد، اما مدیریت و ارتقایش هم دست شماست.
      </p>
      <CodeBlock code={kubeadmCommands} language="bash" filename="bash" />

      <h2>سرویس‌های مدیریت‌شده</h2>
      <p>
        در بیشتر شرکت‌ها، تیم‌ها کلاستر را خودشان نصب نمی‌کنند؛ از سرویس‌های
        مدیریت‌شدهٔ ابری استفاده می‌کنند. در این حالت کنترل‌پلین را ارائه‌دهنده
        نگه‌داری می‌کند و شما فقط روی نودهای کارگر و منابع تمرکز می‌کنید:
      </p>
      <table>
        <thead>
          <tr>
            <th>سرویس</th>
            <th>ارائه‌دهنده</th>
            <th>ویژگی</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>EKS</Ltr></td>
            <td><Ltr>AWS</Ltr></td>
            <td>یکپارچه با اکوسیستم <Ltr>AWS</Ltr> و <Ltr>IAM</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>GKE</Ltr></td>
            <td><Ltr>Google Cloud</Ltr></td>
            <td>ارتقای خودکار و تجربهٔ بالغ</td>
          </tr>
          <tr>
            <td><Ltr>AKS</Ltr></td>
            <td><Ltr>Azure</Ltr></td>
            <td>یکپارچه با <Ltr>Entra ID</Ltr> و ابزارهای مایکروسافت</td>
          </tr>
        </tbody>
      </table>
      <CodeBlock code={managedCommands} language="bash" filename="bash" />

      <h2>چطور انتخاب کنیم؟</h2>
      <p>
        هیچ توزیعی برای همه بهترین نیست. تصمیم را بر اساس این معیارها بگیرید:
      </p>
      <ul>
        <li>
          <strong>هدف:</strong> یادگیری، CI، محیط توسعه یا production؟ برای
          یادگیری <Ltr>kind</Ltr> یا <Ltr>minikube</Ltr> کافی است.
        </li>
        <li>
          <strong>مالکیت کنترل‌پلین:</strong> اگر نمی‌خواهید <Ltr>etcd</Ltr> و
          ارتقا را مدیریت کنید، سرویس مدیریت‌شده انتخاب منطقی است.
        </li>
        <li>
          <strong>منابع:</strong> روی یک ماشین کوچک یا لبه، <Ltr>k3s</Ltr> یا{' '}
          <Ltr>k0s</Ltr> بهتر از <Ltr>kubeadm</Ltr> سنگین است.
        </li>
        <li>
          <strong>امنیت و انطباق:</strong> اگر پیش‌فرض‌های سخت‌شده و{' '}
          <Ltr>CIS</Ltr> مهم است، <Ltr>RKE2</Ltr> گزینهٔ خوبی است.
        </li>
        <li>
          <strong>محیط بدون اینترنت:</strong> برخی توزیع‌ها نصب آفلاین
          (<Ltr>air-gap</Ltr>) را ساده‌تر می‌کنند.
        </li>
      </ul>

      <DeepDive title="پشت صحنه: تفاوت‌های فنی که در انتخاب اثر می‌گذارند">
        <DeepDiveSection title="etcd داخلی یا جایگزین سبک">
          <p>
            <Ltr>k3s</Ltr> به‌صورت پیش‌فرض به‌جای <Ltr>etcd</Ltr> از{' '}
            <Ltr>SQLite</Ltr> استفاده می‌کند و برای کلاسترهای چندنودی می‌تواند
            به <Ltr>etcd</Ltr> داخلی سوئیچ کند. این کار نصب را سبک می‌کند اما
            برای کلاستر بزرگ production، <Ltr>etcd</Ltr> اختصاصی و بکاپ‌گیری
            منظم همچنان انتخاب مطمئن‌تری است.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="پیش‌فرض‌های امنیتی">
          <p>
            <Ltr>RKE2</Ltr> اجزای کنترل‌پلین را به‌صورت <Ltr>static pod</Ltr> و
            با تنظیمات سخت‌شده اجرا می‌کند و برخی قابلیت‌های پرخطر را پیش‌فرض
            می‌بندد. این یعنی امنیت بیشتر، اما گاهی باید برای سازگاری با
            workloadهای خاص، آگاهانه چیزی را باز کنید.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="نسخه‌ها و version skew">
          <p>
            اجزای کلاستر لازم نیست دقیقاً هم‌نسخه باشند، اما فاصله‌شان محدود است.
            <Ltr>kubelet</Ltr> معمولاً می‌تواند حداکثر چند نسخه عقب‌تر از{' '}
            <Ltr>kube-apiserver</Ltr> باشد. توزیع‌های مدیریت‌شده این سازگاری را
            برایتان کنترل می‌کنند؛ در نصب دستی باید خودتان مراقب ترتیب ارتقا
            باشید.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="نصب آفلاین">
          <p>
            در محیط‌های بدون اینترنت باید ایمیج‌های همهٔ اجزا و یک{' '}
            <Ltr>registry</Ltr> داخلی از قبل آماده باشد. بعضی توزیع‌ها بستهٔ
            نصب آفلاین و اسکریپت میزبانی ایمیج ارائه می‌دهند که این کار را
            بسیار ساده‌تر می‌کند.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباه‌های رایج</h2>
      <Callout variant="danger" title="production را روی کلاستر تک‌نودی تمرینی نسازید">
        <Ltr>minikube</Ltr> و کلاستر تک‌نودی برای یادگیری‌اند. کنترل‌پلین
        تک‌نودی و بدون <Ltr>quorum</Ltr>، نقطهٔ شکست واحدی دارد و برای بار واقعی
        مناسب نیست.
      </Callout>
      <Callout variant="warning" title="CNI را فراموش نکنید">
        بعد از <Ltr>kubeadm init</Ltr> تا وقتی یک <Ltr>CNI</Ltr> نصب نکنید،
        پادها <Ltr>Running</Ltr> نمی‌شوند و نودها <Ltr>NotReady</Ltr> می‌مانند.
        شبکهٔ پادها بخشی از کلاستر است، نه یک افزودنی اختیاری.
      </Callout>
      <Callout variant="danger" title="توزیع را با نسخهٔ Kubernetes اشتباه نگیرید">
        <Ltr>k3s v1.31</Ltr> یعنی <Ltr>Kubernetes</Ltr> نسخهٔ ۱٫۳۱ داخل توزیع
        <Ltr>k3s</Ltr>. هنگام جست‌وجوی راهنما، هم سازگاری نسخهٔ Kubernetes و هم
        رفتار مخصوص همان توزیع را در نظر بگیرید.
      </Callout>
      <Callout variant="warning" title="برای هر محیط یک انتخاب نکنید">
        تا حد امکان از یک توزیع در توسعه و production استفاده کنید تا تفاوت‌های
        رفتاری غافلگیرتان نکند. اگر مجبور به تفاوت هستید، آن را مستند کنید.
      </Callout>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>Kubernetes</Ltr> یک نرم‌افزار واحد نیست، بلکه مجموعه‌ای از اجزاست
        که توزیع‌ها آن را با انتخاب‌های مختلف بسته‌بندی می‌کنند. برای تمرین و
        توسعه، <Ltr>kind</Ltr> یا <Ltr>minikube</Ltr> کافی و رایگان است؛ برای
        سرور خودگردان، <Ltr>kubeadm</Ltr> پایه و <Ltr>k3s</Ltr> و{' '}
        <Ltr>RKE2</Ltr> گزینه‌های سبک و امن‌اند؛ و برای بیشتر تیم‌ها، سرویس
        مدیریت‌شده ساده‌ترین مسیر production است. حالا که بستر تمرین را
        انتخاب کردید، در فصل بعد سراغ خود ابزار می‌رویم: ساختار{' '}
        <Ltr>API</Ltr> و <Ltr>YAML</Ltr>، و دستورهای <Ltr>kubectl</Ltr> که
        بیشترین استفاده را دارند.
      </p>
    </>
  )
}
