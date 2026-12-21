import type { Course, CourseSectionInput } from './types'

const redisSectionsInput: CourseSectionInput[] = [
  {
    id: 'redis-intro',
    title: 'آشنایی با Redis',
    description:
      'Redis چیست، چه مشکلی را حل می‌کند، چرا این‌قدر سریع است و چگونه آن را نصب، اجرا و پیکربندی کنیم.',
    lessons: [
      {
        id: 'redis-what-is',
        slug: 'redis-what-is',
        title: 'Redis چیست و چه مشکلی را حل می‌کند؟',
        description:
          'Redis به زبان ساده: یک ساختار داده درون حافظه، چرا وجودش لازم است و چه جای خالی‌ای در معماری برنامه پر می‌کند.',
        readingTime: 5,
        sectionId: 'redis-intro',
        status: 'published',
      },
      {
        id: 'redis-architecture',
        slug: 'redis-architecture',
        title: 'تاریخچه، معماری تک‌نخی و چرا Redis سریع است',
        description:
          'از پروژه‌ای شخصی تا استاندارد کش؛ نقش مدل تک‌نخی، I/O غیرمسدودکننده و حافظه در سرعت Redis.',
        readingTime: 8,
        sectionId: 'redis-intro',
        status: 'published',
      },
      {
        id: 'redis-use-cases',
        slug: 'redis-use-cases',
        title: 'موارد استفاده: کش، سشن، صف، شمارنده، Rate Limiting و Leaderboard',
        description:
          'شش کاربرد پرتکرار Redis با مثال ملموس و اینکه هرکدام به کدام ساختمان داده تکیه می‌کند.',
        readingTime: 8,
        sectionId: 'redis-intro',
        status: 'published',
      },
      {
        id: 'redis-vs-memcached',
        slug: 'redis-vs-memcached',
        title: 'Redis در برابر Memcached و دیتابیس‌های سنتی',
        description:
          'کجا Redis برنده است، کجا Memcached کافی است و چرا Redis جایگزین دیتابیس اصلی نیست.',
        readingTime: 8,
        sectionId: 'redis-intro',
        status: 'published',
      },
      {
        id: 'redis-install',
        slug: 'redis-install',
        title: 'نصب و اجرا: باینری، Docker، Kubernetes و redis-cli',
        description:
          'راه‌اندازی Redis روی سیستم محلی و کانتینر، و اولین دستورها در redis-cli.',
        readingTime: 8,
        sectionId: 'redis-intro',
        status: 'published',
      },
      {
        id: 'redis-config',
        slug: 'redis-config',
        title: 'فایل redis.conf و دستورهای CONFIG GET/SET',
        description:
          'ساختار فایل پیکربندی، پارامترهای مهم و تغییر تنظیمات در زمان اجرا با CONFIG.',
        readingTime: 10,
        sectionId: 'redis-intro',
        status: 'published',
      },
    ],
  },
  {
    id: 'redis-data-structures',
    title: 'ساختمان‌داده‌های پایه',
    description:
      'Keys، Strings، Lists، Hashes، Sets و Sorted Sets؛ و اینکه برای هر مسئله کدام ساختمان داده را انتخاب کنیم.',
    lessons: [
      {
        id: 'redis-keys',
        slug: 'redis-keys',
        title: 'Keys: نام‌گذاری، EXPIRE/TTL و SCAN در برابر KEYS',
        description:
          'قواعد نام‌گذاری کلید، انقضای خودکار و چرا KEYS در production خطرناک است.',
        readingTime: 8,
        sectionId: 'redis-data-structures',
        status: 'published',
      },
      {
        id: 'redis-strings',
        slug: 'redis-strings',
        title: 'Strings: SET/GET، INCR، SETNX، MSET و عملیات بیتی',
        description:
          'پرکاربردترین نوع داده Redis؛ از شمارنده اتمی تا ذخیره مقدار باینری و عملیات bitwise.',
        readingTime: 9,
        sectionId: 'redis-data-structures',
        status: 'published',
      },
      {
        id: 'redis-lists',
        slug: 'redis-lists',
        title: 'Lists: صف و پشته، LPUSH/RPOP و BLPOP',
        description:
          'ساخت صف و پشته با Lists، انتظار Worker با BLPOP و نگهداری آخرین اعضا با LTRIM.',
        readingTime: 9,
        sectionId: 'redis-data-structures',
        status: 'published',
      },
      {
        id: 'redis-hashes',
        slug: 'redis-hashes',
        title: 'Hashes: ذخیره آبجکت و فیلدها',
        description:
          'ذخیره یک آبجکت با چند فیلد در یک کلید، به‌روزرسانی فیلد به‌تنهایی و مزایای حافظه‌ای.',
        readingTime: 12,
        sectionId: 'redis-data-structures',
        status: 'published',
      },
      {
        id: 'redis-sets',
        slug: 'redis-sets',
        title: 'Sets: عضویت، اشتراک و اجتماع',
        description:
          'مجموعه‌های بدون تکرار و کاربردشان در تگ‌ها، دنبال‌کننده‌ها و محاسبه هم‌پوشانی.',
        readingTime: 12,
        sectionId: 'redis-data-structures',
        status: 'published',
      },
      {
        id: 'redis-sorted-sets',
        slug: 'redis-sorted-sets',
        title: 'Sorted Sets: امتیازدهی، رتبه‌بندی و پنجره زمانی',
        description:
          'ترکیب عضویت یکتا و امتیاز مرتب‌شده؛ قلب leaderboard و جست‌وجوی بازه‌ای.',
        readingTime: 18,
        sectionId: 'redis-data-structures',
        status: 'published',
      },
      {
        id: 'redis-choosing-structure',
        slug: 'redis-choosing-structure',
        title: 'انتخاب ساختمان‌داده مناسب برای هر مسئله',
        description:
          'از الگوی دسترسی شروع کن: String، Hash، List، Set یا Sorted Set؟ راهنمای انتخاب با مثال‌های واقعی.',
        readingTime: 12,
        sectionId: 'redis-data-structures',
        status: 'published',
      },
    ],
  },
  {
    id: 'redis-advanced-structures',
    title: 'ساختمان‌داده‌های پیشرفته',
    description:
      'Streams، Pub/Sub، Bitmaps، HyperLogLog، Geospatial، فیلترهای احتمالاتی و ماژول‌های Redis Stack.',
    lessons: [
      {
        id: 'redis-streams',
        slug: 'redis-streams',
        title: 'Redis Streams: XADD، XREAD و Consumer Group',
        description:
          'ثبت رویداد با XADD، خواندن با XREAD، تقسیم کار با Consumer Group، مدیریت حافظه و کوتاه‌سازی با MAXLEN/MINID و مقایسه با List، Pub/Sub، Kafka و RabbitMQ.',
        readingTime: 12,
        sectionId: 'redis-advanced-structures',
        status: 'published',
      },
      {
        id: 'redis-pubsub',
        slug: 'redis-pubsub',
        title: 'Pub/Sub و محدودیت‌های آن',
        description:
          'انتشار و اشتراک پیام در لحظه، تحویل at-most-once و اینکه چرا پیام مشترک آفلاین از دست می‌رود.',
        readingTime: 10,
        sectionId: 'redis-advanced-structures',
        status: 'published',
      },
      {
        id: 'redis-bitmaps',
        slug: 'redis-bitmaps',
        title: 'Bitmaps و BitField',
        description:
          'ذخیره وضعیت بولی در بیت‌ها، شمارش با BITCOUNT، ترکیب روزها با BITOP و شمارنده‌های BitField با مدیریت سرریز.',
        readingTime: 14,
        sectionId: 'redis-advanced-structures',
        status: 'published',
      },
      {
        id: 'redis-hyperloglog',
        slug: 'redis-hyperloglog',
        title: 'HyperLogLog: شمارش تقریبی یکتاها',
        description:
          'شمارش میلیون‌ها آیتم یکتا با چند کیلوبایت حافظه و خطای قابل‌قبول.',
        readingTime: 8,
        sectionId: 'redis-advanced-structures',
        status: 'published',
      },
      {
        id: 'redis-geospatial',
        slug: 'redis-geospatial',
        title: 'Geospatial: جست‌وجوی مکانی',
        description:
          'ذخیره مختصات و پرس‌وجوی «چه چیزی نزدیک من است» با GEOADD و GEOSEARCH، همراه با محدودیت‌های فاصله خط مستقیم.',
        readingTime: 12,
        sectionId: 'redis-advanced-structures',
        status: 'published',
      },
      {
        id: 'redis-probabilistic',
        slug: 'redis-probabilistic',
        title: 'Bloom و Cuckoo Filter و ماژول‌های Redis Stack',
        description:
          'پاسخ سریع «آیا وجود دارد؟» با حافظه کم و معرفی ماژول‌های Redis Stack.',
        readingTime: 9,
        sectionId: 'redis-advanced-structures',
        status: 'published',
      },
      {
        id: 'redis-json-search',
        slug: 'redis-json-search',
        title: 'JSON و Search (در حد معرفی)',
        description:
          'ذخیره سند JSON و جست‌وجوی ثانویه روی آن با ماژول‌های RedisJSON و RediSearch.',
        readingTime: 8,
        sectionId: 'redis-advanced-structures',
        status: 'published',
      },
    ],
  },
  {
    id: 'redis-transactions',
    title: 'تراکنش‌ها، اسکریپت و Pipeline',
    description:
      'MULTI/EXEC، WATCH، Pipelining، اسکریپت Lua، Redis Functions و قفل توزیع‌شده.',
    lessons: [
      {
        id: 'redis-multi-exec',
        slug: 'redis-multi-exec',
        title: 'MULTI/EXEC/DISCARD و محدودیت‌های تراکنش در Redis',
        description:
          'اجرای گروهی دستورها، رفتار در برابر خطا و اینکه چرا تراکنش Redis مثل دیتابیس رابطه‌ای نیست.',
        readingTime: 9,
        sectionId: 'redis-transactions',
        status: 'published',
      },
      {
        id: 'redis-watch',
        slug: 'redis-watch',
        title: 'WATCH و Optimistic Locking',
        description:
          'قفل خوش‌بینانه بدون نگه‌داشتن قفل؛ چطور تغییر هم‌زمان را تشخیص دهیم و دوباره تلاش کنیم.',
        readingTime: 9,
        sectionId: 'redis-transactions',
        status: 'published',
      },
      {
        id: 'redis-pipelining',
        slug: 'redis-pipelining',
        title: 'Pipelining و کاهش RTT',
        description:
          'چرا ارسال دسته‌ای دستورها شبکه را نجات می‌دهد و تفاوتش با MULTI چیست.',
        readingTime: 8,
        sectionId: 'redis-transactions',
        status: 'published',
      },
      {
        id: 'redis-lua',
        slug: 'redis-lua',
        title: 'اسکریپت Lua با EVAL و EVALSHA',
        description:
          'اجرای اتمی منطق چندمرحله‌ای سمت سرور و کش کردن اسکریپت با EVALSHA.',
        readingTime: 10,
        sectionId: 'redis-transactions',
        status: 'published',
      },
      {
        id: 'redis-functions',
        slug: 'redis-functions',
        title: 'Redis Functions',
        description:
          'نسل جدید اسکریپت‌نویسی: کتابخانه‌های ماندگار، مدیریت نسخه و تفاوت با EVAL.',
        readingTime: 8,
        sectionId: 'redis-transactions',
        status: 'published',
      },
      {
        id: 'redis-distributed-lock',
        slug: 'redis-distributed-lock',
        title: 'الگوی Distributed Lock و بحث Redlock',
        description:
          'قفل با SET NX EX، آزادسازی امن و اینکه Redlock در چه شرایطی قابل اعتماد است.',
        readingTime: 11,
        sectionId: 'redis-transactions',
        status: 'published',
      },
    ],
  },
  {
    id: 'redis-patterns',
    title: 'الگوهای کاربردی',
    description:
      'الگوهای کش، مشکلات کش، مدیریت سشن، Rate Limiter، صف کار و leaderboard لحظه‌ای.',
    lessons: [
      {
        id: 'redis-cache-patterns',
        slug: 'redis-cache-patterns',
        title: 'الگوهای کش: Cache-Aside، Write-Through و Write-Behind',
        description:
          'سه الگوی اصلی پر کردن و به‌روزرسانی کش و هزینه و مزیت هرکدام.',
        readingTime: 9,
        sectionId: 'redis-patterns',
        status: 'published',
      },
      {
        id: 'redis-cache-problems',
        slug: 'redis-cache-problems',
        title: 'مشکلات کش: Stampede، Penetration و Avalanche',
        description:
          'سه سناریوی آشنای خرابی کش، نشانه‌هایشان و راهکارهای عملی مهار آن‌ها.',
        readingTime: 10,
        sectionId: 'redis-patterns',
        status: 'published',
      },
      {
        id: 'redis-sessions',
        slug: 'redis-sessions',
        title: 'مدیریت سشن',
        description:
          'ذخیره سشن کاربر با TTL، سشن چنددستگاهی و logout امن.',
        readingTime: 8,
        sectionId: 'redis-patterns',
        status: 'published',
      },
      {
        id: 'redis-rate-limiter',
        slug: 'redis-rate-limiter',
        title: 'Rate Limiter: Fixed Window، Sliding Window و Token Bucket',
        description:
          'پیاده‌سازی محدودکننده نرخ با Redis و مقایسه دقت و هزینه هر الگوریتم.',
        readingTime: 11,
        sectionId: 'redis-patterns',
        status: 'published',
      },
      {
        id: 'redis-job-queue',
        slug: 'redis-job-queue',
        title: 'صف کار (Job Queue) و Delayed Queue',
        description:
          'صف کار قابل‌اعتماد با Lists و Sorted Sets، و اجرای کار در آینده.',
        readingTime: 10,
        sectionId: 'redis-patterns',
        status: 'published',
      },
      {
        id: 'redis-leaderboard',
        slug: 'redis-leaderboard',
        title: 'Leaderboard و رتبه‌بندی لحظه‌ای',
        description:
          'ساخت جدول امتیاز زنده با Sorted Sets و پرس‌وجوی رتبه و همسایه‌ها.',
        readingTime: 9,
        sectionId: 'redis-patterns',
        status: 'published',
      },
    ],
  },
  {
    id: 'redis-persistence',
    title: 'پایداری داده',
    description:
      'RDB، AOF، ترکیب آن‌ها، بازیابی و انتخاب استراتژی مناسب برای هر نوع بار کاری.',
    lessons: [
      {
        id: 'redis-persistence-why',
        slug: 'redis-persistence-why',
        title: 'چرا Redis حافظه‌محور است و داده چگونه از بین می‌رود',
        description:
          'مدل حافظه، تفاوت کش و منبع حقیقت و اینکه بدون پایداری چه چیزی را از دست می‌دهیم.',
        readingTime: 8,
        sectionId: 'redis-persistence',
        status: 'published',
      },
      {
        id: 'redis-rdb',
        slug: 'redis-rdb',
        title: 'RDB: Snapshot و BGSAVE',
        description:
          'عکس فوری از کل داده، هزینه fork و اینکه چرا RDB به‌تنهایی کافی نیست.',
        readingTime: 9,
        sectionId: 'redis-persistence',
        status: 'published',
      },
      {
        id: 'redis-aof',
        slug: 'redis-aof',
        title: 'AOF: حالت‌های fsync و AOF Rewrite',
        description:
          'ثبت هر دستور نوشتن، سه حالت fsync و کنترل رشد فایل با rewrite.',
        readingTime: 10,
        sectionId: 'redis-persistence',
        status: 'published',
      },
      {
        id: 'redis-rdb-aof',
        slug: 'redis-rdb-aof',
        title: 'ترکیب RDB و AOF (Multi-Part AOF)',
        description:
          'چرا Redis ۷ هر دو را کنار هم نگه می‌دارد و بازیابی از ترکیب آن‌ها چگونه کار می‌کند.',
        readingTime: 8,
        sectionId: 'redis-persistence',
        status: 'published',
      },
      {
        id: 'redis-recovery-backup',
        slug: 'redis-recovery-backup',
        title: 'بازیابی داده و Backup',
        description:
          'بازگرداندن فایل‌های RDB/AOF، نسخه‌پشتیبان‌گیری سازگار و آزمون بازیابی.',
        readingTime: 9,
        sectionId: 'redis-persistence',
        status: 'published',
      },
      {
        id: 'redis-persistence-choice',
        slug: 'redis-persistence-choice',
        title: 'مقایسه و انتخاب استراتژی پایداری',
        description:
          'RDB یا AOF یا هر دو؟ جدول تصمیم بر اساس تحمل از دست دادن داده و کارایی.',
        readingTime: 8,
        sectionId: 'redis-persistence',
        status: 'published',
      },
    ],
  },
  {
    id: 'redis-memory',
    title: 'مدیریت حافظه',
    description:
      'ساختار حافظه، maxmemory، Eviction، Fragmentation، Big Key و بهینه‌سازی مصرف.',
    lessons: [
      {
        id: 'redis-memory-structure',
        slug: 'redis-memory-structure',
        title: 'ساختار حافظه و INFO memory',
        description:
          'حافظه داده در برابر سربار، meaning فیلدهای INFO memory و رصد رشد مصرف.',
        readingTime: 8,
        sectionId: 'redis-memory',
        status: 'published',
      },
      {
        id: 'redis-maxmemory-eviction',
        slug: 'redis-maxmemory-eviction',
        title: 'maxmemory و سیاست‌های Eviction (LRU، LFU، TTL)',
        description:
          'سقف حافظه، انتخاب سیاست حذف و تفاوت رفتار LRU و LFU در عمل.',
        readingTime: 10,
        sectionId: 'redis-memory',
        status: 'published',
      },
      {
        id: 'redis-fragmentation',
        slug: 'redis-fragmentation',
        title: 'Fragmentation و MEMORY DOCTOR',
        description:
          'چرا RSS از used_memory بزرگ‌تر می‌شود و چگونه با MEMORY DOCTOR تشخیص دهیم.',
        readingTime: 8,
        sectionId: 'redis-memory',
        status: 'published',
      },
      {
        id: 'redis-big-hot-keys',
        slug: 'redis-big-hot-keys',
        title: 'Big Keys و Hot Keys: شناسایی و رفع',
        description:
          'کلیدهای بزرگ و پرترافیک چگونه latency می‌سازند و با چه ابزارهایی پیدا می‌شوند.',
        readingTime: 9,
        sectionId: 'redis-memory',
        status: 'published',
      },
      {
        id: 'redis-encoding',
        slug: 'redis-encoding',
        title: 'انتخاب Encoding و بهینه‌سازی مصرف حافظه',
        description:
          'encodingهای فشرده Redis، آستانه تبدیل و تأثیرشان بر مصرف حافظه.',
        readingTime: 9,
        sectionId: 'redis-memory',
        status: 'published',
      },
      {
        id: 'redis-lazy-freeing',
        slug: 'redis-lazy-freeing',
        title: 'Lazy Freeing و UNLINK',
        description:
          'حذف غیرمسدودکننده کلیدهای بزرگ و تنظیمات lazyfree برای جلوگیری از توقف.',
        readingTime: 8,
        sectionId: 'redis-memory',
        status: 'published',
      },
    ],
  },
  {
    id: 'redis-ha',
    title: 'دسترس‌پذیری بالا و مقیاس‌پذیری',
    description:
      'Replication، Sentinel، Cluster، Resharding، Failover و محدودیت‌های خوشه.',
    lessons: [
      {
        id: 'redis-replication',
        slug: 'redis-replication',
        title: 'Replication: master/replica، PSYNC و replication backlog',
        description:
          'همگام‌سازی اولیه و افزایشی، backlog و نقش replica در خواندن و failover.',
        readingTime: 10,
        sectionId: 'redis-ha',
        status: 'published',
      },
      {
        id: 'redis-sentinel',
        slug: 'redis-sentinel',
        title: 'Redis Sentinel: مانیتورینگ، Quorum و Failover',
        description:
          'چگونه Sentinel سلامت master را می‌سنجد، quorum را حساب می‌کند و ارتقا می‌دهد.',
        readingTime: 10,
        sectionId: 'redis-ha',
        status: 'published',
      },
      {
        id: 'redis-cluster',
        slug: 'redis-cluster',
        title: 'Redis Cluster: Hash Slot و Sharding',
        description:
          'تقسیم داده بین نودها با ۱۶۳۸۴ اسلات و اینکه کلید به کدام شارد می‌رود.',
        readingTime: 10,
        sectionId: 'redis-ha',
        status: 'published',
      },
      {
        id: 'redis-cluster-resharding',
        slug: 'redis-cluster-resharding',
        title: 'افزودن/حذف نود و Resharding',
        description:
          'معرفی نود جدید، جابه‌جایی اسلات‌ها و رصد مهاجرت کلیدها.',
        readingTime: 9,
        sectionId: 'redis-ha',
        status: 'published',
      },
      {
        id: 'redis-cluster-failover',
        slug: 'redis-cluster-failover',
        title: 'Failover در Cluster و حالت‌های خطا',
        description:
          'انتخاب replica برای ارتقا، وضعیت cluster_state و سناریوهای شکست.',
        readingTime: 9,
        sectionId: 'redis-ha',
        status: 'published',
      },
      {
        id: 'redis-cluster-limits',
        slug: 'redis-cluster-limits',
        title: 'محدودیت‌های Cluster: multi-key و {hash tag}',
        description:
          'چرا دستورهای چندکلیدی در Cluster محدودند و hash tag چگونه مشکل را حل می‌کند.',
        readingTime: 8,
        sectionId: 'redis-ha',
        status: 'published',
      },
      {
        id: 'redis-topology-choice',
        slug: 'redis-topology-choice',
        title: 'مقایسه Standalone، Sentinel و Cluster',
        description:
          'کدام معماری برای چه حجم و سطح دسترس‌پذیری مناسب است.',
        readingTime: 8,
        sectionId: 'redis-ha',
        status: 'published',
      },
    ],
  },
  {
    id: 'redis-production',
    title: 'امنیت، مانیتورینگ و Production',
    description:
      'ACL و TLS، شبکه، مانیتورینگ، benchmark، عیب‌یابی، استقرار روی Kubernetes و مهاجرت.',
    lessons: [
      {
        id: 'redis-security',
        slug: 'redis-security',
        title: 'امنیت: requirepass، ACL، TLS و محدود کردن دستورها',
        description:
          'احراز هویت، کاربران ACL، رمزنگاری TLS و بستن دستورهای خطرناک.',
        readingTime: 10,
        sectionId: 'redis-production',
        status: 'published',
      },
      {
        id: 'redis-network',
        slug: 'redis-network',
        title: 'شبکه و protected-mode',
        description:
          'bind، protected-mode و اینکه چطور Redis را از اینترنت عمومی دور نگه داریم.',
        readingTime: 8,
        sectionId: 'redis-production',
        status: 'published',
      },
      {
        id: 'redis-monitoring-commands',
        slug: 'redis-monitoring-commands',
        title: 'دستورهای مانیتورینگ: INFO، SLOWLOG، LATENCY و MONITOR',
        description:
          'از کجا سلامت و کندی را ببینیم و چرا MONITOR را در production با احتیاط استفاده کنیم.',
        readingTime: 9,
        sectionId: 'redis-production',
        status: 'published',
      },
      {
        id: 'redis-prometheus',
        slug: 'redis-prometheus',
        title: 'Prometheus، redis_exporter و داشبورد Grafana',
        description:
          'متریک‌های کلیدی، راه‌اندازی exporter و هشدارهای ضروری برای Redis.',
        readingTime: 9,
        sectionId: 'redis-production',
        status: 'published',
      },
      {
        id: 'redis-benchmark',
        slug: 'redis-benchmark',
        title: 'Benchmark با redis-benchmark',
        description:
          'سنجش throughput و latency، انتخاب پارامترها و تفسیر درست نتایج.',
        readingTime: 8,
        sectionId: 'redis-production',
        status: 'published',
      },
      {
        id: 'redis-troubleshooting',
        slug: 'redis-troubleshooting',
        title: 'عیب‌یابی رایج: latency، OOM، replication lag و fork delay',
        description:
          'نشانه‌ها، علت‌های محتمل و مسیر گام‌به‌گام ریشه‌یابی مشکلات پرتکرار.',
        readingTime: 11,
        sectionId: 'redis-production',
        status: 'published',
      },
      {
        id: 'redis-kubernetes',
        slug: 'redis-kubernetes',
        title: 'استقرار روی Kubernetes: StatefulSet، Operator و Helm',
        description:
          'ذخیره‌سازی پایدار، سرویس headless و انتخاب بین StatefulSet دستی و Operator.',
        readingTime: 10,
        sectionId: 'redis-production',
        status: 'published',
      },
      {
        id: 'redis-backup-upgrade',
        slug: 'redis-backup-upgrade',
        title: 'Backup، Upgrade و Migration بدون Downtime',
        description:
          'ارتقای نسخه، مهاجرت بین خوشه‌ها و حفظ سرویس در حین تغییر.',
        readingTime: 9,
        sectionId: 'redis-production',
        status: 'published',
      },
    ],
  },
]

export const redisCourse: Course = {
  id: 'redis',
  slug: 'redis',
  title: 'آموزش جامع Redis',
  shortTitle: 'Redis',
  description:
    'دورهٔ عملی Redis برای مهندسان و توسعه‌دهندگان: از ساختمان‌داده‌ها و الگوهای کش تا پایداری، خوشه و عملیات production.',
  longDescription:
    'یک مسیر فارسی و عملی برای یادگیری Redis در نُه فصل: مبانی و معماری، ساختمان‌داده‌های پایه و پیشرفته، تراکنش و اسکریپت، الگوهای کاربردی مثل کش و rate limiting، پایداری داده، مدیریت حافظه، دسترس‌پذیری بالا با Sentinel و Cluster، و در نهایت امنیت، مانیتورینگ و عملیات production. تمرکز دوره روی رفتار واقعی Redis، دستورهای redis-cli و تصمیم‌های طراحی است؛ نمونه‌های کد کوتاه‌اند و برای درک مفهوم، نه آموزش زبان برنامه‌نویسی.',
  level: 'از پایه تا تولید',
  icon: 'redis',
  sections: redisSectionsInput.map((section) => ({
    ...section,
    lessons: section.lessons.map((lesson) => ({ ...lesson, courseId: 'redis' })),
  })),
}
