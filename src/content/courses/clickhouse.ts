import type { Course, CourseSectionInput } from './types'

const clickhouseSectionsInput: CourseSectionInput[] = [
  {
    id: 'clickhouse-start',
    title: 'صبحی که پرداخت کند شد',
    description:
      'از یک تماس پشتیبانی شروع می‌کنیم و مشخص می‌کنیم برای پاسخ به «چرا پرداخت کند است؟» چه داده‌ای و چه محاسبه‌ای لازم است.',
    lessons: [
      {
        id: 'clickhouse-incident',
        slug: 'clickhouse-incident',
        title: 'اولین سؤال شیفت صبح',
        description:
          'ساعت ۹:۱۰ است. پشتیبانی می‌گوید «پرداخت گیر می‌کند». روی یکی از سرورها دنبال خطا می‌گردیم و چیزی پیدا نمی‌کنیم. همکارمان یک درخواست ناموفق روی سرور دیگری پیدا…',
        readingTime: 2,
        sectionId: 'clickhouse-start',
        status: 'published',
      },
      {
        id: 'clickhouse-workload',
        slug: 'clickhouse-workload',
        title: 'یک درخواست یا یک میلیون درخواست؟',
        description:
          'پشتیبانی شماره درخواست مشتری را می‌دهد. می‌خواهد بداند چه جوابی گرفته. هم‌زمان مسئول شیفت می‌پرسد آیا بعد از انتشار نسخه جدید، پرداخت برای همه کند شده؟ هر دو نفر…',
        readingTime: 2,
        sectionId: 'clickhouse-start',
        status: 'published',
      },
      {
        id: 'clickhouse-choice',
        slug: 'clickhouse-choice',
        title: 'آیا همین حالا به ClickHouse نیاز داریم؟',
        description:
          'همکارمان پیشنهاد می‌دهد اول روی یک کپی از لاگ‌ها در PostgreSQL گزارش بگیریم. پیشنهاد خوبی است. هزینه نصب یک دیتابیس تازه فقط تهیه ماشین نیست؛ یک سرویس دیگر باید…',
        readingTime: 2,
        sectionId: 'clickhouse-start',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-analytics',
    title: 'از سؤال تا خواندن داده',
    description:
      'چرا ذخیرهٔ ستونی برای تحلیل لاگ مناسب است، چرا میانگین کافی نیست و قرارداد زمان و شمارش را پیش از ساخت جدول روشن می‌کنیم.',
    lessons: [
      {
        id: 'clickhouse-columns',
        slug: 'clickhouse-columns',
        title: 'چرا متن لاگ را نخوانیم؟',
        description:
          'برای گزارش صبح، میانگین مدت درخواست‌ها را می‌خواهیم. کنار هر مدت، یک پیام متنی هم داریم که گاهی چند کیلوبایت است. حیف نیست برای خواندن یک عدد کوچک این‌همه متن از…',
        readingTime: 2,
        sectionId: 'clickhouse-analytics',
        status: 'published',
      },
      {
        id: 'clickhouse-percentile',
        slug: 'clickhouse-percentile',
        title: 'میانگین خوب است؛ پس چرا تلفن زنگ می‌خورد؟',
        description:
          'صد پرداخت داریم. ۹۸ تا در صد میلی‌ثانیه تمام می‌شوند و دو تای دیگر پنج ثانیه طول می‌کشند. میانگین فقط ۱۹۸ میلی‌ثانیه است. اگر مشتری یکی از آن دو نفر باشد، نمودار…',
        readingTime: 2,
        sectionId: 'clickhouse-analytics',
        status: 'published',
      },
      {
        id: 'clickhouse-contract',
        slug: 'clickhouse-contract',
        title: 'قبل از ساخت جدول، ساعت‌ها را هماهنگ کنیم',
        description:
          'در نمودار ساعت ۹ چیزی نمی‌بینیم. بعد متوجه می‌شویم لاگ یکی از ماشین‌ها با چند دقیقه تأخیر رسیده. اگر زمان ورود به دیتابیس را مبنا بگذاریم، مشکل را در دقیقه اشتباهی…',
        readingTime: 2,
        sectionId: 'clickhouse-analytics',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-install',
    title: 'اولین سرور روی لینوکس',
    description:
      'نصب بومی ClickHouse روی لینوکس، بررسی اتصال و ساخت یک شیفت مصنوعی با دادهٔ نمونه برای آزمایش.',
    lessons: [
      {
        id: 'clickhouse-linux',
        slug: 'clickhouse-linux',
        title: 'از یک ماشین خالی تا اولین پاسخ',
        description:
          'روی یک ماشین آزمایشی تازه با Ubuntu یا Debian شروع می‌کنیم. فعلاً فقط خودمان از همان ماشین وصل می‌شویم. پورت عمومی لازم نداریم. مسیر زیر برای بسته‌های رسمی است؛ پیش…',
        readingTime: 2,
        sectionId: 'clickhouse-install',
        status: 'published',
      },
      {
        id: 'clickhouse-service',
        slug: 'clickhouse-service',
        title: 'وقتی سرویس سبز است اما اتصال نداریم',
        description:
          'کلاینت می‌گوید اتصال برقرار نشد. قبل از دست بردن در تنظیمات شبکه، روی خود ماشین سه سؤال می‌پرسیم: فرایند زنده است؟ روی چه آدرسی گوش می‌دهد؟ یک درخواست ساده را جواب…',
        readingTime: 2,
        sectionId: 'clickhouse-install',
        status: 'published',
      },
      {
        id: 'clickhouse-sample',
        slug: 'clickhouse-sample',
        title: 'یک شیفت مصنوعی برای آزمایش',
        description:
          'هنوز نمی‌خواهیم لاگ واقعی مشتری را وارد محیط تست کنیم. با numbers صد هزار شماره از صفر می‌گیریم و از روی هر شماره یک رویداد می‌سازیم. بلوک‌های SQL دوره را در…',
        readingTime: 2,
        sectionId: 'clickhouse-install',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-storage',
    title: 'زیر پوست MergeTree',
    description:
      'Part، Merge و فشرده‌سازی؛ اینکه یک INSERT چگونه روی دیسک می‌نشیند و چرا نوشتن پس‌زمینه ادامه دارد.',
    lessons: [
      {
        id: 'clickhouse-parts',
        slug: 'clickhouse-parts',
        title: 'یک بار نوشتیم، چند تکه روی دیسک داریم؟',
        description:
          'بعد از ورود نمونه، دنبال فایلی به اسم logs می‌گردیم. در عوض با مجموعه‌ای از قطعه‌ها طرفیم. در خانواده MergeTree به هر قطعه مستقل داده یک Part می‌گویند. داخل هر…',
        readingTime: 2,
        sectionId: 'clickhouse-storage',
        status: 'published',
      },
      {
        id: 'clickhouse-merges',
        slug: 'clickhouse-merges',
        title: 'شیفت دوم دیسک از راه می‌رسد',
        description:
          'شب، برنامه‌نویس‌ها ارسال لاگ را کم کرده‌اند ولی دیسک هنوز مشغول نوشتن است. قبل از اینکه دنبال فرستنده ناشناس بگردیم، به کار پس‌زمینه نگاه کنیم.',
        readingTime: 2,
        sectionId: 'clickhouse-storage',
        status: 'published',
      },
      {
        id: 'clickhouse-compression',
        slug: 'clickhouse-compression',
        title: 'یک گیگابایت لاگ چقدر جا می‌گیرد؟',
        description:
          'تیم زیرساخت حجم فایل‌های متنی را جمع زده و با همان عدد دیسک سفارش داده. اما داخل جدول، نام pay هزاران بار کنار خودش می‌آید و زمان‌های نزدیک تفاوت کمی دارند. این نظم…',
        readingTime: 2,
        sectionId: 'clickhouse-storage',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-schema',
    title: 'قرارداد جدول با برنامه',
    description:
      'انتخاب نوع ستون‌ها، تفاوت String و LowCardinality و تصمیم دربارهٔ مقدارهای غایب در قرارداد جدول با برنامه.',
    lessons: [
      {
        id: 'clickhouse-types',
        slug: 'clickhouse-types',
        title: 'کد ۵۰۴ در یک بایت جا نمی‌شود',
        description:
          'یکی از همکارها می‌خواهد برای کم کردن مصرف حافظه، کد پاسخ را UInt8 بگذارد. اسمش ظاهراً مناسب است؛ کد منفی نداریم. اما هشت بیت بدون علامت فقط تا ۲۵۵ جا دارد. درست…',
        readingTime: 2,
        sectionId: 'clickhouse-schema',
        status: 'published',
      },
      {
        id: 'clickhouse-dictionary',
        slug: 'clickhouse-dictionary',
        title: 'دو ستون متنی با دو رفتار متفاوت',
        description:
          'اگر فهرست نام سرویس‌های شیفت را روی کاغذ بنویسیم، دو خط بیشتر نمی‌شود. برای شناسه درخواست‌ها صد هزار خط لازم داریم. به تعداد مقادیر متمایز یک ستون، کاردینالیتی…',
        readingTime: 2,
        sectionId: 'clickhouse-schema',
        status: 'published',
      },
      {
        id: 'clickhouse-missing',
        slug: 'clickhouse-missing',
        title: 'یک صفر که نمودار را بهتر کرد',
        description:
          'نسخه جدید pay گاهی قبل از اندازه‌گیری زمان، پاسخ را می‌بندد. فرستنده برای مدت نامعلوم صفر می‌گذارد. صبح بعد میانگین بهتر شده، در حالی که هیچ درخواستی سریع‌تر نشده…',
        readingTime: 2,
        sectionId: 'clickhouse-schema',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-keys',
    title: 'طراحی مسیر خواندن',
    description:
      'Granule، شاخص تنک، انتخاب کلید مرتب‌سازی و بررسی فرضیه‌ها با EXPLAIN برای طراحی مسیر خواندن.',
    lessons: [
      {
        id: 'clickhouse-granules',
        slug: 'clickhouse-granules',
        title: 'چرا ایندکس آدرس هر درخواست را ندارد؟',
        description:
          'دفتر بزرگی را فرض کنید که ردیف‌هایش بر اساس سرویس و بعد زمان مرتب شده‌اند. به‌جای نوشتن نشانی همه ردیف‌ها، بالای یک برگه جدا فقط اولین کلید هر چند هزار ردیف را…',
        readingTime: 2,
        sectionId: 'clickhouse-keys',
        status: 'published',
      },
      {
        id: 'clickhouse-sorting',
        slug: 'clickhouse-sorting',
        title: 'اول سرویس یا اول زمان؟',
        description:
          'بیشتر وقت‌ها مسئول شیفت اول pay را انتخاب می‌کند و بعد روی پنج دقیقه آخر زوم می‌کند. با ORDER BY (service, ts) پرداخت‌ها کنار هم هستند و بازه زمانی مورد نظر داخل…',
        readingTime: 2,
        sectionId: 'clickhouse-keys',
        status: 'published',
      },
      {
        id: 'clickhouse-explain',
        slug: 'clickhouse-explain',
        title: 'فرضیه‌مان را با EXPLAIN بررسی کنیم',
        description:
          'پشتیبانی می‌گوید جست‌وجوی r-100 باید سریع باشد، چون فقط یک جواب دارد. برای بررسی، به‌جای زمان‌سنج اول از خود برنامه‌ریز می‌پرسیم چند بخش را می‌تواند کنار بگذارد.',
        readingTime: 2,
        sectionId: 'clickhouse-keys',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-retention',
    title: 'مرزهای نگهداری داده',
    description:
      'Partition، هزینهٔ fan-out و TTL؛ اینکه حذف خودکار داده در عمل چگونه اجرا می‌شود.',
    lessons: [
      {
        id: 'clickhouse-partition',
        slug: 'clickhouse-partition',
        title: 'مرز ماه را کجا بگذاریم؟',
        description:
          'حسابداری می‌پرسد می‌شود وقتی کارمان با یک ماه تمام شد، آن ماه را یک‌جا کنار بگذاریم؟ در جدول فعلی ممکن است یک Part هم آخر فروردین را داشته باشد و هم اول اردیبهشت…',
        readingTime: 2,
        sectionId: 'clickhouse-retention',
        status: 'published',
      },
      {
        id: 'clickhouse-fanout',
        slug: 'clickhouse-fanout',
        title: 'هزینه پنهان یک دسته لاگ',
        description:
          'همکارمان پیشنهاد می‌دهد برای هر مشتری پارتیشن جدا بسازیم تا اگر روزی خواست خارج شود، حذفش ساده باشد. بیایید هزینه این لطف آینده را برای همین امروز حساب کنیم.',
        readingTime: 2,
        sectionId: 'clickhouse-retention',
        status: 'published',
      },
      {
        id: 'clickhouse-ttl',
        slug: 'clickhouse-ttl',
        title: 'سی روز بعد، دقیقاً چه اتفاقی می‌افتد؟',
        description:
          'تیم توافق کرده لاگ خام را سی روز نگه داریم. ساعت ۹:۰۴ روز سی‌ویکم هنوز یک ردیف قدیمی پیدا می‌شود. آیا تنظیم اشتباه است؟',
        readingTime: 2,
        sectionId: 'clickhouse-retention',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-engines',
    title: 'موتور جدول و معنای هر ردیف',
    description:
      'انتخاب موتور جدول مناسب برای رویداد، آخرین وضعیت و شمارنده‌ها؛ تفاوت MergeTree، ReplacingMergeTree و SummingMergeTree.',
    lessons: [
      {
        id: 'clickhouse-events',
        slug: 'clickhouse-events',
        title: 'دو پرداخت یکسان یا یک لاگ دوباره؟',
        description:
          'فرستنده بعد از وقفه شبکه همان دسته را دوباره می‌فرستد. همکارمان می‌گوید کافی است سطرهای شبیه به هم را یکی کنیم. اما کاربر هم ممکن است واقعاً دو بار دکمه پرداخت را…',
        readingTime: 2,
        sectionId: 'clickhouse-engines',
        status: 'published',
      },
      {
        id: 'clickhouse-replace',
        slug: 'clickhouse-replace',
        title: 'آخرین وضعیت درخواست چه بود؟',
        description:
          'در کنار تاریخچه، تیم پشتیبانی یک نمای دیگر می‌خواهد: آخرین وضعیت هر درخواست پرداخت. برای این نمای جدا، نگه داشتن نسخه جدیدتر معنا دارد.',
        readingTime: 2,
        sectionId: 'clickhouse-engines',
        status: 'published',
      },
      {
        id: 'clickhouse-summing',
        slug: 'clickhouse-summing',
        title: 'وقتی خود سطر یک شمارنده است',
        description:
          'هر فرستنده می‌تواند تعداد خطاهای یک دقیقه را بشمارد. فرستنده اول سه خطا و دومی پنج خطا برای همان دقیقه گزارش می‌کند. این بار آخرین گزارش جای قبلی را نمی‌گیرد؛ جواب…',
        readingTime: 2,
        sectionId: 'clickhouse-engines',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-ingest',
    title: 'مسیر رسیدن لاگ‌ها',
    description:
      'Batching، async insert و نقش صف؛ اینکه موفقیت ارسال چه معنایی دارد و چه زمانی Kafka لازم است.',
    lessons: [
      {
        id: 'clickhouse-batch',
        slug: 'clickhouse-batch',
        title: 'چند ثانیه می‌توانیم صبر کنیم؟',
        description:
          'برای اینکه داشبورد زنده به نظر برسد، نسخه اول فرستنده هر لاگ را با یک INSERT جدا می‌فرستد. شبکه هنوز جا دارد ولی تعداد عملیات نوشتن کوچک، سرور را گرفتار کرده. در…',
        readingTime: 2,
        sectionId: 'clickhouse-ingest',
        status: 'published',
      },
      {
        id: 'clickhouse-async',
        slug: 'clickhouse-async',
        title: 'موفقیت ارسال دقیقاً یعنی چه؟',
        description:
          'بعضی فرستنده‌ها دست ما نیستند. هر کدام درخواست کوچکی می‌فرستند و نمی‌توانند با بقیه هماهنگ شوند. می‌شود جمع کردن درخواست‌های سازگار را به خود ClickHouse سپرد.',
        readingTime: 2,
        sectionId: 'clickhouse-ingest',
        status: 'published',
      },
      {
        id: 'clickhouse-queue',
        slug: 'clickhouse-queue',
        title: 'آیا واقعاً به Kafka احتیاج داریم؟',
        description:
          'قرار است سرور را بیست دقیقه از مدار خارج کنیم. در این بیست دقیقه برنامه‌ها به تولید لاگ ادامه می‌دهند. سؤال اصلی این است: چه کسی تحویل گرفتن داده را بر عهده می‌گیرد؟',
        readingTime: 2,
        sectionId: 'clickhouse-ingest',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-performance',
    title: 'کالبدشکافی یک گزارش کند',
    description:
      'خط لولهٔ اجرای Query، فیلتر پیش از خواندن ستون‌های سنگین و ایندکس پرشی برای گزارش‌های سریع‌تر.',
    lessons: [
      {
        id: 'clickhouse-pipeline',
        slug: 'clickhouse-pipeline',
        title: 'یک گزارش چطور بین هسته‌ها تقسیم می‌شود؟',
        description:
          'گزارش پرداخت روی سرور خلوت سریع است. با باز شدن چند داشبورد هم‌زمان، همه کند می‌شوند. آیا باید اجازه بدهیم هر Query از هسته‌های بیشتری استفاده کند؟',
        readingTime: 2,
        sectionId: 'clickhouse-performance',
        status: 'published',
      },
      {
        id: 'clickhouse-prewhere',
        slug: 'clickhouse-prewhere',
        title: 'متن سنگین را دیرتر بخوانیم',
        description:
          'مسئول شیفت این بار خود پیام خطا را می‌خواهد. نمی‌توانیم ستون message را حذف کنیم، اما می‌توانیم قبل از باز کردن بسته سنگین پیام‌ها ببینیم کدام بخش‌ها اصلاً خطایی…',
        readingTime: 2,
        sectionId: 'clickhouse-performance',
        status: 'published',
      },
      {
        id: 'clickhouse-skip',
        slug: 'clickhouse-skip',
        title: 'برای شناسه درخواست، مسیر دوم بسازیم؟',
        description:
          'جست‌وجوی شناسه از یک بار در هفته به صدها بار در روز رسیده. تغییر ترتیب جدول اصلی گزارش‌های شیفت را گران می‌کند. دو راه داریم که از کنار مسیر اصلی عبور کنیم.',
        readingTime: 2,
        sectionId: 'clickhouse-performance',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-rollup',
    title: 'داشبوردی که کار تکراری نمی‌کند',
    description:
      'Materialized View افزایشی، پرکردن گذشته و نگهداری وضعیت‌های تجمعی به‌شکل درست.',
    lessons: [
      {
        id: 'clickhouse-mv',
        slug: 'clickhouse-mv',
        title: 'چرا نمودار جدید تا ظهر خالی است؟',
        description:
          'هر بار داشبورد باز می‌شود دوباره خطاهای هر دقیقه را از روی ردیف‌های خام می‌شماریم. جدول lab.counters فصل هشتم را برای همین کار کنار گذاشته بودیم. بیایید شمارش بخش…',
        readingTime: 2,
        sectionId: 'clickhouse-rollup',
        status: 'published',
      },
      {
        id: 'clickhouse-backfill',
        slug: 'clickhouse-backfill',
        title: 'صد هزار سطر جامانده',
        description:
          'برای پر کردن گذشته، وسوسه می‌شویم یک بار همه سطرها را به جدول خلاصه بفرستیم. اگر در این فاصله لاگ جدید آمده باشد، View سهم آن را قبلاً نوشته و با این کار دوباره…',
        readingTime: 2,
        sectionId: 'clickhouse-rollup',
        status: 'published',
      },
      {
        id: 'clickhouse-states',
        slug: 'clickhouse-states',
        title: 'چرا میانگین دقیقه‌ها غلط شد؟',
        description:
          'دقیقه اول فقط یک پرداخت داشتیم که هزار میلی‌ثانیه طول کشید. دقیقه بعد ۹۹ پرداخت صد میلی‌ثانیه‌ای رسید. اگر میانگین دو نقطه نمودار را بگیریم به ۵۵۰ می‌رسیم؛ در حالی…',
        readingTime: 2,
        sectionId: 'clickhouse-rollup',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-disks',
    title: 'زندگی داده روی دیسک',
    description:
      'فشار I/O، لایه‌بندی SSD و سرد، و اینکه بعد از انتقال به S3 چه چیزی محلی می‌ماند.',
    lessons: [
      {
        id: 'clickhouse-io',
        slug: 'clickhouse-io',
        title: 'فضای خالی داریم، چرا نوشتن کند شده؟',
        description:
          'ساعت ده، گزارش هفتگی شروع می‌شود. هم‌زمان فرستنده‌ها دیرتر پاسخ می‌گیرند. روی دیسک هنوز نصف ظرفیت خالی است. آیا می‌شود دیسک مقصر باشد؟',
        readingTime: 2,
        sectionId: 'clickhouse-disks',
        status: 'published',
      },
      {
        id: 'clickhouse-tiers',
        slug: 'clickhouse-tiers',
        title: 'کدام هفته ارزش SSD دارد؟',
        description:
          'از تاریخچه داشبورد می‌فهمیم بیشتر سؤال‌ها درباره ۴۸ ساعت گذشته‌اند. لاگ هفته سوم فقط موقع پیگیری شکایت باز می‌شود. نگهداری همه روزها روی یک نوع دیسک ساده است، ولی…',
        readingTime: 2,
        sectionId: 'clickhouse-disks',
        status: 'published',
      },
      {
        id: 'clickhouse-object',
        slug: 'clickhouse-object',
        title: 'بعد از انتقال به S3 چه چیزی محلی می‌ماند؟',
        description:
          'هزینه دیسک سرد را که می‌بینیم، تیم پیشنهاد می‌دهد از فضای سازگار با S3 مثل MinIO استفاده کنیم. در یک چیدمان رایج Self-hosted، داده Partها روی Object Storage است ولی…',
        readingTime: 2,
        sectionId: 'clickhouse-disks',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-replication',
    title: 'اگر ماشین پرداخت خاموش شود',
    description:
      'Replica، ClickHouse Keeper و مسیرهای Replication؛ تفاوت کپی داده با هماهنگی کلاستر.',
    lessons: [
      {
        id: 'clickhouse-replica',
        slug: 'clickhouse-replica',
        title: 'دو ماشین، یک مجموعه داده',
        description:
          'سه‌شنبه صبح برای تعویض دیسک باید سرور را خاموش کنیم. تیم شیفت می‌خواهد در این فاصله همچنان لاگ‌ها را ببیند. یک ماشین دوم می‌گیریم که همان داده را داشته باشد. به هر…',
        readingTime: 2,
        sectionId: 'clickhouse-replication',
        status: 'published',
      },
      {
        id: 'clickhouse-keeper',
        slug: 'clickhouse-keeper',
        title: 'داور کوچک کلاستر',
        description:
          'وقتی دو نسخه داریم، از کجا بفهمند چه قطعه‌ای ایجاد شده و چه کاری هنوز مانده؟ در چیدمان ما ClickHouse Keeper اطلاعات هماهنگی مثل سوابق عملیات Replication را نگه…',
        readingTime: 2,
        sectionId: 'clickhouse-replication',
        status: 'published',
      },
      {
        id: 'clickhouse-paths',
        slug: 'clickhouse-paths',
        title: 'دو جدول هم‌نام که همدیگر را نمی‌شناسند',
        description:
          'روی ماشین دوم هم lab.logs را ساخته‌ایم ولی خالی است. اسم یکسان هیچ ارتباطی بین دو جدول عادی برقرار نمی‌کند. برای تمرین طراحی، فرض کنید اعضای Keeper، تنظیم اتصال…',
        readingTime: 2,
        sectionId: 'clickhouse-replication',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-shards',
    title: 'وقتی داده دیگر در یک ماشین جا نمی‌شود',
    description:
      'Shard، مسیر نوشتن، Distributed table و تفاوت کپی اضافه با تکهٔ تازه.',
    lessons: [
      {
        id: 'clickhouse-shard',
        slug: 'clickhouse-shard',
        title: 'کپی اضافه یا تکه تازه؟',
        description:
          'فضای هر دو ماشین به انتها نزدیک شده. پیشنهاد خرید ماشین سوم مطرح است. اگر ماشین سوم را یک Replica دیگر از همان مجموعه بگیریم، آن هم باید همه تاریخچه را نگه دارد.…',
        readingTime: 2,
        sectionId: 'clickhouse-shards',
        status: 'published',
      },
      {
        id: 'clickhouse-routing',
        slug: 'clickhouse-routing',
        title: 'چرا همه پرداخت‌ها روی یک ماشین افتادند؟',
        description:
          'برای اینکه گزارش هر سرویس محلی بماند، کلید توزیع را نام سرویس می‌گذاریم. روز فروش ویژه، پرداخت ۹۰ درصد ترافیک را می‌گیرد. حالا هر تعداد ماشین هم داشته باشیم، کلید…',
        readingTime: 2,
        sectionId: 'clickhouse-shards',
        status: 'published',
      },
      {
        id: 'clickhouse-distributed',
        slug: 'clickhouse-distributed',
        title: 'یک نام برای پرسیدن از همه شاردها',
        description:
          'تا اینجا اگر از logs_local بپرسیم، فقط قسمت همین ماشین را می‌بینیم. برای داشبورد یک درِ ورودی می‌خواهیم. با فرض تعریف کلاستر ops در remote_servers و آماده بودن…',
        readingTime: 2,
        sectionId: 'clickhouse-shards',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-capacity',
    title: 'اندازه‌گیری پیش از خرید',
    description:
      'از نرخ لاگ تا تعداد دیسک، آزمون ظرفیت و محاسبهٔ ظرفیت در روزی که یک ماشین نداریم.',
    lessons: [
      {
        id: 'clickhouse-sizing',
        slug: 'clickhouse-sizing',
        title: 'از نرخ لاگ تا تعداد دیسک‌ها',
        description:
          'تیم خرید یک عدد می‌خواهد. از نمونه واقعی یک روز شلوغ، بایت فشرده روی دیسک را بر تعداد ردیف تقسیم کرده‌ایم. فرض کنیم سهم هر رویداد ۲۵۰ بایت و میانگین ورودی ده هزار…',
        readingTime: 2,
        sectionId: 'clickhouse-capacity',
        status: 'published',
      },
      {
        id: 'clickhouse-benchmark',
        slug: 'clickhouse-benchmark',
        title: 'آیا چهار هسته کافی است؟',
        description:
          'فروشنده از ما می‌خواهد از بین دو ماشین با قیمت یکسان یکی را انتخاب کنیم. یکی CPU قوی‌تر دارد و دیگری حافظه و دیسک سریع‌تر. عدد رویداد در ثانیه به‌تنهایی برای انتخاب…',
        readingTime: 2,
        sectionId: 'clickhouse-capacity',
        status: 'published',
      },
      {
        id: 'clickhouse-failure',
        slug: 'clickhouse-failure',
        title: 'ظرفیت روزی که یک ماشین نداریم',
        description:
          'در آزمایش عادی هر کدام از دو Replica حدود نیمی از خواندن شارد را انجام می‌دهند. مصرف CPU روی هر دو ۶۰ درصد است. مدیر تیم نتیجه می‌گیرد چهل درصد جای رشد داریم.',
        readingTime: 2,
        sectionId: 'clickhouse-capacity',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-access',
    title: 'کاربرها و همسایه‌های پرمصرف',
    description:
      'نقش‌ها و دسترسی شبکه، محدودیت منابع و جلوگیری از اثر یک گزارش سنگین روی بقیهٔ کاربران.',
    lessons: [
      {
        id: 'clickhouse-roles',
        slug: 'clickhouse-roles',
        title: 'چرا Grafana نباید با default وصل شود؟',
        description:
          'برای راه افتادن نمودار، رمز مدیر را به Grafana داده‌ایم. حالا هر کسی که بتواند از اتصال آن Query دلخواه بفرستد، اختیارات خیلی بیشتری از دیدن نمودار دارد. از کاری که…',
        readingTime: 2,
        sectionId: 'clickhouse-access',
        status: 'published',
      },
      {
        id: 'clickhouse-network',
        slug: 'clickhouse-network',
        title: 'وقتی فرستنده از ماشین دیگری می‌آید',
        description:
          'Vector روی ماشین برنامه است و ClickHouse فعلاً فقط محلی جواب می‌دهد. باز کردن پورت برای همه شبکه سریع‌ترین راه آزمایش است، ولی بعداً معلوم نیست چه کسانی هنوز به آن…',
        readingTime: 2,
        sectionId: 'clickhouse-access',
        status: 'published',
      },
      {
        id: 'clickhouse-limits',
        slug: 'clickhouse-limits',
        title: 'یک گزارش آزمایشی تمام حافظه را گرفت',
        description:
          'یکی از همکارها برای پیدا کردن درخواست تکراری، گزارش را به‌جای سرویس بر اساس شناسه گروه‌بندی کرده. جدول موقت محاسبه، حالا برای تعداد زیادی کلید وضعیت نگه می‌دارد.…',
        readingTime: 2,
        sectionId: 'clickhouse-access',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-observe',
    title: 'دیدن حال واقعی سامانه',
    description:
      'تازگی داده، system.query_log و انتخاب هشدارهایی که واقعاً ارزش بیدار کردن شیفت را دارند.',
    lessons: [
      {
        id: 'clickhouse-fresh',
        slug: 'clickhouse-fresh',
        title: 'همه چراغ‌ها سبزند، لاگ کجاست؟',
        description:
          'Grafana هنوز جواب SQL می‌گیرد و CPU پایین است. مسئول شیفت می‌گوید آخرین خطایی که با چشم دیده روی نمودار نیست. سلامت فرایند را داریم، ولی سلامت مسیر را نه.',
        readingTime: 2,
        sectionId: 'clickhouse-observe',
        status: 'published',
      },
      {
        id: 'clickhouse-querylog',
        slug: 'clickhouse-querylog',
        title: 'گزارش واقعاً چه چیزی خوانده؟',
        description:
          'دو نفر یک Query را اجرا کرده‌اند و زمان‌های متفاوت دیده‌اند. برای قضاوت، تاریخچه خود سرور را می‌بینیم. اگر ثبت Query فعال باشد، رویدادها با کمی تأخیر وارد این جدول…',
        readingTime: 2,
        sectionId: 'clickhouse-observe',
        status: 'published',
      },
      {
        id: 'clickhouse-alerts',
        slug: 'clickhouse-alerts',
        title: 'چه چیزی ارزش بیدار کردن شیفت را دارد؟',
        description:
          'اولین شب، هر بار Merge شروع می‌شود زنگ CPU به صدا درمی‌آید. تا صبح تیم یاد گرفته اعلان‌ها را بی‌صدا کند. فردا تصمیم می‌گیریم دو نوع سیگنال داشته باشیم: اثر روی…',
        readingTime: 2,
        sectionId: 'clickhouse-observe',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-incidents',
    title: 'سه تماس نیمه‌شب',
    description:
      'واکنش به Too many parts، پر شدن دیسک و اختلاف داشبوردها؛ تشخیص و مسیر امن.',
    lessons: [
      {
        id: 'clickhouse-many',
        slug: 'clickhouse-many',
        title: 'خطای Too many parts',
        description:
          'ساعت دو بامداد، فرستنده شروع به Retry کرده. اولین کارمان زیاد کردن سقف Partها نیست. می‌خواهیم بفهمیم مشکل در یک پارتیشن داغ است یا کل ماشین.',
        readingTime: 2,
        sectionId: 'clickhouse-incidents',
        status: 'published',
      },
      {
        id: 'clickhouse-full',
        slug: 'clickhouse-full',
        title: 'دیسک پُر است و حذف هم جا می‌خواهد',
        description:
          'هشدار فضای آزاد رسیده. یکی از همکارها می‌خواهد بزرگ‌ترین پوشه زیر مسیر داده را پاک کند. دست نگه می‌داریم؛ فایل‌های یک Part مستقل از وضعیت ثبت‌شده سرور نیستند.',
        readingTime: 2,
        sectionId: 'clickhouse-incidents',
        status: 'published',
      },
      {
        id: 'clickhouse-lag',
        slug: 'clickhouse-lag',
        title: 'دو داشبورد، دو جواب',
        description:
          'یک نفر ۱۰۰۰ خطا می‌بیند و نفر دوم ۹۶۰. قبل از دست زدن به Replication مطمئن می‌شویم هر دو گزارش بازه ثابت UTC، فیلتر برابر و داده یک شارد را می‌خوانند. زمان نسبی…',
        readingTime: 2,
        sectionId: 'clickhouse-incidents',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-backup',
    title: 'روز برگشت به گذشته',
    description:
      'تعیین RPO/RTO، نگهداری نسخهٔ مستقل و تمرین بازیابی بدون دست زدن به جدول زنده.',
    lessons: [
      {
        id: 'clickhouse-objectives',
        slug: 'clickhouse-objectives',
        title: 'هر دو نسخه سالم‌اند، اما داده نداریم',
        description:
          'ساعت ۱۱:۲۰ اشتباهی پارتیشن همین ماه را حذف کرده‌ایم. دستور روی جدول Replicated اجرا شده و هر دو عضو با موفقیت حذف را انجام داده‌اند. این بار نقطه قوت Replication…',
        readingTime: 2,
        sectionId: 'clickhouse-backup',
        status: 'published',
      },
      {
        id: 'clickhouse-copies',
        slug: 'clickhouse-copies',
        title: 'یک نسخه مستقل کجا بگذاریم؟',
        description:
          'برای تمرین، یک دیسک بکاپ به نام backups روی سرور تعریف می‌کنیم. فرض این مثال این است که مسیر از قبل روی فضای جداگانه Mount شده، کاربر سرویس اجازه نوشتن دارد و نام…',
        readingTime: 2,
        sectionId: 'clickhouse-backup',
        status: 'published',
      },
      {
        id: 'clickhouse-restore',
        slug: 'clickhouse-restore',
        title: 'تمرین برگشت، بدون دست زدن به جدول زنده',
        description:
          'روی محیط آزمایشی، خودمان را جای مسئول شیفت می‌گذاریم. از لحظه اعلام حادثه زمان می‌گیریم. اگر جدول اصلی هنوز چیزی دارد، نمی‌خواهیم با وارد کردن داده قدیمی روی آن،…',
        readingTime: 2,
        sectionId: 'clickhouse-backup',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-operations',
    title: 'تغییر بدون غافلگیری',
    description:
      'افزودن ستون سازگار، ارتقای تدریجی Replica و جابه‌جایی تاریخچه هنگام اضافه شدن Shard.',
    lessons: [
      {
        id: 'clickhouse-migration',
        slug: 'clickhouse-migration',
        title: 'نسخه برنامه را به لاگ اضافه کنیم',
        description:
          'بعد از انتشار تازه، تیم می‌پرسد خطاها مربوط به کدام نسخه برنامه‌اند. لازم نیست برای شروع کل تاریخچه را بازنویسی کنیم. ابتدا تغییر سازگار را روی نمونه جدا امتحان…',
        readingTime: 2,
        sectionId: 'clickhouse-operations',
        status: 'published',
      },
      {
        id: 'clickhouse-upgrade',
        slug: 'clickhouse-upgrade',
        title: 'یک Replica را اول ارتقا بدهیم؟',
        description:
          'اعلان انتشار نسخه تازه آمده. قبل از انتخاب عضو آزمایشی، نسخه فعلی سرور، کلاینت، بسته‌های مشترک و Keeper را ثبت می‌کنیم. مسیر ارتقای رسمی و تغییرات ناسازگار بین نسخه…',
        readingTime: 2,
        sectionId: 'clickhouse-operations',
        status: 'published',
      },
      {
        id: 'clickhouse-rebalance',
        slug: 'clickhouse-rebalance',
        title: 'اضافه شدن شارد، تاریخچه را جابه‌جا نمی‌کند',
        description:
          'تیم یک شارد جدید اضافه کرده. لاگ‌های امروز تقسیم می‌شوند ولی دیسک قدیمی همچنان نزدیک سقف است. تنظیم مسیر نوشتن تازه، فایل‌های دیروز را منتقل نمی‌کند. تازه اگر تعداد…',
        readingTime: 2,
        sectionId: 'clickhouse-operations',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-platform',
    title: 'انتخاب محل اجرا',
    description:
      'اجرای آزمایشگاه در Docker، محدودیت‌های استقرار در Kubernetes و انتخاب میان خودمیزبان و سرویس مدیریت‌شده.',
    lessons: [
      {
        id: 'clickhouse-container',
        slug: 'clickhouse-container',
        title: 'همان آزمایشگاه در Docker',
        description:
          'همکار تازه‌وارد می‌خواهد فقط آخر هفته آزمایش کند. نیازی نیست کنار نصب لینوکسی یک دیتابیس دائمی دیگر راه بیندازد. این مسیر جایگزین فصل سوم است. نمونه compose.yaml،…',
        readingTime: 2,
        sectionId: 'clickhouse-platform',
        status: 'published',
      },
      {
        id: 'clickhouse-kube',
        slug: 'clickhouse-kube',
        title: 'سه Pod داریم؛ واقعاً سه محل امن داریم؟',
        description:
          'تیم پلتفرم می‌خواهد ماشین‌ها را به Kubernetes منتقل کند. در مانور خروج یک Worker، هر دو Replica شارد پرداخت با هم قطع می‌شوند. Scheduler آن‌ها را کنار هم گذاشته…',
        readingTime: 2,
        sectionId: 'clickhouse-platform',
        status: 'published',
      },
      {
        id: 'clickhouse-managed',
        slug: 'clickhouse-managed',
        title: 'برای تیم کوچک کدام دردسر را بخریم؟',
        description:
          'هزینه ماهانه سرورها را با پیشنهاد سرویس مدیریت‌شده مقایسه می‌کنیم. خود ماشین‌ها ارزان‌تر به نظر می‌رسند. بعد از مسئول شیفت می‌پرسیم در سه ماه گذشته چند ساعت بابت…',
        readingTime: 2,
        sectionId: 'clickhouse-platform',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-project',
    title: 'تحویل سامانه به شیفت بعد',
    description:
      'جمع‌بندی طرح پیشنهادی، اعداد ظرفیت و مانور نهایی برای تحویل سامانه به شیفت بعد.',
    lessons: [
      {
        id: 'clickhouse-brief',
        slug: 'clickhouse-brief',
        title: 'جلسه طراحی پیش از فروش ویژه',
        description:
          'برمی‌گردیم به همان تماس صبح. این بار قرار است برای فروش ویژه آماده باشیم. میانگین روزانه ده هزار لاگ در ثانیه است و در اوج، نرخ تا سی هزار بالا می‌رود. هر رویداد…',
        readingTime: 2,
        sectionId: 'clickhouse-project',
        status: 'published',
      },
      {
        id: 'clickhouse-proposal',
        slug: 'clickhouse-proposal',
        title: 'طرح پیشنهادی و عددی که هنوز نداریم',
        description:
          'سی روز داده حدود ۶٫۴۸ ترابایت است. سهم مجاز هر ماشین ۵٫۶ ترابایت است. پس با یک شارد روی این نوع ماشین از سقف می‌گذریم. دو شارد متوازن با دو Replica برای هرکدام،…',
        readingTime: 2,
        sectionId: 'clickhouse-project',
        status: 'published',
      },
      {
        id: 'clickhouse-handover',
        slug: 'clickhouse-handover',
        title: 'مانور نهایی: ۵۰۴ برگشت، گزارش چه می‌گوید؟',
        description:
          'در مانور، یک عضو پرداخت را از مدار خارج می‌کنیم. نمودار باز می‌شود ولی زمان آخرین رخداد جلو نمی‌رود. اینجا تیم نباید بگوید «هیچ خطایی نداریم». باید روی نمودار مشخص…',
        readingTime: 2,
        sectionId: 'clickhouse-project',
        status: 'published',
      },
    ],
  },
]

export const clickhouseCourse: Course = {
  id: 'clickhouse',
  slug: 'clickhouse',
  title: 'آموزش عملی ClickHouse',
  shortTitle: 'ClickHouse',
  description:
    'از اولین لاگ پرداخت تا طراحی، نگهداری و تحویل یک سامانهٔ تحلیلی؛ ClickHouse را در ۲۲ فصل کوتاه و سناریوی شیفت پرداخت یاد بگیرید.',
  longDescription:
    'یک مسیر فارسی و عملی برای یادگیری ClickHouse از دید DevOps: ابتدا مشخص می‌کنیم چه چیزی را باید ثبت کنیم، بعد سرور را راه می‌اندازیم و در ادامه مدل ذخیره‌سازی MergeTree، طراحی جدول و کلید، نگهداری داده، مسیر ورود لاگ، گزارش‌های تجمعی، دیسک و ظرفیت، تکثیر و شاردینگ، دسترسی، مشاهده‌پذیری، واکنش به حادثه، پشتیبان‌گیری و تحویل سامانه را گام‌به‌گام پیش می‌بریم. هر درس کوتاه است و با مثال عددی، دستور واقعی و اشتباه‌های رایج همراه می‌شود.',
  level: 'از پایه تا عملیات',
  icon: 'clickhouse',
  sections: clickhouseSectionsInput.map((section) => ({
    ...section,
    lessons: section.lessons.map((lesson) => ({ ...lesson, courseId: 'clickhouse' })),
  })),
}
