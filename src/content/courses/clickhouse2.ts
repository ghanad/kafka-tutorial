import type { Course, CourseSectionInput } from './types'

const clickhouse2SectionsInput: CourseSectionInput[] = [
  {
    id: 'clickhouse-2-chapter-1',
    title: 'فصل اول — چرا ClickHouse؟',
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
]

export const clickhouse2Course: Course = {
  id: 'clickhouse-2',
  slug: 'clickhouse-2',
  title: 'آموزش ClickHouse (نسخهٔ دوم)',
  shortTitle: 'ClickHouse 2',
  description:
    'از بحران گزارش‌گیری در بانک آرین تا معماری و جایگاه ClickHouse در پشته‌ی داده؛ نسخه‌ی دوم دوره‌ی ClickHouse با روایت فصل‌به‌فصل و تمرکز بر اصول طراحی.',
  longDescription:
    'نسخه‌ی دوم دوره‌ی ClickHouse با یک روایت تازه شروع می‌شود: بانکی با ده شعبه و روزانه چهار میلیون تراکنش که روی PostgreSQL به مشکل گزارش‌گیری می‌خورد. در فصل اول می‌بینیم چرا تفاوت OLTP و OLAP ساختاری است، ذخیره‌سازی ستونی چه مزیت‌ها و هزینه‌هایی دارد و ClickHouse دقیقاً کجای معماری داده قرار می‌گیرد. فصل‌های بعدی به نصب و راه‌اندازی، مدل ذخیره‌سازی و طراحی جدول می‌پردازند.',
  level: 'از پایه تا عملیات',
  icon: 'clickhouse',
  sections: clickhouse2SectionsInput.map((section) => ({
    ...section,
    lessons: section.lessons.map((lesson) => ({ ...lesson, courseId: 'clickhouse-2' })),
  })),
}
