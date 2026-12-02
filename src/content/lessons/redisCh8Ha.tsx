import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

export function RedisReplicationContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Replication</Ltr> یک کپی همیشه‌به‌روز از داده را روی نود دیگر
        نگه می‌دارد. کاربردش دو چیز است: افزایش ظرفیت خواندن و آماده بودن
        جایگزین هنگام خرابی master.
      </p>

      <h2>راه‌اندازی replica</h2>
      <CodeBlock
        language="bash"
        code={`# روی نود replica
REPLICAOF 10.0.0.1 6379

INFO replication
role:slave
master_host:10.0.0.1
master_link_status:up
slave_read_only:1`}
      />

      <h2>full resync و partial resync</h2>
      <p>
        بار اول، replica یک <Ltr>full resync</Ltr> می‌گیرد: master یک snapshot
        می‌سازد و آن را می‌فرستد. بعد از آن، تغییرات به‌صورت جریانی
        (<Ltr> partial resync</Ltr>) منتقل می‌شوند.
      </p>

      <h2>replication backlog</h2>
      <p>
        master یک بافر حلقه‌ای از تغییرات اخیر نگه می‌دارد. اگر ارتباط کوتاه
        قطع شود، replica با <Ltr>PSYNC</Ltr> می‌پرسد «از فلان offset ادامه
        بده» و اگر داخل backlog باشد، نیازی به full resync نیست.
      </p>
      <CodeBlock
        language="text"
        filename="redis.conf"
        code={`repl-backlog-size 16mb
repl-backlog-ttl 3600
repl-diskless-sync yes`}
      />

      <Callout variant="info" title="read replica، رفع فشار">
        <p>
          می‌توانید خواندن‌های سنگین را به replica بفرستید، اما حواستان باشد
          که replication غیرهمگام است و replica ممکن است کمی عقب‌تر باشد.
          خواندن داده حساس به تازگی را از master انجام دهید.
        </p>
      </Callout>

      <Callout variant="danger" title="replica جایگزین پشتیبان نیست">
        <p>
          اگر داده‌ای به‌اشتباه روی master حذف شود، همان حذف به replica هم
          می‌رسد. نسخه‌پشتیبان جداگانه هم لازم است.
        </p>
      </Callout>
    </>
  )
}

export function RedisSentinelContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Replication</Ltr> به‌تنهایی جایگزین خودکار ندارد؛ اگر master
        بمیرد، کسی replica را ارتقا نمی‌دهد. <Ltr>Sentinel</Ltr> این کار را
        انجام می‌دهد: پایش، تشخیص خرابی و failover.
      </p>

      <h2>وظایف Sentinel</h2>
      <ul>
        <li>پایش مداوم master و replicaها با پینگ.</li>
        <li>تشخیص خرابی عینی (<Ltr>sdown</Ltr>) و تأیید عینی (<Ltr>odown</Ltr>).</li>
        <li>انتخاب replica مناسب و ارتقای آن به master.</li>
        <li>اطلاع دادن به کلاینت‌ها و بازپیکربندی replicaها.</li>
      </ul>

      <h2>پیکربندی نمونه</h2>
      <CodeBlock
        language="text"
        filename="sentinel.conf"
        code={`port 26379
sentinel monitor mymaster 10.0.0.1 6379 2
sentinel down-after-milliseconds mymaster 5000
sentinel failover-timeout mymaster 60000
sentinel parallel-syncs mymaster 1`}
      />
      <p>
        عدد <Ltr>2</Ltr> همان <Ltr>quorum</Ltr> است: حداقل تعداد Sentinelهایی
        که باید توافق کنند master از کار افتاده، پیش از شروع failover.
      </p>

      <h2>Quorum چگونه کار می‌کند؟</h2>
      <p>
        هر Sentinel مستقلاً master را پینگ می‌کند. وقتی مهلت تمام شد، وضعیت را
        <Ltr> sdown</Ltr> علامت می‌زند. اگر تعداد کافی (quorum) به
        <Ltr> sdown</Ltr> رسیدند، <Ltr>odown</Ltr> اعلام می‌شود و یکی از
        Sentinelها که اکثریت را می‌گیرد، فرایند ارتقا را رهبری می‌کند.
      </p>

      <Callout variant="warning" title="تعداد Sentinel باید فرد باشد">
        <p>
          حداقل سه Sentinel در سه ماشین جدا مستقر کنید. با تعداد زوج یا همه
          روی یک ماشین، quorum و تحمل شکست معنای واقعی ندارد.
        </p>
      </Callout>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          کلاینت‌هایی که مستقیم به آدرس master وصل می‌شوند. بعد از failover،
          این آدرس عوض شده و کلاینت باید از طریق Sentinel سرویس master را
          کشف کند.
        </p>
      </Callout>
    </>
  )
}

export function RedisClusterContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Cluster</Ltr> راه تقسیم داده بین چند نود است. کل فضای کلید به
        <Ltr> 16384</Ltr> اسلات تقسیم می‌شود و هر نود بخشی از اسلات‌ها را
        مالک می‌شود.
      </p>

      <h2>محاسبه اسلات هر کلید</h2>
      <p>
        برای هر کلید، یک CRC16 حساب می‌شود و باقی‌مانده تقسیم بر ۱۶۳۸۴، شماره
        اسلات را می‌دهد. کلیدهای ثابت همیشه به یک اسلات می‌روند، پس در کلاینت
        همیشه مقصد مشخص است.
      </p>
      <CodeBlock
        language="bash"
        code={`CLUSTER KEYSLOT user:42
(integer) 12027

CLUSTER SLOTS
CLUSTER INFO`}
      />

      <h2>سه نود در برابر سه نود با replica</h2>
      <p>
        حداقل خوشه سه master می‌خواهد تا quorum داشته باشد. در محیط واقعی، هر
        master یک replica هم دارد؛ یعنی شش نود. خرابی یک master باعث ارتقای
        replicaاش می‌شود.
      </p>

      <Callout variant="info" title="قاعده ۱۶۳۸۴">
        <p>
          عدد <Ltr>16384</Ltr> برای این انتخاب شده که پیام‌های gossip بین
          نودها (شامل bitmap اسلات‌ها) کوچک بمانند. این عدد را عوض نکنید.
        </p>
      </Callout>

      <Callout variant="warning" title="کلاینت باید Cluster-aware باشد">
        <p>
          اگر کلاینت با دستور به کلیدی بزند که اسلاتش دور نیست (مثلاً نود
          دیگری صاحبش است)، پاسخ <Ltr>MOVED</Ltr> می‌گیرد. کلاینت باید این را
          مدیریت کند و به نود درست هدایت شود.
        </p>
      </Callout>
    </>
  )
}

export function RedisClusterReshardingContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        بزرگ شدن خوشه یعنی افزودن نود و جابه‌جایی اسلات‌ها. جابه‌جایی زنده که
        کلیدها بین نودها منتقل می‌شوند، <Ltr>resharding</Ltr> نام دارد.
      </p>

      <h2>مراحل خلاصه</h2>
      <ol>
        <li>نود جدید را با <Ltr>CLUSTER MEET</Ltr> به خوشه معرفی کنید.</li>
        <li>نود را به‌عنوان master خالی بپذیرید یا replica یک master کنید.</li>
        <li>مقداری از اسلات‌ها را از نودهای موجود به نود جدید منتقل کنید.</li>
      </ol>
      <CodeBlock
        language="bash"
        code={`redis-cli --cluster add-node 10.0.0.9:6379 10.0.0.1:6379
redis-cli --cluster reshard 10.0.0.1:6379
# تعداد اسلات و نود مبدأ و مقصد را می‌پرسد`}
      />

      <h2>رصد مهاجرت</h2>
      <CodeBlock
        language="bash"
        code={`CLUSTER SETSLOT <slot> MIGRATING <target-node-id>
CLUSTER SETSLOT <slot> IMPORTING <source-node-id>
MIGRATE 10.0.0.9 6379 "" 0 5000 KEYS key1 key2
CLUSTER SETSLOT <slot> NODE <target-node-id>`}
      />
      <p>
        در حین مهاجرت، اگر کلید در حال جابه‌جایی باشد ممکن است پاسخ
        <Ltr>ASK</Ltr> بگیرید؛ <Ltr>MOVED</Ltr> یعنی مقصد نهایی و
        <Ltr> ASK</Ltr> یعنی فقط همین یک دستور را از نود هدف بگیر.
      </p>

      <Callout variant="warning" title="در ساعت شلوغی انجام ندهید">
        <p>
          مهاجرت کلیدها I/O و شبکه مصرف می‌کند. این کار را در بازه کم‌بار
          انجام دهید و بعد از هر مرحله با <Ltr>CLUSTER INFO</Ltr> و
          <Ltr> CLUSTER NODES</Ltr> وضعیت را ببینید.
        </p>
      </Callout>

      <Callout variant="tip" title="بررسی خوشه">
        <p>
          <Ltr>redis-cli --cluster check</Ltr> یک تصویر کامل از توزیع اسلات‌ها
          و ناسازگاری‌ها می‌دهد. قبل و بعد از تغییرات آن را اجرا کنید.
        </p>
      </Callout>
    </>
  )
}

export function RedisClusterFailoverContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        در خوشه هم هر master می‌تواند بمیرد. نودهای زنده با رأی‌گیری تصمیم
        می‌گیرند و یکی از replicaهای سالم را به master جدید ارتقا می‌دهند.
      </p>

      <h2>وضعیت خوشه</h2>
      <CodeBlock
        language="bash"
        code={`CLUSTER INFO
cluster_state:ok
cluster_slots_assigned:16384
cluster_known_nodes:6
cluster_size:3

CLUSTER NODES`}
      />
      <p>
        اگر <Ltr>cluster_state</Ltr> به <Ltr>fail</Ltr> برود، خوشه تا زمانی که
        اسلات‌ها دوباره پر نشوند دستورها را رد می‌کند. این یعنی از دست دادن یک
        master بدون replica می‌تواند بخشی از فضای کلید را از کار بیندازد.
      </p>

      <h2>حالت‌های خطا</h2>
      <table>
        <thead>
          <tr>
            <th>حالت</th>
            <th>معنا</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>fail?</Ltr></td>
            <td>یک نود مشکوک به خرابی است، ولی تأیید نشده</td>
          </tr>
          <tr>
            <td><Ltr>fail</Ltr></td>
            <td>اکثریت نودها خرابی را تأیید کرده‌اند</td>
          </tr>
          <tr>
            <td><Ltr>cluster_state:fail</Ltr></td>
            <td>خوشه به‌دلیل اسلات‌های پوشش‌نداده در دسترس نیست</td>
          </tr>
        </tbody>
      </table>

      <Callout variant="warning" title="replica را جدی بگیرید">
        <p>
          خوشه‌ای که برای هر master یک replica دارد، در برابر خرابی تک‌نود
          مقاوم است. بدون replica، از دست دادن یک master یعنی از دست دادن آن
          اسلات‌ها.
        </p>
      </Callout>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          اضافه کردن نود برای ظرفیت، بدون replica. در این حالت، یک خرابی کوچک
          می‌تواند بخشی از داده را کاملاً از دسترس خارج کند.
        </p>
      </Callout>
    </>
  )
}

export function RedisClusterLimitsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Cluster</Ltr> محدودیت‌های مهمی دارد که اگر از قبل ندانید، به
        طراحی‌های شکست‌خورده می‌رسید. مهم‌ترینشان، دستورهای چندکلیدی است.
      </p>

      <h2>دستورهای چندکلیدی</h2>
      <p>
        در خوشه، هر دستور فقط وقتی کار می‌کند که همه کلیدهایش در یک اسلات
        باشند. دستورهایی مثل <Ltr>MGET</Ltr> یا <Ltr>SINTER</Ltr> روی کلیدهای
        مختلف، خطای <Ltr>CROSSSLOT</Ltr> می‌دهند.
      </p>
      <CodeBlock
        language="bash"
        code={`MGET user:1:name user:2:name
(error) CROSSSLOT Keys in request don't hash to the same slot`}
      />

      <h2>راه‌حل: hash tag</h2>
      <p>
        اگر بخشی از کلید را داخل آکولاد بگذارید، فقط همان بخش در محاسبه اسلات
        به کار می‌رود. پس همه کلیدهای یک موجودیت، به یک اسلات می‌روند.
      </p>
      <CodeBlock
        language="bash"
        code={`MGET {user:1}:name {user:1}:email
CLUSTER KEYSLOT {user:1}:name
CLUSTER KEYSLOT {user:1}:email
# هر دو اسلات یکسان`}
      />

      <Callout variant="warning" title="hash tag را زیاده‌روی نکنید">
        <p>
          اگر همه‌چیز را با یک tag یکسان بسازید، عملاً همه داده به یک اسلات و
          یک نود می‌رود و شاردینگ بی‌اثر می‌شود. tag را در سطح یک موجودیت یا
          یک گروه کاری بیرود.
        </p>
      </Callout>

      <Callout variant="info" title="محدودیت‌های دیگر">
        <p>
          در خوشه، دیتابیس‌های شماره‌دار (<Ltr>SELECT</Ltr>) پشتیبانی نمی‌شوند و
          کلاینت باید همه‌چیز را در دیتابیس صفر نگه دارد. همچنین
          <Ltr> pub/sub</Ltr> بین نودها پخش می‌شود.
        </p>
      </Callout>
    </>
  )
}

export function RedisTopologyChoiceContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        سه معماری اصلی <Ltr>Redis</Ltr> داریم. انتخاب درست به حجم داده،
        نیاز به دسترس‌پذیری و پیچیدگی‌های قابل تحمل بستگی دارد.
      </p>

      <h2>مقایسه معماری‌ها</h2>
      <table>
        <thead>
          <tr>
            <th>معماری</th>
            <th>دسترس‌پذیری</th>
            <th>مقیاس داده</th>
            <th>پیچیدگی</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>Standalone</Ltr></td>
            <td>ندارد</td>
            <td>یک سرور</td>
            <td>کم</td>
          </tr>
          <tr>
            <td><Ltr>Sentinel</Ltr></td>
            <td>failover خودکار</td>
            <td>یک master + replica</td>
            <td>متوسط</td>
          </tr>
          <tr>
            <td><Ltr>Cluster</Ltr></td>
            <td>failover + شاردینگ</td>
            <td>چند برابر یک سرور</td>
            <td>زیاد</td>
          </tr>
        </tbody>
      </table>

      <h2>چطور انتخاب کنیم؟</h2>
      <ul>
        <li>داده در یک سرور جا می‌شود و از دست رفتن چند ثانیه تحمل می‌شود: <Ltr>Sentinel</Ltr>.</li>
        <li>نوشتن از ظرفیت یک سرور گذشته یا داده زیاد است: <Ltr>Cluster</Ltr>.</li>
        <li>توسعه محلی یا کش غیرحیاتی: <Ltr>Standalone</Ltr>.</li>
      </ul>

      <Callout variant="tip" title="از ساده شروع کنید">
        <p>
          بیشتر تیم‌ها با <Ltr>Sentinel</Ltr> شروع می‌کنند و فقط وقتی به سقف
          یک سرور رسیدند، سراغ <Ltr>Cluster</Ltr> می‌روند. <Ltr>Cluster</Ltr>
          پیچیدگی عملیاتی قابل توجهی دارد.
        </p>
      </Callout>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          رفتن مستقیم سراغ <Ltr>Cluster</Ltr> برای داده‌ای که روی یک سرور هم
          جا می‌شود. این کار فقط پیچیدگی اضافه می‌کند، بدون اینکه ارزشی بدهد.
        </p>
      </Callout>
    </>
  )
}
