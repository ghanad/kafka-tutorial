import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const pullPush = `# کشیدن ایمیج از Docker Hub
docker pull nginx:1.27

# ساخت تگ برای Registry خودمان
docker tag nginx:1.27 registry.example.com/team/nginx:1.27

# ورود و ارسال
docker login registry.example.com
docker push registry.example.com/team/nginx:1.27`

const nameAnatomy = `registry.example.com/team/shop-api:1.4.0
└──────┬──────────┘ └─┬─┘ └──┬───┘ └─┬─┘
     Registry       Namespace  Image   Tag

nginx:1.27
└─┬─┘ └─┬─┘
Image  Tag   (Registry پیش‌فرض Docker Hub است)`

export function DockerRegistryContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        ایمیج‌ها جایی باید ذخیره شوند تا بین ماشین‌ها و تیم‌ها به اشتراک برسند.
        این کار را <Ltr>Registry</Ltr> انجام می‌دهد. در این درس می‌بینیم نام یک
        ایمیج چه بخش‌هایی دارد و <Ltr>pull</Ltr> و <Ltr>push</Ltr> دقیقاً چه
        می‌کنند.
      </p>

      <h2>Registry چیست؟</h2>
      <p>
        <Ltr>Registry</Ltr> یک سرویس ذخیره‌سازی و توزیع ایمیج است. معروف‌ترین
        آن <Ltr>Docker Hub</Ltr> است، اما سازمان‌ها معمولاً Registry خصوصی دارند
        تا ایمیج‌های داخلی را کنترل کنند. Registry فقط لایه‌ها و manifest را
        نگه می‌دارد؛ اجرای کانتینر کار آن نیست.
      </p>

      <h2>نام یک ایمیج را چطور بخوانیم؟</h2>
      <CodeBlock code={nameAnatomy} language="text" filename="نام‌گذاری ایمیج" />
      <p>
        اگر بخش Registry را ننویسید، Docker Hub فرض می‌شود. اگر{' '}
        <Ltr>Namespace</Ltr> را ننویسید، کتابخانهٔ رسمی <Ltr>library</Ltr> فرض
        می‌شود. به همین دلیل <Ltr>nginx</Ltr> در واقع{' '}
        <Ltr>docker.io/library/nginx:latest</Ltr> است.
      </p>

      <h2>pull و push</h2>
      <CodeBlock code={pullPush} language="bash" filename="terminal" />
      <p>
        <Ltr>pull</Ltr> لایه‌های ایمیج را از Registry می‌گیرد. اگر بخشی از
        لایه‌ها محلی باشند، فقط لایه‌های جدید دانلود می‌شوند. <Ltr>push</Ltr>{' '}
        لایه‌های موجود در Registry را رد می‌کند و فقط لایه‌های جدید را می‌فرستد.
        به همین دلیل push ایمیجی که فقط یک لایه با نسخهٔ قبل فرق دارد سریع است.
      </p>

      <Callout variant="info" title="تگ محلی، ارسال را تعیین می‌کند">
        <Ltr>docker push</Ltr> به نام کامل ایمیج نگاه می‌کند. اگر ایمیج شما فقط{' '}
        <Ltr>shop-api:1.4.0</Ltr> نام دارد، Docker نمی‌داند کجا بفرستد. اول با{' '}
        <Ltr>docker tag</Ltr> نام Registry را به آن بدهید.
      </Callout>

      <Callout variant="danger" title="هرگز رمز را در ایمیج نگذارید">
        Registry ایمیج‌ها را بین افراد به اشتراک می‌گذارد. اگر رمز یا کلید را در
        لایه‌های ایمیج بگذارید، هر کسی که ایمیج را pull کند به آن دسترسی دارد.
        رمز باید در زمان اجرا تزریق شود.
      </Callout>

      <h2>جمع‌بندی</h2>
      <p>
        Registry ایمیج‌ها را ذخیره و توزیع می‌کند. نام ایمیج شامل Registry،
        Namespace، نام و تگ است. <Ltr>pull</Ltr> و <Ltr>push</Ltr> فقط لایه‌های
        جدید را جابه‌جا می‌کنند. در درس بعد چرخه عمر کانتینر را می‌بینیم.
      </p>
    </>
  )
}
