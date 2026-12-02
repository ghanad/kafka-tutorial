import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'
import { FirstContainerExplainer } from '../../components/simulators/FirstContainerExplainer'

const runHello = `$ docker run hello-world
Unable to find image 'hello-world:latest' locally
latest: Pulling from library/hello-world
2db29710123e: Pull complete
Digest: sha256:2498fce14358aa50ead0b276ecb00622ef0aac27...
Status: Downloaded newer image for hello-world:latest

Hello from Docker!
This message shows that your installation appears to be working correctly.`

const inspectSteps = `# ایمیج دانلودشده را ببینید
docker images hello-world

# کانتینر متوقف‌شده را ببینید
docker ps -a --filter ancestor=hello-world

# لاگ کانتینر را بخوانید
docker logs <container-id>`

export function DockerFirstContainerContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        اولین دستور <Ltr>docker run</Ltr> مثل اولین «سلام دنیا» است، اما پشت آن
        چند مرحلهٔ مهم اتفاق می‌افتد. در این درس همان دستور را گام‌به‌گام باز
        می‌کنیم تا ببینید Docker دقیقاً چه کاری انجام داد.
      </p>

      <h2>اجرای دستور</h2>
      <CodeBlock code={runHello} language="bash" filename="terminal" />
      <p>
        در خروجی سه چیز مهم می‌بینیم: ایمیج محلی نبود، از Registry کشیده شد و
        بعد پیام <Ltr>Hello from Docker!</Ltr> چاپ شد. بیایید هر مرحله را جدا
        کنیم.
      </p>

      <h2>گام ۱: جست‌وجوی ایمیج در ماشین</h2>
      <p>
        Docker اول بررسی می‌کند ایمیج <Ltr>hello-world</Ltr> به‌صورت محلی وجود
        دارد یا نه. اگر نبود، سراغ Registry می‌رود. این رفتار پیش‌فرض باعث
        می‌شود دستور اول کمی طول بکشد و دستورهای بعدی سریع باشند.
      </p>

      <h2>گام ۲: کشیدن ایمیج از Registry</h2>
      <p>
        ایمیج به‌صورت لایه‌لایه دانلود می‌شود. در خروجی، خط{' '}
        <Ltr>Pull complete</Ltr> یعنی یک لایه دریافت شد. اگر بخشی از لایه‌ها از
        قبل روی ماشین باشند، فقط لایه‌های جدید دانلود می‌شوند.
      </p>

      <h2>گام ۳: ساخت کانتینر و اجرای فرایند</h2>
      <p>
        Docker یک لایهٔ قابل نوشتن روی ایمیج اضافه می‌کند، کانتینر را می‌سازد و
        فرایند پیش‌فرض ایمیج را اجرا می‌کند. در این ایمیج، فرایندی وجود دارد که
        فقط همان پیام را چاپ می‌کند و تمام می‌شود.
      </p>

      <h2>گام ۴: خروج فرایند و توقف کانتینر</h2>
      <p>
        وقتی فرایند اصلی کانتینر تمام شود، کانتینر متوقف می‌شود. این نکتهٔ مهمی
        است: <strong>عمر کانتینر به عمر فرایند اصلی آن گره خورده است</strong>. اگر
        فرایند بماند، کانتینر می‌ماند؛ اگر تمام شود، کانتینر متوقف می‌شود.
      </p>

      <p>
        نمودار تعاملی زیر همین چهار گام را با یک کانتینر واقعی دنبال می‌کند؛ از
        جست‌وجوی ایمیج و دانلود لایه تا چاپ پیام و توقف کانتینر.
      </p>
      <FirstContainerExplainer />

      <h2>بررسی آنچه اتفاق افتاد</h2>
      <CodeBlock code={inspectSteps} language="bash" filename="terminal" />
      <p>
        با <Ltr>docker ps -a</Ltr> کانتینر متوقف‌شده را می‌بینید. با{' '}
        <Ltr>docker logs</Ltr> همان پیام چاپ‌شده را دوباره می‌خوانید. این دو
        دستور پایهٔ عیب‌یابی روزمره‌اند.
      </p>

      <Callout variant="tip" title="چرا کانتینر بلافاصله تمام شد؟">
        این طبیعی است. <Ltr>hello-world</Ltr> یک برنامهٔ کوتاه است که کارش چاپ
        پیام و خروج است. برای اجرای طولانی باید ایمیجی اجرا کنید که فرایندش
        دائمی باشد، مثل یک وب‌سرور. در گام ۸ نمودار بالا همین لحظه را دیدید:
        فرایند با کد <Ltr>0</Ltr> خارج شد و کانتینر <Ltr>Exited (0)</Ltr> شد.
      </Callout>

      <Callout variant="info" title="نام کانتینر">
        چون <Ltr>--name</Ltr> ندادیم، Docker یک نام تصادفی انتخاب کرد. در درس
        گزینه‌های <Ltr>docker run</Ltr> این را کامل می‌بینیم.
      </Callout>

      <h2>جمع‌بندی</h2>
      <p>
        یک <Ltr>docker run</Ltr> ساده شامل جست‌وجوی ایمیج، کشیدن لایه‌ها، ساخت
        کانتینر و اجرای فرایند است. کانتینر وقتی فرایند اصلی‌اش تمام شود متوقف
        می‌شود. حالا که این مسیر را دیده‌اید، در فصل بعد ایمیج و لایه‌ها را
        دقیق‌تر بررسی می‌کنیم.
      </p>
    </>
  )
}
