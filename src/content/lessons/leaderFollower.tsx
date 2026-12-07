import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'
import { IsrExplainer } from '../../components/simulators/IsrExplainer'
import { LeoHwExplainer } from '../../components/simulators/LeoHwExplainer'
import { HwDurabilityExplainer } from '../../components/simulators/HwDurabilityExplainer'

const createReplicatedTopic = `# ساخت تاپیک با ۳ نسخه از هر پارتیشن و حداقل ۲ نسخه همگام
kafka-topics.sh --bootstrap-server localhost:9092 \\
  --create --topic orders \\
  --partitions 3 \\
  --replication-factor 3 \\
  --config min.insync.replicas=2`

const describeReplication = `# مشاهده لیدر، فهرست نسخه‌ها (Replicas) و نسخه‌های همگام (Isr)
kafka-topics.sh --bootstrap-server localhost:9092 \\
  --describe --topic orders

# نمونه فرضی خروجی
Topic: orders  TopicId: 4mF7g8_gT3aZ_891kL0pqw  PartitionCount: 3  ReplicationFactor: 3
  Topic: orders  Partition: 0  Leader: 1  Replicas: 1,2,3  Isr: 1,2,3
  Topic: orders  Partition: 1  Leader: 2  Replicas: 2,3,1  Isr: 2,3,1
  Topic: orders  Partition: 2  Leader: 3  Replicas: 3,1,2  Isr: 3,1,2`

const underReplicated = `# فقط پارتیشن‌هایی که اندازه ISR آن‌ها از RF کمتر است
kafka-topics.sh --bootstrap-server localhost:9092 \\
  --describe --under-replicated-partitions

# نمونه فرضی خروجی (یک پارتیشن عقب‌مانده)
Topic: orders  Partition: 1  Leader: 2  Replicas: 2,3,1  Isr: 2,3`

const describeTopicConfig = `# مشاهده تنظیمات سطح تاپیک، از جمله min.insync.replicas
kafka-configs.sh --bootstrap-server localhost:9092 \\
  --describe --entity-type topics --entity-name orders

# نمونه فرضی خروجی
Dynamic configs for topic orders are:
  min.insync.replicas=2 sensitive=false synonyms={DYNAMIC_TOPIC_CONFIG:min.insync.replicas=2}
  cleanup.policy=delete sensitive=false synonyms={DEFAULT_CONFIG:cleanup.policy=delete}`

export function LeaderFollowerContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        تا اینجا هر پارتیشن را مثل یک دفتر کل روی یک بروکر دیدیم. اما اگر همان
        بروکر از کار بیفتد یا دیسکش خراب شود، آن دفتر کل هم از دست می‌رود. کافکا
        برای همین لحظه، هر پارتیشن را روی چند بروکر کپی می‌کند: یک نسخه{' '}
        <strong>Leader</strong> می‌شود و بقیه <strong>Follower</strong>. در این
        درس می‌بینیم <Ltr>Replication Factor</Ltr> دقیقاً چیست، Leader و Follower
        چه نقشی دارند، Followerها چطور همگام می‌مانند، <Ltr>ISR</Ltr> و{' '}
        <Ltr>LEO</Ltr> و <Ltr>High Watermark</Ltr> چه معنایی دارند،{' '}
        <Ltr>acks</Ltr> و <Ltr>min.insync.replicas</Ltr> چطور با هم کار می‌کنند و
        وقتی Leader می‌میرد چه اتفاقی می‌افتد.
      </p>

      <Callout variant="info" title="نسخهٔ مرجع این درس">
        همهٔ تعریف‌ها و مقادیر پیش‌فرض با <Ltr>Apache Kafka 3.8</Ltr> تطبیق داده
        شده‌اند؛ همان نسخه‌ای که در بخش‌های عملی با ایمیج{' '}
        <Ltr>apache/kafka:3.8.0</Ltr> بالا می‌آید. در این نسخه{' '}
        <Ltr>replica.lag.time.max.ms</Ltr> به‌طور پیش‌فرض{' '}
        <Ltr>30000</Ltr> میلی‌ثانیه، <Ltr>min.insync.replicas</Ltr> پیش‌فرض{' '}
        <Ltr>1</Ltr> و <Ltr>unclean.leader.election.enable</Ltr> پیش‌فرض{' '}
        <Ltr>false</Ltr> است. مقدار پیش‌فرض <Ltr>acks</Ltr> در Producer از کافکای{' '}
        <Ltr>3.0</Ltr> به بعد <Ltr>all</Ltr> است.
      </Callout>

      <h2>چرا کافکا به Replication نیاز دارد؟</h2>
      <p>
        یک بروکر تنها، یک نقطهٔ شکست است. اگر آن بروکر خاموش شود، همهٔ پارتیشن‌هایی
        که رویش هستند آفلاین می‌شوند و داده‌هایشان تا بازگشت آن در دسترس نیست. اگر
        دیسکش خراب شود، داده برای همیشه از بین می‌رود. کافکا این ریسک را با{' '}
        <strong>Replication</strong> یا تکرار کاهش می‌دهد: از هر پارتیشن چند نسخه
        روی بروکرهای مختلف نگه می‌دارد، تا خرابی یک بروکر هم داده و هم دسترس‌پذیری
        را از بین نبرد.
      </p>
      <p>
        تکرار سه سود اصلی دارد: <strong>دوام</strong> (خرابی دیسک یک بروکر داده را
        از بین نمی‌برد)، <strong>دسترس‌پذیری</strong> (با مرگ Leader، یک نسخهٔ دیگر
        جایش را می‌گیرد) و <strong>خواندن محلی</strong> (با <Ltr>Follower Fetching</Ltr>{' '}
        می‌توان از نسخهٔ نزدیک‌تر خواند). در عوض هزینه هم دارد: فضای دیسک به‌اندازهٔ
        ضریب تکرار زیاد می‌شود، ترافیک شبکه برای کپی‌برداری مصرف می‌شود و نوشتن
        ممکن است کمی کندتر شود، چون داده باید روی چند نسخه بنشیند.
      </p>
      <Callout variant="info" title="تکرار در سطح پارتیشن است، نه تاپیک">
        Replication روی هر پارتیشن جداگانه اعمال می‌شود. یک تاپیک با{' '}
        <Ltr>3</Ltr> پارتیشن و <Ltr>RF=3</Ltr> در مجموع <Ltr>9</Ltr> نسخهٔ پارتیشن
        روی خوشه دارد، نه سه نسخه از کل تاپیک.
      </Callout>

      <h2>Replication Factor و مفهوم Replica</h2>
      <p>
        <strong>ضریب تکرار</strong> (<Ltr>Replication Factor</Ltr> یا{' '}
        <Ltr>RF</Ltr>) تعداد کل نسخه‌های هر پارتیشن است. اگر{' '}
        <Ltr>RF=3</Ltr> باشد، هر پارتیشن دقیقاً سه نسخه دارد: یک نسخه Leader و دو
        نسخه Follower. پس <Ltr>RF=3</Ltr> یعنی «سه نسخه در مجموع»، نه «سه نسخهٔ
        اضافه». در خوشه‌ای با <Ltr>3</Ltr> پارتیشن، تعداد کل نسخه‌ها{' '}
        <Ltr>3 × 3 = 9</Ltr> است.
      </p>
      <p>
        هر نسخه از یک پارتیشن روی یک بروکر جدا می‌نشیند؛ کافکا دو نسخه از یک
        پارتیشن را روی یک بروکر نمی‌گذارد. به همین دلیل <Ltr>RF</Ltr> نمی‌تواند از
        تعداد بروکرهای خوشه بیشتر باشد: در خوشهٔ سه‌بروکری حداکثر{' '}
        <Ltr>RF=3</Ltr> ممکن است و درخواست <Ltr>RF=4</Ltr> رد می‌شود. کافکا
        نسخه‌ها را به‌صورت چرخشی روی بروکرها پخش می‌کند تا بار و فضای دیسک متعادل
        بماند.
      </p>
      <p>
        اگر بروکرها در rackهای مختلف باشند و <Ltr>broker.rack</Ltr> تنظیم شده
        باشد، کافکا تلاش می‌کند نسخه‌های یک پارتیشن را روی rackهای مختلف پخش کند.
        این کار <strong>Rack Awareness</strong> نام دارد و جلوی این را می‌گیرد که
        خرابی یک rack (مثلاً قطع برق یک دیتاسنتر) همهٔ نسخه‌ها را با هم ببرد. توجه
        کنید که این «پخش تا حد امکان» است؛ کافکا همیشه تضمین نمی‌کند همهٔ نسخه‌ها
        روی rackهای کاملاً جدا باشند، به‌خصوص وقتی تعداد rackها کمتر از{' '}
        <Ltr>RF</Ltr> است.
      </p>
      <CodeBlock
        code={createReplicatedTopic}
        language="bash"
        filename="create-replicated-topic.sh"
      />
      <p>
        برای ساخت تاپیکی با <Ltr>RF=3</Ltr> خوشه باید دست‌کم سه بروکر داشته باشد؛
        در غیر این صورت دستور با خطا رد می‌شود. <Ltr>min.insync.replicas=2</Ltr> در
        همین دستور، تنظیم سطح تاپیک است که در بخش‌های بعدی نقشش را می‌بینیم.
      </p>

      <h2>Leader و Follower</h2>
      <p>
        در هر پارتیشن، دقیقاً یک نسخه <strong>Leader</strong> است. کلاینت‌ها
        به‌طور پیش‌فرض تمام درخواست‌های نوشتن و خواندن را به Leader می‌فرستند؛
        یعنی Producer رکورد را روی Leader می‌نویسد و Consumer از Leader می‌خواند.
        بقیهٔ نسخه‌ها <strong>Follower</strong> هستند و مستقیماً به کلاینت‌ها سرویس
        نمی‌دهند؛ کارشان گرفتن داده از Leader و آماده‌بودن برای جانشینی است.
      </p>
      <p>
        Leader تنها نسخه‌ای است که هم می‌نویسد و هم به خواندن پاسخ می‌دهد. Follower
        با فرستادن درخواست <Ltr>Fetch</Ltr> به Leader، رکوردهای جدید را می‌گیرد و
        در لاگ خودش می‌نویسد. این یعنی Follower عملاً یک «مصرف‌کنندهٔ داخلی» از لاگ
        Leader است، با این تفاوت که چیزی را به اپلیکیشن تحویل نمی‌دهد و فقط کپی
        می‌سازد.
      </p>

      <h3>خواندن از Follower (Follower Fetching)</h3>
      <p>
        از کافکای <Ltr>2.4</Ltr> به بعد (با <Ltr>KIP-392</Ltr>) می‌توان Consumer را
        طوری تنظیم کرد که از نزدیک‌ترین Follower بخواند، نه از Leader. این قابلیت{' '}
        <Ltr>Follower Fetching</Ltr> نام دارد و بیشتر برای کم‌کردن ترافیک بین
        دیتاسنترها یا خواندن محلی در یک rack به کار می‌آید.
      </p>
      <ul>
        <li>
          فقط از Followerهایی می‌شود خواند که در <Ltr>ISR</Ltr> باشند؛ از نسخهٔ
          عقب‌مانده خوانده نمی‌شود.
        </li>
        <li>
          برای اینکه «نزدیک‌ترین» معنا داشته باشد، معمولاً به تنظیم{' '}
          <Ltr>broker.rack</Ltr> و rack-aware بودن خوشه تکیه می‌شود.
        </li>
        <li>
          این قابلیت ظرفیت خواندن یک پارتیشن را چند برابر نمی‌کند؛ هر پارتیشن هنوز
          یک Leader برای نوشتن دارد و خواندن از Follower جایگزین افزودن پارتیشن و
          Consumer نیست.
        </li>
      </ul>
      <Callout variant="danger" title="انتظار خواندن از Follower به‌طور پیش‌فرض">
        به‌طور پیش‌فرض Consumer از Leader می‌خواند، نه از Follower. اگر می‌خواهید از
        Follower بخوانید، باید <Ltr>Follower Fetching</Ltr> را آگاهانه فعال کنید و
        بدانید که این کار برای کاهش ترافیک شبکه است، نه راهی برای بالا بردن ظرفیت
        خواندن یک پارتیشن.
      </Callout>

      <h2>همگام‌سازی Followerها</h2>
      <p>
        Follower در یک حلقهٔ پیوسته از Leader درخواست <Ltr>Fetch</Ltr> می‌فرستد.
        Leader رکوردهای تازه را از آفستی که Follower خواسته تا انتهای لاگ خودش
        برمی‌گرداند، و Follower آن‌ها را به لاگ محلی اضافه می‌کند و{' '}
        <Ltr>LEO</Ltr> خودش را جلو می‌برد. این حلقه آن‌قدر ادامه دارد که Follower به
        انتهای لاگ Leader برسد و همان‌جا بماند.
      </p>
      <p>
        اندازه و زمان این درخواست‌ها با چند تنظیم بروکر کنترل می‌شود؛ مهم‌ترین‌ها{' '}
        <Ltr>replica.fetch.max.bytes</Ltr> (بیشترین حجم هر Fetch)،{' '}
        <Ltr>replica.fetch.wait.max.ms</Ltr> (بیشترین زمانی که Leader منتظر داده
        می‌ماند) و <Ltr>replica.fetch.min.bytes</Ltr> (کمترین حجمی که ارزش پاسخ
        دادن دارد) هستند. این‌ها روی سرعت رسیدن Follower به Leader اثر می‌گذارند،
        اما منطق کلی ساده است: Follower تا جایی که می‌تواند خودش را به Leader
        می‌رساند.
      </p>
      <p>
        چون Followerها همین‌طور داده را کپی می‌کنند، در حالت عادی یک نسخهٔ «داغ» و
        آمادهٔ جانشینی هستند. اگر Leader از کار بیفتد، یکی از همین Followerها
        می‌تواند جایش را بگیرد، بدون اینکه لازم باشد داده از ابتدا بازسازی شود.
      </p>

      <h2>ISR و عقب‌ماندگی Replica</h2>
      <p>
        همهٔ Followerها همیشه دقیقاً همگام نیستند. ممکن است یک بروکر کند شود، شبکه
        شلوغ شود یا دیسکش پر شود. کافکا مجموعه‌ای از نسخه‌های «همگام» را نگه
        می‌دارد که به آن <strong>ISR</strong> (<Ltr>In-Sync Replicas</Ltr>) می‌گویند.
        خود Leader هم عضو ISR است؛ پس اگر ISR فقط یک نسخه داشته باشد، آن یک نسخه
        همان Leader است.
      </p>
      <p>
        معیار عضویت در ISR در کافکای مدرن <strong>زمانی</strong> است: نسخه‌ای که در
        بازهٔ <Ltr>replica.lag.time.max.ms</Ltr> به انتهای لاگ Leader نرسد، از{' '}
        <Ltr>ISR</Ltr> خارج می‌شود. مقدار پیش‌فرض این تنظیم در کافکای{' '}
        <Ltr>3.8</Ltr> برابر <Ltr>30000</Ltr> میلی‌ثانیه (۳۰ ثانیه) است؛ پیش از
        کافکای <Ltr>2.5</Ltr> مقدار پیش‌فرض <Ltr>10000</Ltr> بود و معیار قدیمی
        مبتنی بر تعداد پیام (<Ltr>replica.lag.max.messages</Ltr>) از کافکا حذف شده
        است.
      </p>
      <p>
        نکتهٔ مهم این است که کمی عقب‌ماندن، فوراً نسخه را از ISR بیرون نمی‌اندازد.
        یک Follower می‌تواند لحظه‌ای عقب بیفتد و در Fetch بعدی جبران کند؛ تا وقتی
        که در بازهٔ <Ltr>replica.lag.time.max.ms</Ltr> دوباره به Leader برسد، عضو{' '}
        <Ltr>ISR</Ltr> می‌ماند. فقط وقتی این بازه بدون رسیدن به Leader بگذرد، از{' '}
        <Ltr>ISR</Ltr> خارج می‌شود. بعداً که دوباره خودش را به انتهای لاگ Leader
        برساند، به‌طور خودکار به <Ltr>ISR</Ltr> برمی‌گردد. پس <Ltr>ISR</Ltr> یک
        فهرست ثابت نیست و در طول زمان کوچک و بزرگ می‌شود.
      </p>
      <p>
        عضویت در <Ltr>ISR</Ltr> سه چیز را تعیین می‌کند: کدام نسخه‌ها واجد شرایط
        جانشینی Leader هستند، نوشتن با <Ltr>acks=all</Ltr> منتظر تأیید چه نسخه‌هایی
        می‌ماند، و آیا اندازهٔ <Ltr>ISR</Ltr> به حد <Ltr>min.insync.replicas</Ltr>{' '}
        می‌رسد یا نه. توضیح تعاملی زیر همین چرخه را گام‌به‌گام نشان می‌دهد: یک
        Follower کند می‌شود و از <Ltr>ISR</Ltr> خارج می‌شود، بعد نسخهٔ دیگری هم عقب
        می‌ماند؛ می‌بینید چه زمانی نوشتن با <Ltr>acks=all</Ltr> متوقف می‌شود، چطور
        با همگام‌شدن دوباره برمی‌گردد و <Ltr>HW</Ltr> در این میان چه رفتاری دارد.
      </p>

      <IsrExplainer />

      <h2>LEO و High Watermark</h2>
      <p>
        <strong>LEO</strong> (<Ltr>Log End Offset</Ltr>) آفست بعدیِ نوشتن در هر
        نسخه است؛ نسخه‌ای که تا <Ltr>offset 10</Ltr> را دارد،{' '}
        <Ltr>LEO = 11</Ltr> دارد. هر نسخه، Leader یا Follower، <Ltr>LEO</Ltr> خودش
        را دارد و این عدد نشان می‌دهد تا کجای لاگ را نوشته است.
      </p>
      <p>
        <strong>High Watermark</strong> (یا <Ltr>HW</Ltr>) مرز دادهٔ «commitشده» و
        قابل مشاهده برای Consumer است. <Ltr>HW</Ltr> یک مرز <strong>انحصاری</strong>{' '}
        است: اگر <Ltr>HW = 7</Ltr> باشد، آفست‌های <Ltr>0</Ltr> تا <Ltr>6</Ltr>{' '}
        قابل خواندن‌اند و <Ltr>offset 7</Ltr> هنوز نه. Consumer هرگز رکوردی با آفست
        بزرگ‌تر یا مساوی <Ltr>HW</Ltr> را نمی‌بیند.
      </p>
      <p>
        رابطهٔ <Ltr>HW</Ltr> با نسخه‌های همگام این است: <Ltr>HW</Ltr> تا جایی جلو
        می‌رود که همهٔ اعضای <Ltr>ISR</Ltr> آن داده را داشته باشند. به بیان ساده و
        برای آموزش مقدماتی، <Ltr>HW</Ltr> را «کمترین <Ltr>LEO</Ltr> بین اعضای{' '}
        <Ltr>ISR</Ltr>» در نظر بگیرید. پس اگر Leader تا <Ltr>offset 10</Ltr> نوشته
        باشد (<Ltr>LEO = 11</Ltr>) و دو Follower به ترتیب <Ltr>LEO = 9</Ltr> و{' '}
        <Ltr>LEO = 7</Ltr> داشته باشند، <Ltr>HW = 7</Ltr> می‌شود و Consumer فقط{' '}
        <Ltr>offset 0..6</Ltr> را می‌بیند.
      </p>

      <h3>مثال عددی: محاسبهٔ LEO و HW</h3>
      <p>
        فرض کنید تاپیک <Ltr>orders</Ltr> یک پارتیشن با <Ltr>RF=3</Ltr> دارد و هر سه
        نسخه در <Ltr>ISR</Ltr> هستند. وضعیت لحظه‌ای چنین است:
      </p>
      <table>
        <thead>
          <tr>
            <th>نسخه</th>
            <th>نقش</th>
            <th>LEO</th>
            <th>یعنی تا کجا نوشته است</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Broker 1</td>
            <td>Leader</td>
            <td><Ltr>11</Ltr></td>
            <td><Ltr>offset 0..10</Ltr></td>
          </tr>
          <tr>
            <td>Broker 2</td>
            <td>Follower</td>
            <td><Ltr>9</Ltr></td>
            <td><Ltr>offset 0..8</Ltr></td>
          </tr>
          <tr>
            <td>Broker 3</td>
            <td>Follower</td>
            <td><Ltr>7</Ltr></td>
            <td><Ltr>offset 0..6</Ltr></td>
          </tr>
        </tbody>
      </table>
      <p>
        کمترین <Ltr>LEO</Ltr> بین اعضای <Ltr>ISR</Ltr> برابر <Ltr>7</Ltr> است، پس{' '}
        <Ltr>HW = 7</Ltr> و Consumer فقط <Ltr>offset 0..6</Ltr> را می‌بیند. رکوردهای{' '}
        <Ltr>offset 7</Ltr> تا <Ltr>10</Ltr> روی Leader و بخشی از Followerها
        هستند، اما چون همهٔ اعضای <Ltr>ISR</Ltr> آن‌ها را ندارند، هنوز commitشده
        به‌حساب نمی‌آیند. وقتی Broker 3 هم به <Ltr>LEO = 11</Ltr> برسد،{' '}
        <Ltr>HW</Ltr> به <Ltr>11</Ltr> می‌رود و Consumer <Ltr>offset 0..10</Ltr> را
        می‌بیند.
      </p>
      <p>
        توضیح تعاملی زیر همین محاسبه را گام‌به‌گام جلو می‌برد: Leader چند رکورد
        می‌نویسد، Followerها با سرعت‌های مختلف آن‌ها را می‌گیرند و می‌بینید{' '}
        <Ltr>HW</Ltr> فقط وقتی جلو می‌رود که کندترین عضو <Ltr>ISR</Ltr> هم رسیده
        باشد.
      </p>

      <LeoHwExplainer />

      <DeepDive title="چرا «HW = کمترین LEO» فقط یک مدل ذهنی است">
        <DeepDiveSection title="تعریف ساده‌شده چه چیزی را پنهان می‌کند؟">
          <p>
            رابطهٔ <Ltr>HW = min(LEO)</Ltr> برای فهم مقدماتی خوب است، اما تعریف
            کامل و عمومی پیاده‌سازی کافکا نیست. در واقعیت، <Ltr>HW</Ltr> یک مقدار{' '}
            <strong>یکتا برای هر پارتیشن</strong> است که Leader آن را تعیین می‌کند و
            Followerها آن را از پاسخ <Ltr>Fetch</Ltr> یاد می‌گیرند. هر Follower{' '}
            <Ltr>HW</Ltr> خودش را جدا نگه می‌دارد و آن را با Leader هم‌تراز می‌کند؛
            بنابراین لحظه‌ای ممکن است <Ltr>HW</Ltr> یک Follower کمی عقب‌تر از
            Leader باشد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="Leader Epoch و نقش آن">
          <p>
            کافکا علاوه بر <Ltr>offset</Ltr>، مفهوم <Ltr>Leader Epoch</Ltr> را هم
            نگه می‌دارد: یک شمارندهٔ نسل Leader که با هر تغییر Leader یکی بالا
            می‌رود. هنگام جانشینی، نسخه‌های عقب‌مانده با مقایسهٔ <Ltr>epoch</Ltr> و{' '}
            <Ltr>offset</Ltr> دقیقاً می‌فهمند کدام بخش از لاگشان معتبر است و از کجا
            باید شروع به کپی کنند. این سازوکار جلوی برخی ناسازگاری‌ها را می‌گیرد که
            مدل سادهٔ «کمترین <Ltr>LEO</Ltr>» نمی‌تواند توضیح دهد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="پس در عمل به چه چیزی تکیه کنیم؟">
          <p>
            برای استدلال عملی، همان قاعدهٔ «<Ltr>HW</Ltr> یعنی مرز دادهٔ قابل خواندن
            و commitشده، و تا وقتی کندترین عضو <Ltr>ISR</Ltr> نرسیده جلو نمی‌رود»
            کافی است. فقط نباید <Ltr>HW = min(LEO)</Ltr> را به‌عنوان قرارداد دقیق
            پیاده‌سازی یا فرمولی که همیشه و در هر لحظه صادق است تلقی کنید.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>ارتباط ISR، acks و min.insync.replicas</h2>
      <p>
        سه مفهوم را نباید با هم اشتباه گرفت. هر کدام به سؤال متفاوتی پاسخ می‌دهند:
      </p>
      <ul>
        <li>
          <strong><Ltr>acks=all</Ltr>:</strong> Producer برای گرفتن پاسخ موفق، منتظر
          تأیید چه کسانی می‌ماند؟ پاسخ: همهٔ اعضای <Ltr>ISR</Ltr> فعلی.
        </li>
        <li>
          <strong><Ltr>min.insync.replicas</Ltr>:</strong> حداقل اندازهٔ{' '}
          <Ltr>ISR</Ltr> برای اینکه Leader اصلاً نوشتن با <Ltr>acks=all</Ltr> را
          بپذیرد چقدر است؟
        </li>
        <li>
          <strong><Ltr>HW</Ltr>:</strong> کدام داده برای Consumer قابل مشاهده و
          «commitشده» محسوب می‌شود؟
        </li>
      </ul>
      <p>
        نکتهٔ کلیدی دربارهٔ <Ltr>acks=all</Ltr> این است که به معنی انتظار برای{' '}
        <strong>همهٔ اعضای <Ltr>ISR</Ltr> فعلی</strong> است، نه الزاماً همهٔ
        نسخه‌های تعریف‌شده در <Ltr>RF</Ltr>. اگر یک Follower از <Ltr>ISR</Ltr> خارج
        شده باشد، Producer دیگر منتظر تأیید آن نمی‌ماند؛ فقط منتظر اعضای باقی‌مانده
        در <Ltr>ISR</Ltr> است. (در کافکا <Ltr>acks=all</Ltr> با{' '}
        <Ltr>acks=-1</Ltr> یکی است.)
      </p>
      <p>
        <Ltr>min.insync.replicas</Ltr> یک کف است، نه یک سقف: اگر اندازهٔ{' '}
        <Ltr>ISR</Ltr> کمتر از این مقدار شود، Leader درخواست نوشتن با{' '}
        <Ltr>acks=all</Ltr> را رد می‌کند تا داده‌ای را بدون پشتیبان کافی تأیید
        نکند. جدول زیر رفتار را در چهار سناریو با <Ltr>RF=3</Ltr> نشان می‌دهد:
      </p>
      <table>
        <thead>
          <tr>
            <th>وضعیت</th>
            <th>min.insync.replicas</th>
            <th>نوشتن با acks=all</th>
            <th>معنای عملی</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>ISR = {'{1,2,3}'}</Ltr></td>
            <td><Ltr>2</Ltr></td>
            <td>پذیرفته می‌شود</td>
            <td>سه نسخه همگام‌اند؛ حاشیهٔ امنیت کامل.</td>
          </tr>
          <tr>
            <td><Ltr>ISR = {'{1,2}'}</Ltr></td>
            <td><Ltr>2</Ltr></td>
            <td>پذیرفته می‌شود</td>
            <td>یک نسخه عقب افتاده؛ هنوز به کف می‌رسیم.</td>
          </tr>
          <tr>
            <td><Ltr>ISR = {'{1}'}</Ltr></td>
            <td><Ltr>2</Ltr></td>
            <td>رد می‌شود</td>
            <td>خطای <Ltr>NOT_ENOUGH_REPLICAS</Ltr>؛ نوشتن متوقف می‌شود.</td>
          </tr>
          <tr>
            <td><Ltr>ISR = {'{1}'}</Ltr></td>
            <td><Ltr>1</Ltr></td>
            <td>پذیرفته می‌شود</td>
            <td>نوشتن ادامه دارد، اما فقط یک کپی وجود دارد.</td>
          </tr>
        </tbody>
      </table>
      <p>
        در دو ردیف آخر تفاوت مهم است. با <Ltr>min.insync.replicas=2</Ltr> و{' '}
        <Ltr>ISR</Ltr> تک‌عضوی، کافکا ترجیح می‌دهد نوشتن را متوقف کند تا داده‌ای را
        بدون پشتیبان تأیید نکند. اما با <Ltr>min.insync.replicas=1</Ltr> نوشتن ادامه
        پیدا می‌کند و <Ltr>HW</Ltr> تا <Ltr>LEO</Ltr> Leader جلو می‌رود؛ یعنی
        رکوردهای «commitشده» فقط یک کپی دارند و با مرگ Leader از بین می‌روند.
      </p>

      <h3>مثال عددی: تغییر ISR و اثرش بر نوشتن</h3>
      <p>
        همان تاپیک <Ltr>orders</Ltr> با <Ltr>RF=3</Ltr> و{' '}
        <Ltr>min.insync.replicas=2</Ltr> را در نظر بگیرید. روند را گام‌به‌گام
        دنبال کنید:
      </p>
      <ol>
        <li>
          شروع: <Ltr>ISR = {'{1,2,3}'}</Ltr>. نوشتن با <Ltr>acks=all</Ltr> پذیرفته
          می‌شود و Producer منتظر تأیید هر سه نسخه می‌ماند.
        </li>
        <li>
          Broker 3 کند می‌شود و بیش از <Ltr>30s</Ltr> به Leader نمی‌رسد؛ از{' '}
          <Ltr>ISR</Ltr> خارج می‌شود: <Ltr>ISR = {'{1,2}'}</Ltr>. اندازهٔ{' '}
          <Ltr>ISR</Ltr> هنوز <Ltr>2</Ltr> است، پس نوشتن با <Ltr>acks=all</Ltr>{' '}
          پذیرفته می‌شود؛ فقط حالا Producer منتظر تأیید Broker 1 و Broker 2 است.
        </li>
        <li>
          Broker 2 هم عقب می‌افتد و از <Ltr>ISR</Ltr> خارج می‌شود:{' '}
          <Ltr>ISR = {'{1}'}</Ltr>. حالا <Ltr>|ISR|</Ltr> کمتر از{' '}
          <Ltr>min.insync.replicas=2</Ltr> است، پس Leader درخواست‌های{' '}
          <Ltr>acks=all</Ltr> را با <Ltr>NOT_ENOUGH_REPLICAS</Ltr> رد می‌کند.
        </li>
        <li>
          Broker 3 دوباره از Leader کپی می‌گیرد و به انتهای لاگ می‌رسد؛ به{' '}
          <Ltr>ISR</Ltr> برمی‌گردد: <Ltr>ISR = {'{1,3}'}</Ltr>. اندازهٔ{' '}
          <Ltr>ISR</Ltr> دوباره به <Ltr>2</Ltr> می‌رسد و نوشتن از سر گرفته می‌شود.
        </li>
      </ol>
      <p>
        این مثال نشان می‌دهد که <Ltr>ISR</Ltr> پویاست و «تعداد نسخه‌های همگام» با
        «تعداد کل نسخه‌ها» فرق دارد. در گام سوم هیچ داده‌ای از دست نمی‌رود؛ فقط
        نوشتن موقتاً متوقف می‌شود. همین توقف عمدی است که جلوی تأیید دادهٔ بدون
        پشتیبان را می‌گیرد.
      </p>

      <h3>ACK موفق Producer با دیده‌شدن رکورد برای Consumer یکی نیست</h3>
      <p>
        گرفتن <Ltr>ack</Ltr> موفق یعنی رکورد روی همهٔ اعضای <Ltr>ISR</Ltr> نوشته
        شده است. دیده‌شدن رکورد برای Consumer یعنی <Ltr>HW</Ltr> از آن آفست عبور
        کرده است. این دو معمولاً با هم رخ می‌دهند، اما دو مفهوم جدا هستند: ممکن است
        Producer تأیید گرفته باشد در حالی که Consumer هنوز آن رکورد را نمی‌بیند
        (اگر <Ltr>HW</Ltr> هنوز جلو نرفته باشد)، یا رکوردی برای Consumer دیده شود
        که Producer هنوز در حال گرفتن تأیید نهایی است. برای درست‌فهمیدن دوام، باید
        هر دو را جدا در نظر بگیرید.
      </p>
      <p>
        دو خطای مرتبط را بشناسید. <Ltr>NOT_ENOUGH_REPLICAS</Ltr> وقتی برمی‌گردد که
        در لحظهٔ ارزیابی درخواست، اندازهٔ <Ltr>ISR</Ltr> کمتر از{' '}
        <Ltr>min.insync.replicas</Ltr> است؛ یعنی رکورد حتی روی Leader هم به‌عنوان
        نوشتهٔ موفق پذیرفته نمی‌شود. <Ltr>NOT_ENOUGH_REPLICAS_AFTER_APPEND</Ltr>{' '}
        وقتی برمی‌گردد که رکورد روی Leader نوشته شده، اما قبل از رسیدن به تعداد
        کافی تأیید، <Ltr>ISR</Ltr> به زیر کف افتاده است. تفاوت کلی این است که در
        حالت اول نوشتن از همان ابتدا رد می‌شود، اما در حالت دوم رکورد ممکن است روی
        Leader مانده باشد و وضعیتش نامطمئن شود.
      </p>
      <Callout variant="warning" title="از وعده‌های مطلق پرهیز کنید">
        جمله‌هایی مثل «با <Ltr>RF=3</Ltr> و <Ltr>min.insync.replicas=2</Ltr> هیچ
        داده‌ای از دست نمی‌رود» گمراه‌کننده‌اند. این ترکیب فقط در شرایط مشخصی (مثلاً
        خرابی هم‌زمان بیش از یک نسخه رخ ندهد و نوشتن‌ها با <Ltr>acks=all</Ltr> انجام
        شوند) دوام را بالا می‌برد. تضمین واقعی به فرض‌ها و سناریوی خرابی بستگی دارد.
      </Callout>
      <p>
        توضیح تعاملی زیر همین پیوند را نشان می‌دهد: وقتی <Ltr>min.insync.replicas=1</Ltr>{' '}
        باشد و <Ltr>ISR</Ltr> فقط Leader بماند، <Ltr>HW</Ltr> تا انتهای لاگ Leader
        جلو می‌رود و رکوردهای «commitشده» فقط یک کپی دارند؛ سپس همان لحظه یک بار
        دیگر با <Ltr>min.insync.replicas=2</Ltr> تکرار می‌شود تا تفاوت را کنار هم
        ببینید.
      </p>

      <HwDurabilityExplainer />

      <h2>خرابی Leader و Leader Election</h2>
      <p>
        وقتی Leader از دست می‌رود، کافکا باید سریع یک جانشین پیدا کند تا پارتیشن
        دوباره در دسترس شود. مسیر کلی چنین است:
      </p>
      <ol>
        <li>
          <strong>خرابی یا قطع ارتباط:</strong> بروکر Leader خاموش می‌شود یا
          ارتباطش با خوشه قطع می‌شود.
        </li>
        <li>
          <strong>تشخیص خرابی:</strong> Controller (در KRaft یکی از Controllerهای
          quorum) متوجه می‌شود که آن بروکر از دسترس خارج شده است.
        </li>
        <li>
          <strong>انتخاب Leader جدید:</strong> Controller از میان نسخه‌های واجد
          شرایط (اعضای <Ltr>ISR</Ltr>) یک Leader جدید انتخاب می‌کند.
        </li>
        <li>
          <strong>انتشار متادیتا:</strong> Leader جدید و فهرست به‌روزشدهٔ{' '}
          <Ltr>ISR</Ltr> در متادیتای خوشه منتشر می‌شود.
        </li>
        <li>
          <strong>اتصال مجدد کلاینت‌ها:</strong> Producerها و Consumerها متادیتای
          جدید را می‌گیرند و به Leader جدید وصل می‌شوند.
        </li>
        <li>
          <strong>همگام‌سازی نسخه‌های عقب‌مانده:</strong> نسخه‌هایی که از{' '}
          <Ltr>ISR</Ltr> خارج بودند، لاگ خود را با Leader جدید هم‌تراز می‌کنند و
          دوباره کپی می‌گیرند.
        </li>
      </ol>
      <p>
        نکتهٔ مهم این است که نسخه‌های خارج از <Ltr>ISR</Ltr> به‌طور خودکار Leader
        نمی‌شوند؛ چون ممکن است داده‌هایی را نداشته باشند که قبلاً commit شده‌اند.
        اگر هیچ نسخهٔ واجد شرایطی در <Ltr>ISR</Ltr> نمانده باشد، پارتیشن تا برگشت
        یک نسخه آفلاین می‌ماند، مگر اینکه آگاهانه اجازهٔ جانشینی نسخهٔ عقب‌مانده را
        بدهید؛ همان چیزی که در بخش بعدی به آن می‌رسیم.
      </p>
      <p>
        نسخه‌های عقب‌مانده پس از تغییر Leader، بخشی از لاگ خود را که با Leader جدید
        هم‌خوان نیست کنار می‌گذارند و از نقطهٔ درست دوباره کپی می‌کنند. جزئیات دقیق
        این هم‌ترازی به <Ltr>Leader Epoch</Ltr> و آفست‌ها بستگی دارد و بهتر است آن
        را ساده‌سازی نکنید؛ فقط بدانید که نسخهٔ عقب‌مانده «تا <Ltr>HW</Ltr> کوتاه
        می‌شود و بعد از Leader جدید پر می‌شود».
      </p>

      <DeepDive title="ترتیب دقیق انتخاب Leader چطور تعیین می‌شود؟">
        <DeepDiveSection title="Preferred Leader و ترتیب Replicas">
          <p>
            در پیاده‌سازی رایج، Controller معمولاً اولین نسخهٔ زندهٔ عضو{' '}
            <Ltr>ISR</Ltr> را بر اساس ترتیب فهرست <Ltr>Replicas</Ltr> (همان{' '}
            <Ltr>AR</Ltr>) انتخاب می‌کند و ترتیب اولیه را طوری می‌چیند که بار
            متعادل بماند؛ نسخهٔ اول هر پارتیشن <Ltr>Preferred Leader</Ltr> آن است.
            اما این یک <strong>جزئیات پیاده‌سازی</strong> است، نه یک قرارداد عمومی
            که روی آن تکیه کنید. رفتار دقیق به نسخه و وضعیت خوشه بستگی دارد و نباید
            آن را به‌عنوان قاعدهٔ قطعی «همیشه اولین عضو <Ltr>ISR</Ltr> در فهرست»
            جا زد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="چرا این ترتیب مهم است؟">
          <p>
            اگر ترتیب انتخاب را دستی یا با تنظیمات تغییر دهید، ممکن است بار خواندن و
            نوشتن روی برخی بروکرها بیشتر شود. ابزارهایی مثل{' '}
            <Ltr>kafka-leader-election.sh</Ltr> و مکانیزم{' '}
            <Ltr>auto.leader.rebalance.enable</Ltr> برای برگرداندن Leaderها به
            Preferred Leader به کار می‌روند. برای طراحی و عیب‌یابی، به‌جای حفظ کردن
            یک قاعدهٔ ساده، وضعیت واقعی <Ltr>ISR</Ltr> و توزیع Leaderها را از خروجی
            دستورها بخوانید.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h3>مثال عددی: خرابی Leader در دو وضعیت</h3>
      <p>
        همان پارتیشن با <Ltr>RF=3</Ltr> و سه بروکر 1، 2 و 3 را در نظر بگیرید. دو
        حالت را مقایسه می‌کنیم:
      </p>
      <p>
        <strong>حالت اول — دست‌کم یک نسخهٔ واجد شرایط در ISR باقی است:</strong>{' '}
        فرض کنید <Ltr>ISR = {'{1,2,3}'}</Ltr> و Broker 1 (Leader) از کار می‌افتد.
        Controller یکی از اعضای باقی‌ماندهٔ <Ltr>ISR</Ltr>، مثلاً Broker 2 را Leader
        جدید می‌کند. کلاینت‌ها به Broker 2 وصل می‌شوند و پارتیشن بدون از دست رفتن
        دادهٔ commitشده ادامه می‌دهد. این یک <strong>Leader Election عادی</strong>{' '}
        است.
      </p>
      <p>
        <strong>حالت دوم — هیچ نسخهٔ واجد شرایطی در ISR در دسترس نیست:</strong>{' '}
        فرض کنید <Ltr>ISR = {'{1}'}</Ltr> (فقط Leader) و Broker 1 هم از کار
        می‌افتد. تنها نسخهٔ باقی‌مانده Broker 3 است که خارج از <Ltr>ISR</Ltr> است و
        ممکن است داده‌های commitشدهٔ اخیر را نداشته باشد. در این حالت دو انتخاب
        دارید: صبر کنید تا یک نسخه برگردد و پارتیشن موقتاً آفلاین بماند، یا با{' '}
        <Ltr>unclean.leader.election.enable=true</Ltr> اجازه دهید Broker 3 Leader
        شود. گزینهٔ دوم همان <strong>Unclean Leader Election</strong> است که بخش بعدی
        به آن می‌پردازد.
      </p>

      <h2>Unclean Leader Election</h2>
      <p>
        <strong>Unclean Leader Election</strong> یعنی وقتی هیچ نسخهٔ همگامی برای
        جانشینی نیست، یک نسخهٔ خارج از <Ltr>ISR</Ltr> Leader شود. این کار
        دسترس‌پذیری را برمی‌گرداند، اما ممکن است رکوردهایی را که قبلاً commitشده
        بودند از بین ببرد، چون آن نسخه آن رکوردها را ندارد.
      </p>
      <p>
        سناریوی عددی را در نظر بگیرید: پارتیشنی با <Ltr>RF=3</Ltr>،{' '}
        <Ltr>ISR = {'{1}'}</Ltr> و Leader روی Broker 1. رکوردهای{' '}
        <Ltr>offset 10..12</Ltr> فقط روی Leader نوشته شده‌اند و هنوز به Broker 3
        نرسیده‌اند. حالا Broker 1 از کار می‌افتد و فقط Broker 3 (که خارج از{' '}
        <Ltr>ISR</Ltr> است) زنده می‌ماند.
      </p>
      <ul>
        <li>
          با <Ltr>unclean.leader.election.enable=false</Ltr> (پیش‌فرض): پارتیشن
          آفلاین می‌ماند تا یک نسخهٔ همگام برگردد. داده‌ای از دست نمی‌رود، اما
          نوشتن و خواندن تا آن زمان متوقف است.
        </li>
        <li>
          با <Ltr>unclean.leader.election.enable=true</Ltr>: Broker 3 Leader
          می‌شود. پارتیشن دوباره در دسترس است، اما رکوردهای{' '}
          <Ltr>offset 10..12</Ltr> که Broker 3 نداشت از بین می‌روند و Consumer
          دیگر آن‌ها را نمی‌بیند.
        </li>
      </ul>
      <p>
        مقدار پیش‌فرض این تنظیم در کافکای <Ltr>3.8</Ltr> برابر <Ltr>false</Ltr>{' '}
        است. یعنی کافکا به‌طور پیش‌فرض ترجیح می‌دهد دسترس‌پذیری را فدا کند تا داده
        از دست نرود. فعال‌کردن آن یک تصمیم آگاهانه است: وقتی دسترس‌پذیری برایتان از
        دوام چند رکورد مهم‌تر است، می‌توانید آن را برای تاپیک‌های خاص روشن کنید.
      </p>
      <Callout variant="danger" title="Unclean Election بدون ریسک نیست">
        فعال‌کردن <Ltr>unclean.leader.election.enable=true</Ltr> می‌تواند دادهٔ
        commitشده را از بین ببرد و حتی باعث ناسازگاری موقت شود. برای داده‌های مالی
        یا رخدادهایی که نباید گم شوند، این تنظیم را خاموش نگه دارید و به‌جایش روی
        سلامت <Ltr>ISR</Ltr> و پایش <Ltr>Under-Replicated</Ltr> تمرکز کنید.
      </Callout>

      <h2>acks=0 و acks=1</h2>
      <p>
        <Ltr>acks</Ltr> تعیین می‌کند Producer برای گرفتن پاسخ موفق چقدر صبر کند.
        سه حالت اصلی داریم:
      </p>
      <ul>
        <li>
          <strong><Ltr>acks=0</Ltr>:</strong> Producer درخواست را به Leader می‌فرستد
          اما منتظر هیچ پاسخی نمی‌ماند. این یعنی «ارسال کن و فراموش کن»، نه اینکه
          هیچ درخواستی به بروکر نمی‌رود. اگر بروکر درخواست را نپذیرد یا رکورد از
          بین برود، Producer خبردار نمی‌شود.
        </li>
        <li>
          <strong><Ltr>acks=1</Ltr>:</strong> Producer منتظر تأیید Leader می‌ماند،
          یعنی رکورد روی لاگ Leader نوشته شده است. اما منتظر کپی‌شدن روی Followerها
          نمی‌ماند.
        </li>
        <li>
          <strong><Ltr>acks=all</Ltr>:</strong> Producer منتظر تأیید همهٔ اعضای{' '}
          <Ltr>ISR</Ltr> فعلی می‌ماند (همان‌طور که در بخش قبل دیدیم).
        </li>
      </ul>
      <p>
        تفاوت <Ltr>acks=1</Ltr> و <Ltr>acks=all</Ltr> در دوام است. با{' '}
        <Ltr>acks=1</Ltr> اگر Leader بعد از تأیید و پیش از کپی‌شدن رکورد روی
        Followerها بمیرد، آن رکورد از بین می‌رود. با <Ltr>acks=all</Ltr> رکورد تا
        وقتی روی همهٔ اعضای <Ltr>ISR</Ltr> ننشسته تأیید نمی‌شود، پس چنین سناریویی
        کم‌تر پیش می‌آید.
      </p>
      <p>
        <Ltr>acks=0</Ltr> سریع‌ترین حالت است و هیچ تضمین دوامی ندارد؛ حتی معلوم نیست
        رکورد به Leader رسیده باشد. این حالت فقط وقتی معنا دارد که از دست رفتن
        رکورد برایتان قابل قبول باشد و تأخیر یا نرخ ارسال بسیار بالا اولویت داشته
        باشد، نه به‌عنوان یک توصیهٔ عمومی برای «داده‌های کم‌ارزش». پیش از انتخاب آن،
        دقیقاً مشخص کنید که گم‌شدن یک رکورد چه پیامدی دارد.
      </p>

      <h2>دستورات عملی و پایش Replication</h2>
      <p>
        برای دیدن وضعیت واقعی تکرار، سه دستور زیر کافی‌اند. همهٔ خروجی‌های نمونه
        «فرضی» هستند و صرفاً برای نشان‌دادن شکل خروجی آمده‌اند.
      </p>

      <h3>مشاهدهٔ Leader، Replicas و ISR</h3>
      <p>
        دستور <Ltr>kafka-topics.sh --describe</Ltr> برای هر پارتیشن Leader، فهرست
        همهٔ نسخه‌ها (<Ltr>Replicas</Ltr>) و نسخه‌های همگام (<Ltr>Isr</Ltr>) را نشان
        می‌دهد. مهم‌ترین کاری که باید بکنید مقایسهٔ این دو فهرست است: اگر{' '}
        <Ltr>Isr</Ltr> کوچک‌تر از <Ltr>Replicas</Ltr> باشد، آن پارتیشن
        <Ltr>Under-Replicated</Ltr> است و یک یا چند نسخه عقب افتاده‌اند.
      </p>
      <CodeBlock
        code={describeReplication}
        language="bash"
        filename="describe-replication.sh"
      />

      <h3>مشاهدهٔ پارتیشن‌های Under-Replicated</h3>
      <p>
        با افزودن <Ltr>--under-replicated-partitions</Ltr> فقط پارتیشن‌هایی نمایش
        داده می‌شوند که اندازهٔ <Ltr>ISR</Ltr> آن‌ها از <Ltr>RF</Ltr> کمتر است. این
        خروجی برای پایش سریع سلامت خوشه بسیار کاربردی است: هر خطی که اینجا ظاهر شود،
        یعنی نسخه‌ای عقب افتاده و باید بررسی شود.
      </p>
      <CodeBlock
        code={underReplicated}
        language="bash"
        filename="under-replicated.sh"
      />

      <h3>بررسی تنظیمات تاپیک، از جمله min.insync.replicas</h3>
      <p>
        دستور <Ltr>kafka-configs.sh --describe</Ltr> تنظیمات سطح تاپیک را نشان
        می‌دهد. به‌ویژه به مقدار <Ltr>min.insync.replicas</Ltr> توجه کنید؛ این همان
        کفی است که در بخش‌های قبل دیدیم. اگر این مقدار با انتظار شما (مثلاً{' '}
        <Ltr>2</Ltr>) فرق داشت، رفتار نوشتن با <Ltr>acks=all</Ltr> هم فرق می‌کند.
      </p>
      <CodeBlock
        code={describeTopicConfig}
        language="bash"
        filename="describe-topic-config.sh"
      />
      <Callout variant="tip" title="از خروجی چه چیزی را باید ببینید؟">
        در <Ltr>--describe</Ltr> به تفاوت <Ltr>Replicas</Ltr> و <Ltr>Isr</Ltr>{' '}
        نگاه کنید؛ در <Ltr>--under-replicated-partitions</Ltr> به وجود هر خطی توجه
        کنید (وجود خط یعنی مشکل)؛ و در <Ltr>kafka-configs.sh</Ltr> مقدار{' '}
        <Ltr>min.insync.replicas</Ltr> را با طراحی دوام خودتان تطبیق دهید.
      </Callout>

      <h2>اشتباه‌های رایج</h2>
      <Callout variant="danger" title="اشتباه گرفتن RF با تعداد نسخه‌های اضافه">
        <Ltr>RF=3</Ltr> یعنی سه نسخه در مجموع (یک Leader و دو Follower)، نه سه نسخهٔ
        اضافه روی سه نسخهٔ اصلی. تعداد کل نسخه‌ها برابر «تعداد پارتیشن ضربدر{' '}
        <Ltr>RF</Ltr>» است.
      </Callout>
      <Callout variant="warning" title="تصور اینکه همهٔ Followerها همیشه دقیقاً همگام‌اند">
        Followerها می‌توانند لحظه‌ای عقب بیفتند و حتی از <Ltr>ISR</Ltr> خارج شوند.
        همگامی یک وضعیت پیوسته است، نه یک واقعیت ثابت.
      </Callout>
      <Callout variant="warning" title="اشتباه گرفتن ISR با تمام Replicaها">
        <Ltr>ISR</Ltr> فقط زیرمجموعه‌ای از نسخه‌های همگام است، نه همهٔ{' '}
        <Ltr>Replicas</Ltr>. یک نسخه می‌تواند در <Ltr>Replicas</Ltr> باشد اما در{' '}
        <Ltr>ISR</Ltr> نباشد.
      </Callout>
      <Callout variant="danger" title="تصور اینکه acks=all یعنی تأیید همهٔ نسخه‌های RF">
        <Ltr>acks=all</Ltr> منتظر همهٔ اعضای <Ltr>ISR</Ltr> فعلی است، نه الزاماً
        همهٔ نسخه‌های تعریف‌شده در <Ltr>RF</Ltr>. نسخه‌ای که از <Ltr>ISR</Ltr> خارج
        شده در این انتظار شمرده نمی‌شود.
      </Callout>
      <Callout variant="warning" title="اشتباه گرفتن ACK با High Watermark">
        تأیید Producer یعنی رکورد روی اعضای <Ltr>ISR</Ltr> نوشته شده است. دیده‌شدن
        برای Consumer یعنی <Ltr>HW</Ltr> از آن آفست عبور کرده است. این دو مفهوم
        جدا هستند.
      </Callout>
      <Callout variant="warning" title="تصور اینکه min.insync.replicas برای هر نوع نوشتن لازم است">
        <Ltr>min.insync.replicas</Ltr> فقط وقتی معنا پیدا می‌کند که{' '}
        <Ltr>acks=all</Ltr> باشد. با <Ltr>acks=1</Ltr> یا <Ltr>acks=0</Ltr> این کف
        اعمال نمی‌شود و نوشتن می‌تواند حتی با <Ltr>ISR</Ltr> کوچک هم ادامه یابد.
      </Callout>
      <Callout variant="danger" title="تصور اینکه acks=0 هیچ درخواستی به Broker نمی‌فرستد">
        <Ltr>acks=0</Ltr> یعنی Producer منتظر پاسخ نمی‌ماند، نه اینکه درخواستی ارسال
        نمی‌کند. درخواست فرستاده می‌شود، اما Producer نتیجه را نمی‌بیند.
      </Callout>
      <Callout variant="danger" title="تصور اینکه Unclean Leader Election بدون ریسک است">
        Unclean Election دسترس‌پذیری را برمی‌گرداند، اما ممکن است دادهٔ commitشده را
        از بین ببرد. پیش‌فرض آن <Ltr>false</Ltr> است و فعال‌کردنش یک تصمیم آگاهانه
        با پذیرش ریسک است.
      </Callout>
      <Callout variant="warning" title="تصور اینکه Follower Fetching جایگزین افزایش پارتیشن‌هاست">
        <Ltr>Follower Fetching</Ltr> ترافیک خواندن را به نسخهٔ نزدیک‌تر می‌برد، اما
        ظرفیت خواندن یک پارتیشن را چند برابر نمی‌کند. برای بالا بردن ظرفیت، معمولاً
        باید پارتیشن‌ها و Consumerها را افزایش داد.
      </Callout>

      <h2>جمع‌بندی و ارتباط با درس بعدی</h2>
      <ul className="rounded-xl bg-slate-100 p-4 font-bold text-slate-800 dark:bg-slate-800/80 dark:text-slate-200">
        <li>
          هر پارتیشن یک Leader و چند Follower دارد؛ <Ltr>RF</Ltr> تعداد کل نسخه‌هاست
          (Leader + Followerها).
        </li>
        <li>
          Followerها با <Ltr>Fetch</Ltr> از Leader کپی می‌گیرند و کلاینت‌ها به‌طور
          پیش‌فرض با Leader کار می‌کنند.
        </li>
        <li>
          <Ltr>ISR</Ltr> نسخه‌های همگام است و با گذشتن{' '}
          <Ltr>replica.lag.time.max.ms</Ltr> کوچک می‌شود؛ نسخهٔ همگام‌شده دوباره
          برمی‌گردد.
        </li>
        <li>
          <Ltr>LEO</Ltr> آفست بعدی هر نسخه و <Ltr>HW</Ltr> مرز انحصاری دادهٔ قابل
          خواندن است؛ <Ltr>HW = 7</Ltr> یعنی <Ltr>offset 0..6</Ltr> قابل خواندن.
        </li>
        <li>
          <Ltr>acks=all</Ltr> منتظر اعضای <Ltr>ISR</Ltr> است و{' '}
          <Ltr>min.insync.replicas</Ltr> کف اندازهٔ <Ltr>ISR</Ltr> برای پذیرش
          نوشتن را تعیین می‌کند.
        </li>
        <li>
          مرگ Leader با انتخاب جانشین از <Ltr>ISR</Ltr> جبران می‌شود؛ Unclean
          Election دسترس‌پذیری می‌دهد اما ممکن است داده ببرد.
        </li>
      </ul>
      <p>
        حالا می‌دانیم داده روی چند نسخه چطور نگه داشته می‌شود و چه زمانی برای
        Consumer قابل خواندن است. در درس بعدی به سراغ <strong>Producer</strong>{' '}
        می‌رویم و مسیر یک رکورد را از فراخوانی <Ltr>send()</Ltr> تا رسیدنش به Leader
        دنبال می‌کنیم؛ از انتخاب پارتیشن و دسته‌بندی تا سطوح <Ltr>acks</Ltr> و
        رفتار در برابر خطا.
      </p>
    </>
  )
}
