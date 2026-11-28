import type { Course, CourseSectionInput } from './types'

const dockerSectionsInput: CourseSectionInput[] = [
  {
    id: 'docker-basics',
    title: 'مبانی کانتینر',
    description:
      'چرا کانتینر به وجود آمد، چه تفاوتی با ماشین مجازی دارد و Docker چگونه روی امکانات لینوکس بنا شده است.',
    lessons: [
      {
        id: 'docker-why-containers',
        slug: 'docker-why-containers',
        title: 'مشکل چیست؟ از «روی سیستم من کار می‌کرد» تا کانتینر',
        description:
          'ریشهٔ درد «روی سیستم من کار می‌کرد»، داستان کتابخانه‌ها و تنظیمات محیطی و اینکه کانتینر چه بخشی از این درد را حل می‌کند.',
        readingTime: 9,
        sectionId: 'docker-basics',
        status: 'published',
      },
      {
        id: 'docker-vm-vs-container',
        slug: 'docker-vm-vs-container',
        title: 'VM در برابر کانتینر',
        description:
          'مقایسهٔ ماشین مجازی و کانتینر از نظر ایزوله‌سازی، سرعت، مصرف منابع و زمان راه‌اندازی، همراه با جدول تصمیم‌گیری.',
        readingTime: 9,
        sectionId: 'docker-basics',
        status: 'published',
      },
      {
        id: 'docker-linux-primitives',
        slug: 'docker-linux-primitives',
        title: 'زیرساخت لینوکس زیر کانتینر: Namespaces، Cgroups، Union Filesystem',
        description:
          'سه ستون کانتینر: جداسازی دید با Namespaces، محدودسازی منابع با Cgroups و لایه‌بندی فایل‌سیستم با Union File System.',
        readingTime: 12,
        sectionId: 'docker-basics',
        status: 'published',
      },
      {
        id: 'docker-architecture',
        slug: 'docker-architecture',
        title: 'معماری Docker: Client، Daemon، containerd، runc',
        description:
          'مسیر یک دستور docker run از CLI تا اجرای واقعی فرایند؛ نقش dockerd، containerd، shim و runc.',
        readingTime: 10,
        sectionId: 'docker-basics',
        status: 'published',
      },
      {
        id: 'docker-oci-standards',
        slug: 'docker-oci-standards',
        title: 'استانداردهای OCI و تفاوت Docker با Podman و containerd',
        description:
          'Image Spec و Runtime Spec چه چیزی را استاندارد کردند و چرا Docker دیگر تنها بازیگر این میدان نیست.',
        readingTime: 10,
        sectionId: 'docker-basics',
        status: 'published',
      },
      {
        id: 'docker-install',
        slug: 'docker-install',
        title: 'نصب Docker (Linux، Docker Desktop) و Rootless mode',
        description:
          'نصب روی لینوکس و دسکتاپ، تفاوت Docker Engine با Docker Desktop و اینکه Rootless mode چگونه امنیت را بالا می‌برد.',
        readingTime: 9,
        sectionId: 'docker-basics',
        status: 'published',
      },
      {
        id: 'docker-first-container',
        slug: 'docker-first-container',
        title: 'اولین کانتینر: docker run hello-world و بررسی آنچه اتفاق افتاد',
        description:
          'گام‌به‌گام دنبال کردن یک docker run ساده: pull، ساخت لایه قابل نوشتن، start و خروج؛ و خواندن خروجی‌ها.',
        readingTime: 9,
        sectionId: 'docker-basics',
        status: 'published',
      },
    ],
  },
  {
    id: 'docker-images-containers',
    title: 'کار با Image و Container',
    description:
      'مفهوم ایمیج و لایه‌ها، Registry، چرخه عمر کانتینر، گزینه‌های docker run و ابزارهای عیب‌یابی.',
    lessons: [
      {
        id: 'docker-images-layers',
        slug: 'docker-images-layers',
        title: 'Image چیست؟ Layer، Tag، Digest',
        description:
          'ایمیج به‌عنوان مجموعه‌ای از لایه‌های فقط‌خواندنی، تفاوت Tag و Digest و اینکه چرا Digest قابل اعتمادتر است.',
        readingTime: 10,
        sectionId: 'docker-images-containers',
        status: 'published',
      },
      {
        id: 'docker-registry',
        slug: 'docker-registry',
        title: 'Registry و Docker Hub، pull و push',
        description:
          'Registry چیست، مسیر نام‌گذاری ایمیج چگونه خوانده می‌شود و pull و push در عمل چه می‌کنند.',
        readingTime: 9,
        sectionId: 'docker-images-containers',
        status: 'published',
      },
      {
        id: 'docker-container-lifecycle',
        slug: 'docker-container-lifecycle',
        title: 'چرخه عمر کانتینر (create، start، stop، pause، rm)',
        description:
          'هر وضعیت کانتینر چه معنایی دارد، چه تفاوتی بین stop و kill است و چرا کانتینر متوقف‌شده هنوز فضای دیسک می‌گیرد.',
        readingTime: 9,
        sectionId: 'docker-images-containers',
        status: 'published',
      },
      {
        id: 'docker-run-options',
        slug: 'docker-run-options',
        title: 'گزینه‌های مهم docker run (-d، -it، --rm، --name، -e، -p)',
        description:
          'پرتکرارترین فلگ‌های docker run، معنی هرکدام و اشتباه‌های رایج در ترکیب آن‌ها.',
        readingTime: 10,
        sectionId: 'docker-images-containers',
        status: 'published',
      },
      {
        id: 'docker-inspect-debug',
        slug: 'docker-inspect-debug',
        title: 'مشاهده و عیب‌یابی: ps، logs، inspect، exec، stats، top، events',
        description:
          'جعبه‌ابزار روزمرهٔ Docker برای دیدن وضعیت، خواندن لاگ، ورود به کانتینر و پایش مصرف منابع.',
        readingTime: 11,
        sectionId: 'docker-images-containers',
        status: 'published',
      },
      {
        id: 'docker-cp-commit',
        slug: 'docker-cp-commit',
        title: 'کپی فایل (cp) و تغییر کانتینر در حال اجرا (commit و چرا توصیه نمی‌شود)',
        description:
          'انتقال فایل به و از کانتینر، ساخت ایمیج از یک کانتینر تغییرکرده و دلایل فنی و عملی پرهیز از commit.',
        readingTime: 9,
        sectionId: 'docker-images-containers',
        status: 'published',
      },
      {
        id: 'docker-save-load',
        slug: 'docker-save-load',
        title: 'ذخیره و انتقال Image بدون registry: save، load، export، import',
        description:
          'انتقال ایمیج در شبکه‌های بسته با save/load و تفاوت آن با export/import که فایل‌سیستم کانتینر را منتقل می‌کند.',
        readingTime: 10,
        sectionId: 'docker-images-containers',
        status: 'published',
      },
      {
        id: 'docker-prune',
        slug: 'docker-prune',
        title: 'پاک‌سازی منابع: prune و مدیریت فضای دیسک',
        description:
          'چرا دیسک Docker پر می‌شود، تفاوت dangling و unused و اینکه کدام prune چه چیزی را حذف می‌کند.',
        readingTime: 9,
        sectionId: 'docker-images-containers',
        status: 'published',
      },
    ],
  },
  {
    id: 'docker-dockerfile',
    title: 'ساخت Image با Dockerfile',
    description:
      'از دستورات پایه و Layer caching تا multi-stage، BuildKit، Buildx و انتخاب Base Image درست.',
    lessons: [
      {
        id: 'docker-dockerfile-basics',
        slug: 'docker-dockerfile-basics',
        title: 'ساختار Dockerfile و دستورات پایه',
        description:
          'FROM، RUN، COPY، ADD، WORKDIR، ENV، ARG و EXPOSE؛ هر دستور چه لایه‌ای می‌سازد و چه زمانی اجرا می‌شود.',
        readingTime: 11,
        sectionId: 'docker-dockerfile',
        status: 'published',
      },
      {
        id: 'docker-cmd-entrypoint',
        slug: 'docker-cmd-entrypoint',
        title: 'CMD در برابر ENTRYPOINT، فرم shell در برابر exec',
        description:
          'تفاوت CMD و ENTRYPOINT، رفتار فرم shell و exec و اینکه چرا سیگنال‌ها به PID 1 نمی‌رسند.',
        readingTime: 10,
        sectionId: 'docker-dockerfile',
        status: 'published',
      },
      {
        id: 'docker-build-context',
        slug: 'docker-build-context',
        title: 'Build Context و فایل .dockerignore',
        description:
          'Build Context چیست، چرا حجم آن مهم است و .dockerignore چگونه سرعت و امنیت build را بهتر می‌کند.',
        readingTime: 8,
        sectionId: 'docker-dockerfile',
        status: 'published',
      },
      {
        id: 'docker-layer-caching',
        slug: 'docker-layer-caching',
        title: 'Layer caching و ترتیب بهینه دستورات',
        description:
          'چگونه Docker کش را می‌شکند، چرا COPY وابستگی‌ها باید پیش از COPY کد بیاید و اثر آن بر زمان build.',
        readingTime: 9,
        sectionId: 'docker-dockerfile',
        status: 'published',
      },
      {
        id: 'docker-multistage',
        slug: 'docker-multistage',
        title: 'Multi-stage build',
        description:
          'جدا کردن مرحلهٔ build از مرحلهٔ اجرا برای کوچک‌تر و امن‌تر شدن ایمیج نهایی.',
        readingTime: 9,
        sectionId: 'docker-dockerfile',
        status: 'published',
      },
      {
        id: 'docker-base-images',
        slug: 'docker-base-images',
        title: 'انتخاب Base Image: alpine، slim، distroless، scratch',
        description:
          'مزایا و معایب هر خانواده Base Image و معیارهای انتخاب بر اساس زبان، امنیت و اندازه.',
        readingTime: 10,
        sectionId: 'docker-dockerfile',
        status: 'published',
      },
      {
        id: 'docker-arg-env',
        slug: 'docker-arg-env',
        title: 'ARG در برابر ENV و مدیریت متغیرهای زمان build',
        description:
          'دامنهٔ دید ARG و ENV، اولویت‌ها و اینکه چرا نباید رمز را در ARG نگه داشت.',
        readingTime: 9,
        sectionId: 'docker-dockerfile',
        status: 'published',
      },
      {
        id: 'docker-instruction-extras',
        slug: 'docker-instruction-extras',
        title: 'HEALTHCHECK، USER، LABEL، STOPSIGNAL، SHELL',
        description:
          'دستورهای تکمیلی Dockerfile و اثری که بر امنیت، سلامت و رفتار خاموش‌شدن کانتینر دارند.',
        readingTime: 9,
        sectionId: 'docker-dockerfile',
        status: 'published',
      },
      {
        id: 'docker-best-practices',
        slug: 'docker-best-practices',
        title: 'Best Practiceهای نوشتن Dockerfile و ابزار Hadolint',
        description:
          'قواعد عملی برای Dockerfile تمیز و قابل نگهداری، به‌همراه lint خودکار با Hadolint.',
        readingTime: 10,
        sectionId: 'docker-dockerfile',
        status: 'published',
      },
      {
        id: 'docker-build-languages',
        slug: 'docker-build-languages',
        title: 'Build برای زبان‌های مختلف (Go، Java، Python، Node.js، .NET)',
        description:
          'الگوهای عملی Dockerfile برای پنج اکوسیستم رایج، از کش وابستگی تا ایمیج نهایی کم‌حجم.',
        readingTime: 12,
        sectionId: 'docker-dockerfile',
        status: 'published',
      },
      {
        id: 'docker-buildkit',
        slug: 'docker-buildkit',
        title: 'BuildKit: cache mount، secret mount، SSH mount',
        description:
          'قابلیت‌های BuildKit برای build سریع‌تر و امن‌تر بدون نشت رمز به لایه‌های ایمیج.',
        readingTime: 10,
        sectionId: 'docker-dockerfile',
        status: 'published',
      },
      {
        id: 'docker-buildx',
        slug: 'docker-buildx',
        title: 'Buildx و ساخت Image چند معماری (amd64/arm64)',
        description:
          'ساخت ایمیج برای چند معماری با buildx، نقش QEMU و ثبت manifest چندمعماری.',
        readingTime: 10,
        sectionId: 'docker-dockerfile',
        status: 'published',
      },
      {
        id: 'docker-tagging',
        slug: 'docker-tagging',
        title: 'تگ‌گذاری و نسخه‌بندی (Semantic Versioning، چرا latest خطرناک است)',
        description:
          'استراتژی تگ‌گذاری پایدار، معنای Semantic Versioning و ریسک‌های استفاده از latest.',
        readingTime: 9,
        sectionId: 'docker-dockerfile',
        status: 'published',
      },
    ],
  },
  {
    id: 'docker-storage',
    title: 'ذخیره‌سازی (Storage)',
    description:
      'ماهیت زودگذر فایل‌سیستم کانتینر، Volume و Bind Mount، مجوزها و Storage Driver.',
    lessons: [
      {
        id: 'docker-filesystem-ephemeral',
        slug: 'docker-filesystem-ephemeral',
        title: 'فایل‌سیستم کانتینر و ماهیت زودگذر آن',
        description:
          'لایهٔ قابل نوشتن کانتینر چه می‌شود وقتی کانتینر حذف می‌شود و چرا داده باید بیرون از آن نگه‌داری شود.',
        readingTime: 8,
        sectionId: 'docker-storage',
        status: 'published',
      },
      {
        id: 'docker-volumes-binds',
        slug: 'docker-volumes-binds',
        title: 'Volume در برابر Bind Mount در برابر tmpfs',
        description:
          'سه روش اتصال ذخیره‌سازی، محل نگه‌داری داده و انتخاب درست برای هر سناریو.',
        readingTime: 10,
        sectionId: 'docker-storage',
        status: 'published',
      },
      {
        id: 'docker-volume-management',
        slug: 'docker-volume-management',
        title: 'ساخت و مدیریت Volume، Named Volume و Anonymous Volume',
        description:
          'تفاوت حجم نام‌دار و بی‌نام، چگونگی اتصال و اینکه چرا حجم‌های بی‌نام به‌سرعت زیاد می‌شوند.',
        readingTime: 9,
        sectionId: 'docker-storage',
        status: 'published',
      },
      {
        id: 'docker-volume-drivers',
        slug: 'docker-volume-drivers',
        title: 'Volume Driverها و ذخیره‌سازی شبکه‌ای (NFS و ...)',
        description:
          'اتصال Volume به ذخیره‌سازی شبکه‌ای و ماندگاری داده فراتر از یک ماشین.',
        readingTime: 9,
        sectionId: 'docker-storage',
        status: 'published',
      },
      {
        id: 'docker-volume-backup',
        slug: 'docker-volume-backup',
        title: 'Backup و Restore داده‌های Volume',
        description:
          'الگوی پشتیبان‌گیری از Volume با یک کانتینر کمکی و بازگردانی مطمئن داده.',
        readingTime: 9,
        sectionId: 'docker-storage',
        status: 'published',
      },
      {
        id: 'docker-permissions',
        slug: 'docker-permissions',
        title: 'مجوزها و مالکیت فایل (UID/GID، مشکل رایج Permission Denied)',
        description:
          'ریشهٔ خطای Permission Denied بین میزبان و کانتینر و راه‌حل‌های درست با UID/GID.',
        readingTime: 10,
        sectionId: 'docker-storage',
        status: 'published',
      },
      {
        id: 'docker-storage-drivers',
        slug: 'docker-storage-drivers',
        title: 'Storage Driverها (overlay2) و نحوه کار آن‌ها',
        description:
          'نحوهٔ ساخت تصویر نهایی از لایه‌ها با overlay2 و اثر آن بر کارایی و فضای دیسک.',
        readingTime: 9,
        sectionId: 'docker-storage',
        status: 'published',
      },
    ],
  },
  {
    id: 'docker-networking',
    title: 'شبکه (Networking)',
    description:
      'مدل شبکه Docker، درایورها، Port Publishing، DNS داخلی، iptables و عیب‌یابی شبکه.',
    lessons: [
      {
        id: 'docker-network-model',
        slug: 'docker-network-model',
        title: 'مدل شبکه Docker و Network Namespace',
        description:
          'هر کانتینر چگونه یک Network Namespace مستقل می‌گیرد و اتصال آن به دنیای بیرون چطور برقرار می‌شود.',
        readingTime: 10,
        sectionId: 'docker-networking',
        status: 'planned',
      },
      {
        id: 'docker-bridge',
        slug: 'docker-bridge',
        title: 'درایور bridge (پیش‌فرض و سفارشی) و تفاوت‌شان',
        description:
          'پل پیش‌فرض docker0، شبکه‌های bridge سفارشی و اینکه چرا DNS فقط در شبکه سفارشی کار می‌کند.',
        readingTime: 10,
        sectionId: 'docker-networking',
        status: 'planned',
      },
      {
        id: 'docker-network-drivers',
        slug: 'docker-network-drivers',
        title: 'درایورهای host، none، overlay، macvlan، ipvlan',
        description:
          'هر درایور چه مدلی از اتصال را فراهم می‌کند و کجا باید سراغ آن رفت.',
        readingTime: 11,
        sectionId: 'docker-networking',
        status: 'planned',
      },
      {
        id: 'docker-port-publishing',
        slug: 'docker-port-publishing',
        title: 'Port Publishing و NAT (چطور -p کار می‌کند؟)',
        description:
          'مسیر بسته از میزبان تا کانتینر با DNAT و اینکه تفاوت -p و EXPOSE چیست.',
        readingTime: 10,
        sectionId: 'docker-networking',
        status: 'planned',
      },
      {
        id: 'docker-dns-discovery',
        slug: 'docker-dns-discovery',
        title: 'DNS داخلی و Service Discovery بین کانتینرها',
        description:
          'چگونه کانتینرها همدیگر را با نام پیدا می‌کنند و DNS داخلی Docker چطور کار می‌کند.',
        readingTime: 9,
        sectionId: 'docker-networking',
        status: 'planned',
      },
      {
        id: 'docker-connectivity',
        slug: 'docker-connectivity',
        title: 'ارتباط کانتینرها با یکدیگر و با دنیای بیرون',
        description:
          'مسیر ترافیک کانتینر به کانتینر، به میزبان و به اینترنت، و نقش NAT و forwarding.',
        readingTime: 9,
        sectionId: 'docker-networking',
        status: 'planned',
      },
      {
        id: 'docker-iptables',
        slug: 'docker-iptables',
        title: 'Docker و iptables/nftables (چرا Docker قوانین فایروال را دور می‌زند)',
        description:
          'زنجیره‌های DOCKER در iptables، ترتیب ارزیابی قوانین و اینکه چرا پورت منتشرشده از فایروال عبور می‌کند.',
        readingTime: 11,
        sectionId: 'docker-networking',
        status: 'planned',
      },
      {
        id: 'docker-network-troubleshooting',
        slug: 'docker-network-troubleshooting',
        title: 'عیب‌یابی شبکه (nsenter، tcpdump، curl، nslookup داخل کانتینر)',
        description:
          'ابزارهای عملی برای ردیابی مشکل شبکه از داخل کانتینر و از روی میزبان.',
        readingTime: 10,
        sectionId: 'docker-networking',
        status: 'planned',
      },
      {
        id: 'docker-ipv6',
        slug: 'docker-ipv6',
        title: 'IPv6 در Docker',
        description:
          'فعال‌سازی IPv6 برای شبکه‌ها و کانتینرها و نکات سازگاری.',
        readingTime: 8,
        sectionId: 'docker-networking',
        status: 'planned',
      },
    ],
  },
  {
    id: 'docker-compose',
    title: 'Docker Compose',
    description:
      'تعریف برنامهٔ چندکانتینری، متغیرها، وابستگی‌ها، محیط توسعه و پروژهٔ عملی.',
    lessons: [
      {
        id: 'docker-compose-why',
        slug: 'docker-compose-why',
        title: 'چرا Compose؟ مفهوم برنامه چندکانتینری',
        description:
          'چرا اجرای چند docker run دستی کافی نیست و Compose چه چیزی را ساده می‌کند.',
        readingTime: 8,
        sectionId: 'docker-compose',
        status: 'planned',
      },
      {
        id: 'docker-compose-structure',
        slug: 'docker-compose-structure',
        title: 'ساختار compose.yaml (services، networks، volumes)',
        description:
          'اسکلت یک فایل Compose و نقش services، networks و volumes.',
        readingTime: 10,
        sectionId: 'docker-compose',
        status: 'planned',
      },
      {
        id: 'docker-compose-variables',
        slug: 'docker-compose-variables',
        title: 'متغیرها و فایل .env، و profiles',
        description:
          'جایگزینی متغیرها، اولویت .env و فعال‌سازی سرویس‌های اختیاری با profiles.',
        readingTime: 9,
        sectionId: 'docker-compose',
        status: 'planned',
      },
      {
        id: 'docker-compose-dependencies',
        slug: 'docker-compose-dependencies',
        title: 'وابستگی بین سرویس‌ها: depends_on، healthcheck، condition',
        description:
          'ترتیب راه‌اندازی سرویس‌ها و اینکه چرا depends_on به‌تنهایی آماده‌بودن را تضمین نمی‌کند.',
        readingTime: 10,
        sectionId: 'docker-compose',
        status: 'planned',
      },
      {
        id: 'docker-compose-scale',
        slug: 'docker-compose-scale',
        title: 'Scale، Restart Policy، و Resource Limit',
        description:
          'تغییر تعداد نسخه‌ها، سیاست راه‌اندازی مجدد و محدودسازی CPU و حافظه.',
        readingTime: 9,
        sectionId: 'docker-compose',
        status: 'planned',
      },
      {
        id: 'docker-compose-override',
        slug: 'docker-compose-override',
        title: 'Override و ترکیب چند فایل Compose (dev/prod)',
        description:
          'ترکیب فایل پایه با override برای محیط توسعه و تولید بدون تکرار.',
        readingTime: 9,
        sectionId: 'docker-compose',
        status: 'planned',
      },
      {
        id: 'docker-compose-watch',
        slug: 'docker-compose-watch',
        title: 'compose watch و محیط توسعه',
        description:
          'همگام‌سازی زندهٔ کد با کانتینر و تجربهٔ توسعهٔ سریع‌تر بدون rebuild دستی.',
        readingTime: 8,
        sectionId: 'docker-compose',
        status: 'planned',
      },
      {
        id: 'docker-compose-project',
        slug: 'docker-compose-project',
        title: 'پروژه عملی: وب‌اپ + دیتابیس + کش + reverse proxy',
        description:
          'یک استک واقعی با چهار سرویس، شبکه، Volume و پیکربندی reverse proxy.',
        readingTime: 12,
        sectionId: 'docker-compose',
        status: 'planned',
      },
      {
        id: 'docker-compose-to-k8s',
        slug: 'docker-compose-to-k8s',
        title: 'مسیر رسیدن از Compose به Kubernetes (Kompose و تفاوت مفهومی)',
        description:
          'آنچه از Compose به Kubernetes منتقل می‌شود، ابزار Kompose و شکاف‌های مفهومی.',
        readingTime: 9,
        sectionId: 'docker-compose',
        status: 'planned',
      },
    ],
  },
  {
    id: 'docker-security',
    title: 'امنیت',
    description:
      'مدل تهدید کانتینر، اجرای غیر root، Capabilities، اسکن ایمیج، Secret و امن‌سازی Daemon.',
    lessons: [
      {
        id: 'docker-security-threat-model',
        slug: 'docker-security-threat-model',
        title: 'مدل تهدید کانتینر: چه چیزی ایزوله است و چه چیزی نیست',
        description:
          'مرزهای واقعی ایزوله‌سازی کانتینر و اینکه کدام منابع با میزبان مشترک‌اند.',
        readingTime: 10,
        sectionId: 'docker-security',
        status: 'planned',
      },
      {
        id: 'docker-nonroot',
        slug: 'docker-nonroot',
        title: 'اجرا با کاربر غیر root و Rootless Docker',
        description:
          'چرا root داخل کانتینر خطرناک است و چگونه با USER و Rootless Docker ریسک را کم کنیم.',
        readingTime: 9,
        sectionId: 'docker-security',
        status: 'planned',
      },
      {
        id: 'docker-capabilities',
        slug: 'docker-capabilities',
        title: 'Linux Capabilities، Seccomp، AppArmor/SELinux',
        description:
          'کاهش سطح دسترسی فرایند با حذف Capabilities و اعمال پروفایل‌های Seccomp و MAC.',
        readingTime: 11,
        sectionId: 'docker-security',
        status: 'planned',
      },
      {
        id: 'docker-privileged',
        slug: 'docker-privileged',
        title: '--privileged، read-only، no-new-privileges و خطرات سوکت Docker',
        description:
          'فلگ‌های پرخطر، ریسک سوار کردن docker.sock و گزینه‌های سخت‌سازی کانتینر.',
        readingTime: 10,
        sectionId: 'docker-security',
        status: 'planned',
      },
      {
        id: 'docker-image-scanning',
        slug: 'docker-image-scanning',
        title: 'اسکن آسیب‌پذیری Image (Trivy، Grype، Docker Scout)',
        description:
          'پیدا کردن CVE در لایه‌های ایمیج و جایگاه اسکن در زنجیرهٔ تحویل.',
        readingTime: 9,
        sectionId: 'docker-security',
        status: 'planned',
      },
      {
        id: 'docker-sbom-signing',
        slug: 'docker-sbom-signing',
        title: 'SBOM و Image Signing (Cosign)',
        description:
          'فهرست اجزای نرم‌افزاری، امضای ایمیج و اعتبارسنجی پیش از استقرار.',
        readingTime: 9,
        sectionId: 'docker-security',
        status: 'planned',
      },
      {
        id: 'docker-secrets',
        slug: 'docker-secrets',
        title: 'مدیریت Secret (Build-time و Run-time)',
        description:
          'روش‌های درست رساندن رمز به build و runtime بدون ماندن آن در لایه‌های ایمیج.',
        readingTime: 9,
        sectionId: 'docker-security',
        status: 'planned',
      },
      {
        id: 'docker-daemon-security',
        slug: 'docker-daemon-security',
        title: 'امن‌سازی Docker Daemon (TLS، user namespace remapping)',
        description:
          'محافظت از خود Daemon با TLS و remap کردن کاربر root کانتینر به کاربری بی‌اختیار.',
        readingTime: 10,
        sectionId: 'docker-security',
        status: 'planned',
      },
      {
        id: 'docker-cis-benchmark',
        slug: 'docker-cis-benchmark',
        title: 'CIS Docker Benchmark',
        description:
          'چک‌لیست استاندارد سخت‌سازی Docker و ابزارهای ارزیابی انطباق.',
        readingTime: 9,
        sectionId: 'docker-security',
        status: 'planned',
      },
    ],
  },
  {
    id: 'docker-registry-distribution',
    title: 'Registry و توزیع Image',
    description:
      'Registryهای عمومی و خصوصی، احراز هویت، mirror، retention و انتقال در شبکهٔ بسته.',
    lessons: [
      {
        id: 'docker-registry-types',
        slug: 'docker-registry-types',
        title: 'Registryهای عمومی و خصوصی (Docker Hub، GHCR، Harbor، GitLab Registry)',
        description:
          'مقایسهٔ Registryهای رایج و معیارهای انتخاب برای تیم و سازمان.',
        readingTime: 9,
        sectionId: 'docker-registry-distribution',
        status: 'planned',
      },
      {
        id: 'docker-private-registry',
        slug: 'docker-private-registry',
        title: 'راه‌اندازی Registry خصوصی (registry:2 و Harbor)',
        description:
          'بالا آوردن Registry ساده با registry:2 و امکانات بیشتر Harbor.',
        readingTime: 10,
        sectionId: 'docker-registry-distribution',
        status: 'planned',
      },
      {
        id: 'docker-registry-auth-tls',
        slug: 'docker-registry-auth-tls',
        title: 'احراز هویت، TLS و Insecure Registry',
        description:
          'محافظت از Registry با TLS و احراز هویت و ریسک insecure registry.',
        readingTime: 9,
        sectionId: 'docker-registry-distribution',
        status: 'planned',
      },
      {
        id: 'docker-registry-mirror',
        slug: 'docker-registry-mirror',
        title: 'Registry Mirror و Pull-through Cache (مهم برای شبکه‌های محدود)',
        description:
          'کاهش وابستگی به اینترنت و افزایش سرعت pull با mirror و pull-through cache.',
        readingTime: 9,
        sectionId: 'docker-registry-distribution',
        status: 'planned',
      },
      {
        id: 'docker-registry-retention',
        slug: 'docker-registry-retention',
        title: 'Retention Policy، پاک‌سازی و Garbage Collection',
        description:
          'مدیریت رشد Registry با سیاست نگه‌داری و جمع‌آوری زباله.',
        readingTime: 9,
        sectionId: 'docker-registry-distribution',
        status: 'planned',
      },
      {
        id: 'docker-airgap-transfer',
        slug: 'docker-airgap-transfer',
        title: 'انتقال Image به شبکه بسته (airgap): save/load، skopeo، و crane',
        description:
          'انتقال قابل اعتماد ایمیج‌ها به محیط بدون اینترنت با ابزارهای تخصصی.',
        readingTime: 10,
        sectionId: 'docker-registry-distribution',
        status: 'planned',
      },
    ],
  },
  {
    id: 'docker-observability',
    title: 'لاگ، مانیتورینگ و عیب‌یابی',
    description:
      'Logging Driverها، پایش منابع، رویدادها، Debug بدون shell و بررسی OOM و Exit Code.',
    lessons: [
      {
        id: 'docker-logging-drivers',
        slug: 'docker-logging-drivers',
        title: 'Logging Driverها (json-file، local، journald، fluentd، syslog) و Log Rotation',
        description:
          'لاگ کانتینر کجا می‌رود، تفاوت درایورها و چرا بدون rotation دیسک پر می‌شود.',
        readingTime: 10,
        sectionId: 'docker-observability',
        status: 'planned',
      },
      {
        id: 'docker-monitoring',
        slug: 'docker-monitoring',
        title: 'مانیتورینگ کانتینر: docker stats، cAdvisor، Prometheus',
        description:
          'اندازه‌گیری مصرف منابع و ساختن پایش پایدار با cAdvisor و Prometheus.',
        readingTime: 10,
        sectionId: 'docker-observability',
        status: 'planned',
      },
      {
        id: 'docker-events-healthcheck',
        slug: 'docker-events-healthcheck',
        title: 'Docker Events و Healthcheck',
        description:
          'دنبال کردن رویدادهای Daemon و تعریف Healthcheck معنادار برای کانتینر.',
        readingTime: 9,
        sectionId: 'docker-observability',
        status: 'planned',
      },
      {
        id: 'docker-debug-no-shell',
        slug: 'docker-debug-no-shell',
        title: 'Debug کانتینر بدون shell (docker debug، nsenter، sidecar debug)',
        description:
          'ورود به کانتینرهای distroless و بدون shell با ابزارهای جایگزین.',
        readingTime: 10,
        sectionId: 'docker-observability',
        status: 'planned',
      },
      {
        id: 'docker-oom-exit-codes',
        slug: 'docker-oom-exit-codes',
        title: 'بررسی OOM Kill و Exit Codeها',
        description:
          'معنای کدهای خروج رایج و تشخیص کشته‌شدن کانتینر به‌خاطر کمبود حافظه.',
        readingTime: 9,
        sectionId: 'docker-observability',
        status: 'planned',
      },
      {
        id: 'docker-troubleshooting-checklist',
        slug: 'docker-troubleshooting-checklist',
        title: 'مشکلات رایج و راه‌حل‌ها (یک چک‌لیست)',
        description:
          'چک‌لیست گام‌به‌گام برای ریشه‌یابی مشکلات رایج Docker در عمل.',
        readingTime: 10,
        sectionId: 'docker-observability',
        status: 'planned',
      },
    ],
  },
  {
    id: 'docker-cicd',
    title: 'Docker در CI/CD',
    description:
      'ساخت ایمیج در pipeline، مقایسهٔ DinD و Kaniko، کش و استراتژی تگ‌گذاری.',
    lessons: [
      {
        id: 'docker-cicd-build',
        slug: 'docker-cicd-build',
        title: 'Build در GitLab CI/GitHub Actions',
        description:
          'الگوی پایهٔ ساخت و انتشار ایمیج در دو سیستم CI پرکاربرد.',
        readingTime: 10,
        sectionId: 'docker-cicd',
        status: 'planned',
      },
      {
        id: 'docker-dind-kaniko',
        slug: 'docker-dind-kaniko',
        title: 'Docker-in-Docker (DinD) در برابر Docker Socket در برابر Kaniko/BuildKit Rootless',
        description:
          'مقایسهٔ روش‌های build در CI از نظر امنیت، سرعت و پیچیدگی.',
        readingTime: 11,
        sectionId: 'docker-cicd',
        status: 'planned',
      },
      {
        id: 'docker-cicd-cache',
        slug: 'docker-cicd-cache',
        title: 'استفاده از Cache در Pipeline',
        description:
          'نگه‌داری کش build بین اجراهای pipeline برای کاهش زمان تحویل.',
        readingTime: 9,
        sectionId: 'docker-cicd',
        status: 'planned',
      },
      {
        id: 'docker-cicd-pipeline',
        slug: 'docker-cicd-pipeline',
        title: 'Pipeline کامل: Build ← Scan ← Test ← Push ← Deploy',
        description:
          'یک pipeline واقعی که ایمیج را می‌سازد، اسکن می‌کند، می‌آزماید و منتشر می‌کند.',
        readingTime: 11,
        sectionId: 'docker-cicd',
        status: 'planned',
      },
      {
        id: 'docker-cicd-tagging',
        slug: 'docker-cicd-tagging',
        title: 'استراتژی تگ‌گذاری و Promote کردن Image بین محیط‌ها',
        description:
          'تگ‌های مبتنی بر commit، promote کردن همان ایمیج و پرهیز از rebuild بین محیط‌ها.',
        readingTime: 9,
        sectionId: 'docker-cicd',
        status: 'planned',
      },
    ],
  },
  {
    id: 'docker-swarm',
    title: 'Docker Swarm (اختیاری و مختصر)',
    description:
      'جایگاه Swarm امروز، Service و Stack و مقایسهٔ صادقانه با Kubernetes.',
    lessons: [
      {
        id: 'docker-swarm-intro',
        slug: 'docker-swarm-intro',
        title: 'Swarm چیست و جایگاهش امروز',
        description:
          'مدل Swarm، موارد استفادهٔ باقی‌مانده و اینکه چرا کمتر انتخاب می‌شود.',
        readingTime: 8,
        sectionId: 'docker-swarm',
        status: 'planned',
      },
      {
        id: 'docker-swarm-services',
        slug: 'docker-swarm-services',
        title: 'Service، Stack، Overlay Network در Swarm',
        description:
          'مفاهیم اصلی Swarm و اجرای یک استک چندسرویسی.',
        readingTime: 9,
        sectionId: 'docker-swarm',
        status: 'planned',
      },
      {
        id: 'docker-swarm-secrets',
        slug: 'docker-swarm-secrets',
        title: 'Secret و Config در Swarm',
        description:
          'مدیریت رمز و پیکربندی در Swarm و تفاوت با رویکرد Kubernetes.',
        readingTime: 8,
        sectionId: 'docker-swarm',
        status: 'planned',
      },
      {
        id: 'docker-swarm-vs-k8s',
        slug: 'docker-swarm-vs-k8s',
        title: 'چرا بیشتر تیم‌ها به Kubernetes رفته‌اند (مقایسه صادقانه)',
        description:
          'مقایسهٔ واقع‌بینانهٔ Swarm و Kubernetes و معیارهای انتخاب.',
        readingTime: 9,
        sectionId: 'docker-swarm',
        status: 'planned',
      },
    ],
  },
  {
    id: 'docker-to-kubernetes',
    title: 'پل به Kubernetes',
    description:
      'Docker در برابر containerd و CRI-O، استاندارد CRI، ابزارهای crictl و nerdctl و نگاشت مفاهیم.',
    lessons: [
      {
        id: 'docker-vs-containerd-crio',
        slug: 'docker-vs-containerd-crio',
        title: 'Docker در برابر containerd در برابر CRI-O',
        description:
          'تفاوت نقش هر ابزار در زنجیرهٔ اجرای کانتینر و اینکه چرا Kubernetes از Docker فاصله گرفت.',
        readingTime: 10,
        sectionId: 'docker-to-kubernetes',
        status: 'planned',
      },
      {
        id: 'docker-cri',
        slug: 'docker-cri',
        title: 'CRI چیست؟ و چرا Kubernetes از Docker Shim جدا شد',
        description:
          'استاندارد CRI، تاریخچهٔ dockershim و مدل امروز Kubernetes.',
        readingTime: 9,
        sectionId: 'docker-to-kubernetes',
        status: 'planned',
      },
      {
        id: 'docker-crictl-nerdctl',
        slug: 'docker-crictl-nerdctl',
        title: 'ابزارهای crictl و nerdctl (معادل دستورات Docker)',
        description:
          'دستورهای معادل Docker در crictl و nerdctl و زمان استفاده از هرکدام.',
        readingTime: 9,
        sectionId: 'docker-to-kubernetes',
        status: 'planned',
      },
      {
        id: 'docker-vs-k8s-objects',
        slug: 'docker-vs-k8s-objects',
        title: 'تفاوت Image و Container در Docker با Pod و Deployment در Kubernetes',
        description:
          'نگاشت مفاهیم Docker به منابع Kubernetes و تفاوت‌های بنیادی.',
        readingTime: 10,
        sectionId: 'docker-to-kubernetes',
        status: 'planned',
      },
      {
        id: 'docker-secure-k8s',
        slug: 'docker-secure-k8s',
        title: 'کانتینرهای بدون root و Read-only برای اجرای امن‌تر در Kubernetes',
        description:
          'به‌کارگیری اصول امنیتی Docker در Kubernetes با securityContext.',
        readingTime: 9,
        sectionId: 'docker-to-kubernetes',
        status: 'planned',
      },
    ],
  },
  {
    id: 'docker-appendices',
    title: 'پیوست‌ها',
    description:
      'جدول مرجع دستورات، Cheat Sheet Dockerfile، راهنمای انتخاب Base Image و مقایسهٔ ابزارها.',
    lessons: [
      {
        id: 'docker-appendix-commands',
        slug: 'docker-appendix-commands',
        title: 'جدول مرجع دستورات Docker',
        description:
          'فهرست فشردهٔ دستورات پرکاربرد Docker برای مراجعهٔ سریع.',
        readingTime: 7,
        sectionId: 'docker-appendices',
        status: 'planned',
      },
      {
        id: 'docker-appendix-dockerfile',
        slug: 'docker-appendix-dockerfile',
        title: 'Cheat Sheet دستورات Dockerfile',
        description:
          'خلاصهٔ دستورات Dockerfile و نکتهٔ کلیدی هرکدام.',
        readingTime: 6,
        sectionId: 'docker-appendices',
        status: 'planned',
      },
      {
        id: 'docker-appendix-baseimage',
        slug: 'docker-appendix-baseimage',
        title: 'راهنمای انتخاب Base Image',
        description:
          'جدول تصمیم برای انتخاب Base Image بر اساس زبان و نیاز امنیتی.',
        readingTime: 6,
        sectionId: 'docker-appendices',
        status: 'planned',
      },
      {
        id: 'docker-appendix-comparison',
        slug: 'docker-appendix-comparison',
        title: 'مقایسه Docker، Podman، containerd و nerdctl',
        description:
          'جدول مقایسهٔ ابزارهای کانتینر از نظر معماری، Daemon و کاربرد.',
        readingTime: 6,
        sectionId: 'docker-appendices',
        status: 'planned',
      },
    ],
  },
]

export const dockerCourse: Course = {
  id: 'docker',
  slug: 'docker',
  title: 'آموزش جامع Docker',
  shortTitle: 'Docker',
  description:
    'دورهٔ عملی Docker از مبانی کانتینر تا ساخت ایمیج، شبکه، ذخیره‌سازی، امنیت و CI/CD؛ با تمرکز بر درک رفتار واقعی.',
  longDescription:
    'یک مسیر فارسی و تعاملی برای یادگیری Docker از پایه تا محیط عملیاتی: چرا کانتینر به وجود آمد، Docker چگونه روی Namespaces و Cgroups بنا شده، ایمیج و لایه‌ها چگونه ساخته می‌شوند، شبکه و ذخیره‌سازی چطور کار می‌کنند و امنیت و تحویل ایمیج در CI/CD چگونه انجام می‌شود. تمرکز دوره روی درک رفتار واقعی و تصمیم‌های درست است، نه حفظ کردن فهرست دستورها. فصل‌های نخست کامل و بقیه به‌تدریج منتشر می‌شوند.',
  level: 'از صفر تا تولید',
  icon: 'docker',
  sections: dockerSectionsInput.map((section) => ({
    ...section,
    lessons: section.lessons.map((lesson) => ({ ...lesson, courseId: 'docker' })),
  })),
}
