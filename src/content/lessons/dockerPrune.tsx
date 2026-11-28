import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const diskUsage = `# خلاصهٔ مصرف فضای دیسک
docker system df

# جزئیات بیشتر
docker system df -v`

const pruneCommands = `# حذف کانتینرهای متوقف‌شده
docker container prune

# حذف ایمیج‌های بدون تگ (dangling)
docker image prune

# حذف ایمیج‌های استفاده‌نشده
docker image prune -a

# حذف شبکه‌های بی‌استفاده
docker network prune

# پاک‌سازی همه‌چیز، با احتیاط
docker system prune`

export function DockerPruneContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        Docker به‌سرعت دیسک را پر می‌کند: کانتینرهای متوقف‌شده، ایمیج‌های قدیمی،
        لایه‌های بی‌استفاده و Volumeهای بی‌نام. در این درس می‌بینیم چطور فضای
        مصرفی را ببینیم و با <Ltr>prune</Ltr> ایمن پاک‌سازی کنیم.
      </p>

      <h2>اول اندازه بگیرید</h2>
      <CodeBlock code={diskUsage} language="bash" filename="terminal" />
      <p>
        <Ltr>docker system df</Ltr> نشان می‌دهد هر بخش چقدر فضا گرفته و چقدر
        قابل بازیابی است. قبل از هر پاک‌سازی، این را ببینید تا بدانید مشکل کجاست.
      </p>

      <h2>pruneهای هدفمند</h2>
      <CodeBlock code={pruneCommands} language="bash" filename="terminal" />
      <p>
        هر <Ltr>prune</Ltr> فقط یک نوع منبع را هدف می‌گیرد. این بهتر از پاک‌سازی
        کورکورانه است.
      </p>

      <h2>dangling در برابر unused</h2>
      <p>
        ایمیج <Ltr>dangling</Ltr> ایمیجی است که تگ ندارد و به آن اشاره نمی‌شود.
        ایمیج <Ltr>unused</Ltr> ایمیجی است که هیچ کانتینری از آن استفاده نمی‌کند
        اما ممکن است تگ داشته باشد. <Ltr>docker image prune</Ltr> فقط اولی را
        حذف می‌کند، در حالی که <Ltr>-a</Ltr> دومی را هم پاک می‌کند.
      </p>

      <Callout variant="danger" title="prune -a ایمیج‌های مورد نیاز را هم می‌برد">
        <Ltr>docker image prune -a</Ltr> هر ایمیجی را که کانتینر فعال ندارد حذف
        می‌کند، حتی اگر فردا به آن نیاز داشته باشید. قبل از اجرا مطمئن شوید
        می‌توانید دوباره pull یا build کنید.
      </Callout>

      <Callout variant="warning" title="Volumeها جدا هستند">
        <Ltr>docker system prune</Ltr> به‌طور پیش‌فرض Volumeها را حذف نمی‌کند.
        برای حذف Volumeهای بی‌استفاده باید <Ltr>--volumes</Ltr> بدهید. این
        محافظت عمدی است تا دادهٔ پایدار ناخواسته از بین نرود.
      </Callout>

      <h2>جمع‌بندی</h2>
      <p>
        اول با <Ltr>docker system df</Ltr> اندازه بگیرید، بعد با{' '}
        <Ltr>prune</Ltr> هدفمند پاک‌سازی کنید. <Ltr>prune -a</Ltr> و{' '}
        <Ltr>system prune</Ltr> را با احتیاط بزنید. این درس فصل کار با ایمیج و
        کانتینر را می‌بندد؛ در فصل بعد ساخت ایمیج با <Ltr>Dockerfile</Ltr> را
        شروع می‌کنیم.
      </p>
    </>
  )
}
