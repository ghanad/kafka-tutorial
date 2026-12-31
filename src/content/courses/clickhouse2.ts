import type { Course, CourseSectionInput } from './types'

const clickhouse2SectionsInput: CourseSectionInput[] = [
  {
    id: 'clickhouse-2-chapter-1',
    title: 'چرا ClickHouse؟',
    description:
      'از بحران گزارش‌گیری در بانک آرین شروع می‌کنیم و می‌بینیم چرا تفاوت پردازش تراکنشی و تحلیلی ساختاری است، ذخیره‌سازی ستونی چه مزیت‌هایی دارد و ClickHouse کجای معماری داده می‌نشیند.',
    lessons: [
      {
        id: 'clickhouse-2-bank',
        slug: 'clickhouse-2-bank',
        title: 'بانک آرین و بحران داده',
        description:
          'بانک آرین روزانه حدود چهار میلیون تراکنش تولید می‌کند و همه چیز در PostgreSQL نگه داشته می‌شود. گزارش‌های تحلیلی کم‌کم سرور اصلی را زمین می‌زنند و مدیر بانک یک جمله می‌گوید: «گزارش نباید مشتری را پشت صف نگه دارد.»',
        readingTime: 4,
        sectionId: 'clickhouse-2-chapter-1',
        status: 'published',
      },
      {
        id: 'clickhouse-2-oltp-olap',
        slug: 'clickhouse-2-oltp-olap',
        title: 'OLTP در برابر OLAP',
        description:
          'دو نوع بار کاری با خواسته‌های کاملاً متفاوت: تعداد زیاد عملیات کوچک با تأخیر چند میلی‌ثانیه‌ای در برابر تعداد کم عملیات روی میلیون‌ها ردیف. تفاوت اصلی در شکل ذخیره‌سازی است، نه فقط سرعت.',
        readingTime: 4,
        sectionId: 'clickhouse-2-chapter-1',
        status: 'published',
      },
      {
        id: 'clickhouse-2-columnar',
        slug: 'clickhouse-2-columnar',
        title: 'ذخیره‌سازی ستونی، از شهود تا عمل',
        description:
          'با یک جدول چهار ستونی می‌بینیم چرا خواندن ستونی فقط بخشی از داده را از دیسک می‌آورد، چرا فشرده‌سازی بهتر جواب می‌دهد و پردازش برداری چطور میلیاردها ردیف را در چند ثانیه جمع می‌زند.',
        readingTime: 4,
        sectionId: 'clickhouse-2-chapter-1',
        status: 'published',
      },
      {
        id: 'clickhouse-2-architecture',
        slug: 'clickhouse-2-architecture',
        title: 'نمای کلی معماری ClickHouse و جایگاه آن در پشته‌ی داده',
        description:
          'یک فرآیند ClickHouse همزمان کوئری می‌پذیرد، روی part ها و merge ها و TTL کار می‌کند و نگهداری را در پس‌زمینه انجام می‌دهد. جای آن در معماری بانک آرین کنار جریان اصلی است، نه روی آن.',
        readingTime: 4,
        sectionId: 'clickhouse-2-chapter-1',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-2-chapter-2',
    title: 'نصب و راه‌اندازی',
    description:
      'نصب باینری روی لینوکس، اجرای Docker با volume و شبکهٔ درست، شناخت مسیرهای تنظیمات و داده، و کار روزمره با clickhouse-client تا اولین کوئری.',
    lessons: [
      {
        id: 'clickhouse-2-binary-install',
        slug: 'clickhouse-2-binary-install',
        title: 'نصب با باینری روی لینوکس',
        description:
          'روی یک ماشین Ubuntu با ۸ هسته، ۳۲ گیگابایت رم و SSD شروع می‌کنیم: افزودن مخزن رسمی یا نصب آفلاین بستهٔ deb، مدیریت سرویس با systemd، کاربر clickhouse، گوش دادن روی loopback و بررسی با SELECT 1.',
        readingTime: 5,
        sectionId: 'clickhouse-2-chapter-2',
        status: 'published',
      },
      {
        id: 'clickhouse-2-docker-install',
        slug: 'clickhouse-2-docker-install',
        title: 'نصب با Docker',
        description:
          'دو تلهٔ Docker در ClickHouse: نگهداری داده با volume های جدا برای داده، تنظیمات و لاگ، و تصویر رسمی که هم سرور دارد هم کلاینت. به‌علاوه شبکهٔ مشترک با Kafka و انتخاب بین باینری و Docker.',
        readingTime: 5,
        sectionId: 'clickhouse-2-chapter-2',
        status: 'published',
      },
      {
        id: 'clickhouse-2-config-layout',
        slug: 'clickhouse-2-config-layout',
        title: 'ساختار دایرکتوری و فایل‌های تنظیمات',
        description:
          'سه مسیر مهم ClickHouse: تنظیمات در /etc/clickhouse-server با config.xml و users.xml و پوشه‌های config.d و users.d، داده در /var/lib/clickhouse با data و metadata و store، و لاگ در /var/log/clickhouse-server.',
        readingTime: 5,
        sectionId: 'clickhouse-2-chapter-2',
        status: 'published',
      },
      {
        id: 'clickhouse-2-client',
        slug: 'clickhouse-2-client',
        title: 'clickhouse-client و اولین کوئری',
        description:
          'اتصال با پروتکل بومی، تفاوت semicolon با psql، دستورهای روزمره مثل SHOW و DESCRIBE، جدول‌های سیستمی system.parts و system.tables، انتخاب FORMAT خروجی و عادت‌های خوب برای کوئری‌زدن.',
        readingTime: 5,
        sectionId: 'clickhouse-2-chapter-2',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-2-chapter-3',
    title: 'مدل داده و طراحی جدول',
    description:
      'انتخاب نوع داده‌های دقیق و کم‌هزینه، پرهیز از Nullable گران، تفاوت ORDER BY با کلید اصلی و ایندکس خلوت گرنول‌ها، پارتیشن‌بندی برای مدیریت داده، و ساخت اولین جدول بانک آرین.',
    lessons: [
      {
        id: 'clickhouse-2-data-types',
        slug: 'clickhouse-2-data-types',
        title: 'انتخاب نوع داده، جایی که پول از دست می‌رود',
        description:
          'چرا مبلغ باید Decimal باشد نه Float، چرا اعداد صحیح را باریک می‌گیریم، LowCardinality چه وقت کمک می‌کند و چه وقت دیکشنری گران می‌شود، و تفاوت String با FixedString.',
        readingTime: 5,
        sectionId: 'clickhouse-2-chapter-3',
        status: 'published',
      },
      {
        id: 'clickhouse-2-nullable',
        slug: 'clickhouse-2-nullable',
        title: 'Nullable، و چرا از آن فرار می‌کنیم',
        description:
          'Nullable در ClickHouse کار می‌کند اما یک بیت‌نقشه جدا برای هر ردیف نگه می‌دارد: خواندن گران‌تر و فشرده‌سازی بدتر. راه‌های جایگزین مثل مقدار پیش‌فرض معنادار و ستون بولی جداگانه.',
        readingTime: 5,
        sectionId: 'clickhouse-2-chapter-3',
        status: 'published',
      },
      {
        id: 'clickhouse-2-order-by',
        slug: 'clickhouse-2-order-by',
        title: 'ORDER BY و کلید اصلی، برخلاف آنچه می‌شناسید',
        description:
          'در ClickHouse کلید مرتب‌سازی یکتایی نیست؛ تعیین می‌کند داده روی دیسک چطور مرتب شود. ایندکس خلوت گرنول‌ها چطور کار می‌کند و چرا ترتیب ستون‌ها در ORDER BY همه‌چیز را عوض می‌کند.',
        readingTime: 6,
        sectionId: 'clickhouse-2-chapter-3',
        status: 'published',
      },
      {
        id: 'clickhouse-2-partition',
        slug: 'clickhouse-2-partition',
        title: 'PARTITION BY، تقسیم داده برای مدیریت نه برای سرعت',
        description:
          'پارتیشن در ClickHouse پوشه‌های جدا روی دیسک است و عمدتاً ابزار مدیریت داده است: حذف سریع داده قدیمی، کنترل تعداد پارتیشن‌ها و هم‌راستایی با TTL.',
        readingTime: 5,
        sectionId: 'clickhouse-2-chapter-3',
        status: 'published',
      },
      {
        id: 'clickhouse-2-first-table',
        slug: 'clickhouse-2-first-table',
        title: 'ساخت اولین جدول بانک آرین و بررسی آن',
        description:
          'همه تصمیم‌های فصل را روی هم می‌گذاریم: تعریف جدول تراکنش‌ها با MergeTree، بررسی با DESCRIBE TABLE و system.parts، درج دسته‌ای و پرهیز از Too many parts.',
        readingTime: 6,
        sectionId: 'clickhouse-2-chapter-3',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-2-chapter-4',
    title: 'موتور ذخیره‌سازی MergeTree و چرخه‌ی merge',
    description:
      'از لحظه‌ی رسیدن یک INSERT تا ساخت part روی دیسک و ادغام پس‌زمینه؛ درج دسته‌ای و مرز Too many parts، خانواده‌ی موتورهای MergeTree، TTL و mutation، و پایش آنچه پشت صحنه می‌گذرد.',
    lessons: [
      {
        id: 'clickhouse-2-merge-tree',
        slug: 'clickhouse-2-merge-tree',
        title: 'داخل MergeTree، از درج تا دیسک',
        description:
          'هر INSERT یک part مستقل می‌سازد: فایل جدا برای هر ستون، مرتب بر اساس ORDER BY و ایندکس خلوت گرنول‌ها. درج چیزی را بازنویسی نمی‌کند و حلقه‌ی merge در پس‌زمینه بخش‌های کوچک را ادغام می‌کند.',
        readingTime: 6,
        sectionId: 'clickhouse-2-chapter-4',
        status: 'published',
      },
      {
        id: 'clickhouse-2-batching',
        slug: 'clickhouse-2-batching',
        title: 'درج درست، درج غلط و مرز Too many parts',
        description:
          'درج ردیف‌به‌ردیف سریع‌ترین راه خراب کردن جدول است. قاعده‌ی دسته‌های ده‌هزار تا یک‌میلیون ردیفی، بافر در سمت تولیدکننده، مرز درج‌های هم‌زمان و پرهیز از دسته‌های بیش‌ازحد بزرگ.',
        readingTime: 6,
        sectionId: 'clickhouse-2-chapter-4',
        status: 'published',
      },
      {
        id: 'clickhouse-2-engines',
        slug: 'clickhouse-2-engines',
        title: 'خانواده‌ی MergeTree، یک موتور نیست، یک خانواده است',
        description:
          'تفاوت منطق ادغام در ReplacingMergeTree، SummingMergeTree، AggregatingMergeTree، CollapsingMergeTree و VersionedCollapsingMergeTree و اینکه چرا این‌ها ابزار فشرده‌سازی در زمان merge‌اند، نه شبیه‌سازی UPDATE.',
        readingTime: 7,
        sectionId: 'clickhouse-2-chapter-4',
        status: 'published',
      },
      {
        id: 'clickhouse-2-ttl-mutation',
        slug: 'clickhouse-2-ttl-mutation',
        title: 'TTL، mutation و حذف داده',
        description:
          'TTL حذف خودکار داده‌ی قدیمی و ستون‌ها را هم‌گام با merge انجام می‌دهد و در هم‌راستایی با پارتیشن ارزان می‌شود. در مقابل، mutation کل بخش‌ها را برای تغییر یک ردیف بازنویسی می‌کند و باید استثنا بماند.',
        readingTime: 6,
        sectionId: 'clickhouse-2-chapter-4',
        status: 'published',
      },
      {
        id: 'clickhouse-2-observability',
        slug: 'clickhouse-2-observability',
        title: 'دیدن آنچه در پس‌زمینه می‌گذرد',
        description:
          'سه جدول سیستمی system.parts، system.merges و system.mutations و سه کوئری پایش ثابت بانک آرین برای تعداد بخش‌های فعال، ادغام‌های در حال اجرا و حجم دیسک بر حسب ماه.',
        readingTime: 6,
        sectionId: 'clickhouse-2-chapter-4',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-2-chapter-5',
    title: 'درج داده و جریان داده: از فایل تا Kafka',
    description:
      'الگوهای درج از فایل، درج ناهمگام و جریان Kafka؛ Materialized View به‌عنوان تریگر تجمیع روی درج؛ موتور Kafka و زنجیرهٔ رسیدن داده به MergeTree؛ CDC از PostgreSQL؛ و تضمین حداقل یک بار، تحمل تکرار و پایش خط لوله.',
    lessons: [
      {
        id: 'clickhouse-2-ingestion-patterns',
        slug: 'clickhouse-2-ingestion-patterns',
        title: 'الگوی درج، انتخاب بین دسته، بافر و درج ناهمگام',
        description:
          'داده از کجا می‌آید و با چه شکلی باید به ClickHouse برسد: بارگذاری دسته‌ای از فایل، درج ناهمگام با بافر سمت سرور، یا جریان از صف؛ و اینکه چه کسی باید مالک دسته‌بندی باشد.',
        readingTime: 6,
        sectionId: 'clickhouse-2-chapter-5',
        status: 'published',
      },
      {
        id: 'clickhouse-2-materialized-view',
        slug: 'clickhouse-2-materialized-view',
        title: 'Materialized View، درگاه تجمیع روی درج',
        description:
          'Materialized View در ClickHouse یک کوئری ذخیره‌شده نیست، تریگری روی درج است که هر بلوک تازه را می‌بیند و نتیجه را در جدول مقصد می‌نویسد؛ با الگوی تجمیع دقیقه‌ای بانک آرین.',
        readingTime: 7,
        sectionId: 'clickhouse-2-chapter-5',
        status: 'published',
      },
      {
        id: 'clickhouse-2-kafka-engine',
        slug: 'clickhouse-2-kafka-engine',
        title: 'موتور Kafka، جدولی که خودش صف نیست',
        description:
          'جدول Kafka یک مصرف‌کننده از تاپیک است، نه انبار داده. زنجیرهٔ جدول Kafka، Materialized View و جدول MergeTree، انتخاب گروه مصرف‌کننده، مدیریت پیام خراب و اندازهٔ بلوک.',
        readingTime: 7,
        sectionId: 'clickhouse-2-chapter-5',
        status: 'published',
      },
      {
        id: 'clickhouse-2-cdc-postgres',
        slug: 'clickhouse-2-cdc-postgres',
        title: 'CDC از PostgreSQL بانک آرین',
        description:
          'چرا استخراج دوره‌ای برای هستهٔ تراکنش کافی نیست و CDC با Debezium چگونه حذف و به‌روزرسانی را کامل و مرتب می‌رساند؛ چرا هویت کسب‌وکار از هسته می‌آید، و چرا مقصد باید تاریخچهٔ append-only باشد و جدول وضعیت از آن کنترل‌شده بازسازی شود.',
        readingTime: 7,
        sectionId: 'clickhouse-2-chapter-5',
        status: 'published',
      },
      {
        id: 'clickhouse-2-delivery-monitoring',
        slug: 'clickhouse-2-delivery-monitoring',
        title: 'تضمین تحویل، تکرار و پایش خط لوله',
        description:
          'پاسخ صادقانه به سؤال «هیچ تراکنشی گم نمی‌شود؟»: تضمین حداقل یک بار، تحمل تکرار در تاریخچه، بازسازی کنترل‌شدهٔ جدول وضعیت، پایش lag و جدول خطا، و شغل شبانهٔ تطبیق با تعریف واحد روی PostgreSQL.',
        readingTime: 7,
        sectionId: 'clickhouse-2-chapter-5',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-2-chapter-6',
    title: 'کوئری، مدل‌سازی تحلیلی و بهینه‌سازی',
    description:
      'خواندن کوئری به سبک ClickHouse، مدل ستاره‌ای با جدول واقعی پهن و جدول متریک جمع‌پذیر، ابزارهای عملی بهینه‌سازی از فیلتر تا PREWHERE، خواندن EXPLAIN و system.query_log، و تصمیم‌گیری برای تغییر ساختار جدول.',
    lessons: [
      {
        id: 'clickhouse-2-query-reading',
        slug: 'clickhouse-2-query-reading',
        title: 'خواندن کوئری به سبک ClickHouse',
        description:
          'چرا کوئری کند در ClickHouse یعنی داده‌ی بیشتری از لازم خوانده شد؛ سه علت اصلی، ترتیب اجرا و مزیت ستون‌محوری، ممنوعیت SELECT *، هزینهٔ JOIN و تفاوت WHERE با HAVING.',
        readingTime: 6,
        sectionId: 'clickhouse-2-chapter-6',
        status: 'published',
      },
      {
        id: 'clickhouse-2-star-metric',
        slug: 'clickhouse-2-star-metric',
        title: 'مدل ستاره‌ای در ClickHouse، جدول واقعی و جدول متریک',
        description:
          'تفاوت مدل ستاره‌ای کلاسیک با جدول واقعی پهن و ابعاد تخت با LowCardinality؛ جدول‌های متریک از طریق Materialized View؛ و جمع‌پذیری متریک‌ها با حالت تجمیعی، جمع و شمارش، و صورت و مخرج.',
        readingTime: 7,
        sectionId: 'clickhouse-2-chapter-6',
        status: 'published',
      },
      {
        id: 'clickhouse-2-query-optimization',
        slug: 'clickhouse-2-query-optimization',
        title: 'بهینه‌سازی نوشتن کوئری، از فیلتر تا PREWHERE',
        description:
          'چهار ابزار عملی برای خواندن کمتر از دیسک: فیلتر روی پیشوند ORDER BY و داستان گزارش کد ملی، PREWHERE برای شرط‌های سبک و گزینشی، تجمیع مرحله‌ای، و محدود کردن زمان با پارتیشن.',
        readingTime: 6,
        sectionId: 'clickhouse-2-chapter-6',
        status: 'published',
      },
      {
        id: 'clickhouse-2-explain-plan',
        slug: 'clickhouse-2-explain-plan',
        title: 'EXPLAIN و خواندن پلن در ClickHouse',
        description:
          'سه سطح EXPLAIN و EXPLAIN SYNTAX، پلن اجرا با EXPLAIN PLAN و actions=1، عدد تصمیم‌ساز EXPLAIN ESTIMATE برای دیدن تعداد بخش‌های خوانده‌شده، و پایش کوئری‌های سنگین با system.query_log.',
        readingTime: 6,
        sectionId: 'clickhouse-2-chapter-6',
        status: 'published',
      },
      {
        id: 'clickhouse-2-table-optimization',
        slug: 'clickhouse-2-table-optimization',
        title: 'بهینه‌سازی با نگاه به ساختار جدول، نه فقط پلن',
        description:
          'سه نشانه‌ی وقت تغییر جدول: ساخت جدول دوم با ORDER BY مناسب، جدول متریک برای بازه‌های بزرگ، و جدول همراه برای ستون‌های سنگین؛ به‌همراه هشدار اندازه‌گیری به‌جای حدس و جمع‌بندی فصل.',
        readingTime: 6,
        sectionId: 'clickhouse-2-chapter-6',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-2-chapter-7',
    title: 'عملیات، پایش، بکاپ و مقیاس‌پذیری',
    description:
      'نگاه عملیاتی به سرور و کارهای پس‌زمینه، پایش سلامت سیستم و سلامت داده، سه لایهٔ بکاپ و بازیابی آزمایش‌شده، مقیاس عمودی و کلاستر با Keeper، دام‌های کوئری توزیع‌شده، و ارتقای نسخه، تغییر ساختار و پاسخ به حادثه.',
    lessons: [
      {
        id: 'clickhouse-2-operations',
        slug: 'clickhouse-2-operations',
        title: 'نگاه عملیاتی به ClickHouse، آنچه سرور واقعاً انجام می‌دهد',
        description:
          'ادغام بخش‌ها، TTL، تکثیر و رقابت آن‌ها با کوئری‌های گزارش؛ شکل بخش‌ها، کاهش هم‌زمانی کارهای پس‌زمینه در بازه‌های حساس و تشخیص وقتی صف ادغام تخلیه نمی‌شود.',
        readingTime: 6,
        sectionId: 'clickhouse-2-chapter-7',
        status: 'published',
      },
      {
        id: 'clickhouse-2-monitoring',
        slug: 'clickhouse-2-monitoring',
        title: 'پایش، چه چیزی را و با چه فرکانسی',
        description:
          'تفکیک سلامت سیستم از سلامت داده؛ system.metrics، system.events، system.query_log، system.parts و system.merges؛ تازگی داده، تطبیق با منبع، هشدارهای معنادار و محدود کردن عمر جدول‌های سیستمی.',
        readingTime: 7,
        sectionId: 'clickhouse-2-chapter-7',
        status: 'published',
      },
      {
        id: 'clickhouse-2-backup',
        slug: 'clickhouse-2-backup',
        title: 'بکاپ و بازیابی، چه چیزی را و چگونه',
        description:
          'سه لایهٔ بکاپ: بازسازی از منبع، BACKUP بومی جدول‌های کوچک و ارزشمند، و DDL و پیکربندی در مخزن کد؛ بازیابی آزمایشی، نگهداری نسخه‌ها و بکاپ کلاستر با ON CLUSTER یا شاردبه‌شارد.',
        readingTime: 6,
        sectionId: 'clickhouse-2-chapter-7',
        status: 'published',
      },
      {
        id: 'clickhouse-2-scaling',
        slug: 'clickhouse-2-scaling',
        title: 'مقیاس‌پذیری، عمودی، افقی و کلاستر',
        description:
          'تشخیص گلوگاه دیسک و حافظه و پردازنده، مقیاس عمودی و مدیریت سقف حافظه، تفاوت تکثیر و شاردینگ، ساخت کلاستر با ReplicatedMergeTree و Distributed، نقش Keeper و quorum و هزینه‌های کلاستر.',
        readingTime: 7,
        sectionId: 'clickhouse-2-chapter-7',
        status: 'published',
      },
      {
        id: 'clickhouse-2-distributed-queries',
        slug: 'clickhouse-2-distributed-queries',
        title: 'کوئری‌های توزیع‌شده و دام‌های آن',
        description:
          'جدول منطقی در برابر جدول محلی، دام JOIN توزیع‌شده و GLOBAL JOIN، تجمیع دو مرحله‌ای و ذخیرهٔ حالت avgState و uniqState، و حذف و تغییر ساختار روی جدول محلی با ON CLUSTER.',
        readingTime: 7,
        sectionId: 'clickhouse-2-chapter-7',
        status: 'published',
      },
      {
        id: 'clickhouse-2-maintenance',
        slug: 'clickhouse-2-maintenance',
        title: 'ارتقا، تغییر ساختار و کارهای روزمره‌ی تیم',
        description:
          'ارتقای نسخه با تست روی دادهٔ واقعی و ارتقای Rolling، تغییر ساختار جدول در کلاستر، چک‌لیست پنج‌قدمی پاسخ به حادثه، گزارش پس از حادثه و عادت‌های روزمره و هفتگی تیم.',
        readingTime: 7,
        sectionId: 'clickhouse-2-chapter-7',
        status: 'published',
      },
    ],
  },
  {
    id: 'clickhouse-2-chapter-8',
    title: 'پروژهٔ عملی سرتاسری برای بانک آرین',
    description:
      'همهٔ تصمیم‌های فصل‌های قبل در یک پروژهٔ سرتاسری کنار هم: پنج پرسش تحلیلی و تعریف پاسخ درست، تاریخچهٔ رویدادهای وضعیت و جدول وضعیت بازسازی‌شده، خط لولهٔ ورود داده با قرارداد واحد، جدول‌های تجمیعی متصل به پرسش‌ها، مسیر صریح کوئری، و یادداشت تصمیم معماری و پایش.',
    lessons: [
      {
        id: 'clickhouse-2-project-questions',
        slug: 'clickhouse-2-project-questions',
        title: 'پروژهٔ سرتاسری، پنج پرسشی که همه‌چیز را می‌سازند',
        description:
          'پنج پرسش واقعی بانک آرین و اینکه هر پرسش چه دانه‌بندی زمانی و چه ابعاد گروه‌بندی می‌خواهد؛ چرا طراحی جدول باید بعد از نوشتن پرسش‌ها شروع شود، نه قبل از آن.',
        readingTime: 5,
        sectionId: 'clickhouse-2-chapter-8',
        status: 'published',
      },
      {
        id: 'clickhouse-2-raw-table',
        slug: 'clickhouse-2-raw-table',
        title: 'طراحی جدول تاریخچه، جدول وضعیت و جدول مشتری',
        description:
          'ساختار تاریخچهٔ رویدادهای وضعیت با Decimal و LowCardinality، جدول tx_state که کنترل‌شده از تاریخچه بازسازی می‌شود، جدول نازک مشتری با customer_id به‌جای کد ملی، و انتخاب کلید مرتب‌سازی برای پرسش‌های شعبه و زمان.',
        readingTime: 6,
        sectionId: 'clickhouse-2-chapter-8',
        status: 'published',
      },
      {
        id: 'clickhouse-2-pipeline',
        slug: 'clickhouse-2-pipeline',
        title: 'خط لولهٔ ورود داده، از سه منبع تا یک تاریخچه',
        description:
          'سه مسیر ورود داده به یک تاپیک Kafka و یک قرارداد واحد، موتور Kafka و ویوی افزودنی، رابطهٔ فایل تسویه با CDC، حدود تضمین حداقل یک بار، و بازسازی کنترل‌شدهٔ جدول وضعیت به‌جای زنجیرهٔ حذف تکرار.',
        readingTime: 6,
        sectionId: 'clickhouse-2-chapter-8',
        status: 'published',
      },
      {
        id: 'clickhouse-2-aggregates',
        slug: 'clickhouse-2-aggregates',
        title: 'جدول‌های تجمیعی، از پرسش‌ها تا تصمیم ساخت',
        description:
          'جدول روزانهٔ شعبه و کانال، جدول مشتری و ماه، تصمیم «فعلاً جدول هفتگی نسازیم» با مقایسهٔ جمع و شمارش روزانه، و جدول نظارتی ماهانه که رد شد؛ هر جدول متصل به یک پرسش و یک تصمیم.',
        readingTime: 6,
        sectionId: 'clickhouse-2-chapter-8',
        status: 'published',
      },
      {
        id: 'clickhouse-2-query-routes',
        slug: 'clickhouse-2-query-routes',
        title: 'مسیر کوئری داشبورد و گزارش‌ها',
        description:
          'نوشتن صریح مسیر هر گزارش از جدول تجمیعی تا استثنای جدول خام، قانون «از کدام جدول و چرا»، و ویوهای سطح گزارش برای ثابت نگه داشتن نام و ستون‌ها.',
        readingTime: 5,
        sectionId: 'clickhouse-2-chapter-8',
        status: 'published',
      },
      {
        id: 'clickhouse-2-runbook',
        slug: 'clickhouse-2-runbook',
        title: 'چک‌لیست عملیاتی، پایش و یادداشت تصمیم معماری',
        description:
          'پایش سه سطح داده، خط لوله و سیستم؛ پنج قدم چک‌لیست حادثه؛ نگهداری ماهانه؛ و یادداشت تصمیم معماری پروژه با انتخاب فعلی، گزینه‌های ردشده، فرض‌ها، ریسک باقی‌مانده و محرک بازنگری.',
        readingTime: 6,
        sectionId: 'clickhouse-2-chapter-8',
        status: 'published',
      },
    ],
  },
]

export const clickhouse2Course: Course = {
  id: 'clickhouse-2',
  slug: 'clickhouse-2',
  title: 'آموزش ClickHouse (نسخهٔ دوم)',
  shortTitle: 'ClickHouse 2',
  description:
    'از بحران گزارش‌گیری در بانک آرین تا معماری و جایگاه ClickHouse در پشته‌ی داده؛ نسخه‌ی دوم دوره‌ی ClickHouse با روایت فصل‌به‌فصل، تمرکز بر اصول طراحی و یک پروژه‌ی عملی سرتاسری.',
  longDescription:
    'نسخه‌ی دوم دوره‌ی ClickHouse با یک روایت تازه شروع می‌شود: بانکی با ده شعبه و روزانه چهار میلیون تراکنش که روی PostgreSQL به مشکل گزارش‌گیری می‌خورد. در فصل اول می‌بینیم چرا تفاوت OLTP و OLAP ساختاری است، ذخیره‌سازی ستونی چه مزیت‌ها و هزینه‌هایی دارد و ClickHouse دقیقاً کجای معماری داده قرار می‌گیرد. فصل‌های بعدی به نصب و راه‌اندازی و طراحی جدول می‌پردازند: نوع داده‌ها، Nullable، ORDER BY، پارتیشن‌بندی و ساخت اولین جدول. فصل چهارم سراغ قلب موتور می‌رود: ساخت part و چرخه‌ی merge، درج دسته‌ای و مرز Too many parts، خانواده‌ی MergeTree، TTL و mutation و پایش پس‌زمینه. فصل پنجم مسیر رسیدن داده را دنبال می‌کند: بارگذاری از فایل، درج ناهمگام، Materialized View روی درج، موتور Kafka، CDC از PostgreSQL، و تضمین تحویل و پایش خط لوله. فصل ششم به کوئری، مدل‌سازی تحلیلی و بهینه‌سازی می‌پردازد: خواندن کوئری به سبک ClickHouse، جدول واقعی پهن و جدول متریک، بهینه‌سازی از فیلتر تا PREWHERE، خواندن EXPLAIN و system.query_log، و تغییر ساختار جدول بر اساس اندازه‌گیری. فصل هفتم سراغ بهره‌برداری می‌رود: کارهای پس‌زمینه و شکل بخش‌ها، پایش سلامت سیستم و سلامت داده، سه لایهٔ بکاپ و بازیابی آزمایش‌شده، مقیاس‌پذیری و کلاستر با Keeper، دام‌های کوئری توزیع‌شده، و ارتقای نسخه، تغییر ساختار و پاسخ به حادثه. فصل هشتم همهٔ این تصمیم‌ها را در یک پروژهٔ سرتاسری برای بانک آرین کنار هم می‌گذارد: از نوشتن پنج پرسش تحلیلی و تعریف پاسخ درست تا تاریخچهٔ رویدادهای وضعیت و جدول وضعیت بازسازی‌شده، خط لولهٔ Kafka با قرارداد واحد، جدول‌های تجمیعی متصل به پرسش‌ها، مسیر صریح کوئری و چک‌لیست پایش، حادثه و یادداشت تصمیم معماری.',
  level: 'از پایه تا عملیات',
  icon: 'clickhouse',
  sections: clickhouse2SectionsInput.map((section) => ({
    ...section,
    lessons: section.lessons.map((lesson) => ({ ...lesson, courseId: 'clickhouse-2' })),
  })),
}
