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
