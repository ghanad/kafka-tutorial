import type { Course, CourseSectionInput } from './types'

const linuxSectionsInput: CourseSectionInput[] = [
  {
    id: 'linux-basics',
    title: 'مبانی لینوکس',
    description:
      'سازوکارهای بنیادین هستهٔ لینوکس که پایهٔ کانتینر، Kubernetes و جداسازی فرایندها هستند.',
    lessons: [
      {
        id: 'linux-namespaces',
        slug: 'linux-namespaces',
        title: 'Namespace در لینوکس: جداسازی دید فرایندها',
        description:
          'Namespace چیست، چه چیزی را جدا می‌کند و چه چیزی را نه؛ انواع namespace، بررسی آن‌ها با /proc و lsns، ساخت namespace با unshare و ip netns و ورود به آن با nsenter.',
        readingTime: 22,
        sectionId: 'linux-basics',
        status: 'published',
      },
    ],
  },
  {
    id: 'linux-kernel',
    title: 'کرنل',
    description:
      'کارکرد هستهٔ لینوکس، ساختار آن و سازوکارهایی که فرایندها و سخت‌افزار را به هم متصل می‌کنند.',
    lessons: [
      {
        id: 'linux-user-kernel-space',
        slug: 'linux-user-kernel-space',
        title: 'User Space و Kernel Space: مرز فرایند و هسته',
        description:
          'تفاوت user space و kernel space، سطح دسترسی ring 3 و ring 0، مسیر یک system call از ثبات‌ها تا sys_call_table و VFS، کپی امن با copy_from_user و copy_to_user، page cache و اینکه چرا خطای یک برنامه کل سیستم را نمی‌اندازد.',
        readingTime: 20,
        sectionId: 'linux-kernel',
        status: 'published',
      },
    ],
  },
  {
    id: 'linux-memory',
    title: 'حافظه',
    description:
      'مدیریت حافظه در هستهٔ لینوکس: حافظهٔ مجازی و فیزیکی، نقشهٔ حافظهٔ فرایند، page cache، swap و حافظهٔ هسته.',
    lessons: [
      {
        id: 'linux-memory-types',
        slug: 'linux-memory-types',
        title: 'حافظه در لینوکس: انواع و لایه‌ها',
        description:
          'مدیریت حافظه در لینوکس از دید سیستم‌عامل: حافظهٔ فیزیکی و مجازی، Page و Page Frame، ساختار حافظهٔ فرایند (Text، Data، BSS، Heap، Stack، mmap)، حافظهٔ Anonymous و File-backed، Page Cache، حافظهٔ هسته، Swap و Reclaim، ابزارهای پایش، معیارهای VSZ/RSS/PSS/USS، Overcommit و OOM، و محدودیت حافظه در cgroup و Kubernetes.',
        readingTime: 32,
        sectionId: 'linux-memory',
        status: 'published',
      },
    ],
  },
]

export const linuxCourse: Course = {
  id: 'linux',
  slug: 'linux',
  title: 'آموزش عملی Linux',
  shortTitle: 'Linux',
  description:
    'از Namespace و Cgroup تا شبکه و فرایندها؛ سازوکارهای واقعی هستهٔ لینوکس که کانتینر و Kubernetes روی آن‌ها ساخته شده‌اند.',
  longDescription:
    'یک مسیر فارسی و عملی برای یادگیری لینوکس در سطح سیستمی: جداسازی دید با Namespace، محدودسازی منابع با Cgroup، مدیریت فرایندها، شبکه، فایل‌سیستم و ابزارهای عیب‌یابی. تمرکز دوره روی رفتار واقعی هسته و دستورهای خط فرمان است، نه حفظ کردن فهرست گزینه‌ها. هر درس با سناریوی مشخص، خروجی واقعی و اشتباهات رایج همراه است تا بدانید پشت کانتینر و کلاستر چه اتفاقی می‌افتد.',
  level: 'از پایه تا سیستمی',
  icon: 'linux',
  sections: linuxSectionsInput.map((section) => ({
    ...section,
    lessons: section.lessons.map((lesson) => ({ ...lesson, courseId: 'linux' })),
  })),
}
