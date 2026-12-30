import { Clickhouse2TypesExplainer } from '../../components/simulators/Clickhouse2TypesExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const schemaSample = `branch      UInt16
tx_type     LowCardinality(String)
amount      Decimal(18, 2)
created_at  DateTime
tx_date     Date
national_id String`

export function Clickhouse2DataTypesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        اولین جدولی که تیم بانک آرین ساختند، جدول تراکنش‌ها بود. ساده‌ترین کار این
        است که همه‌چیز را <Ltr>String</Ltr> بگیرید و بعد در گزارش‌ها تبدیلش کنید.
        این کار به سرعت جواب می‌دهد و به سرعت پشیمانی می‌آورد. تیم بانک از یک
        اشتباه خاص درس گرفت: مبلغ تراکنش را <Ltr>Float64</Ltr> گرفته بودند. کوئری
        جمع گردش روزانه سه سنت با جمع دفتر کل اختلاف داشت و یک هفته طول کشید تا
        بفهمند علت، دقت اعشاری است، نه خطای منطق.
      </p>

      <h2>چهار قانون انتخاب نوع</h2>

      <p>
        نمودار تعاملی زیر هر چهار قانون را با یک ستون واقعی نشان می‌دهد: از مبلغ
        و شناسهٔ شعبه تا زمان، ستون‌های تکراری و رشته‌های ثابت.
      </p>

      <Clickhouse2TypesExplainer />

      <p>
        در گام‌های ۱ و ۲ نمودار، اختلاف سه سنتی <Ltr>Float64</Ltr> در برابر{' '}
        <Ltr>Decimal(18, 2)</Ltr> دیده می‌شود و در گام‌های ۵ و ۶ هم مرز استفاده از{' '}
        <Ltr>LowCardinality</Ltr> و <Ltr>FixedString</Ltr> مشخص می‌شود.
      </p>

      <h2>قانون اول: مبلغ را هرگز Float نگیرید</h2>

      <p>
        برای واحد پول از <Ltr>Decimal</Ltr> استفاده کنید، مثل{' '}
        <Ltr>Decimal(18, 2)</Ltr> برای ریال یا هر واحد دیگر. <Ltr>Decimal</Ltr> در{' '}
        <Ltr>ClickHouse</Ltr> دقیق است و جمع آن با دقت نهایی سازگار می‌ماند. اگر
        محاسباتتان تقریبی است، مثل درصد یا آماره، <Ltr>Float32</Ltr> یا{' '}
        <Ltr>Float64</Ltr> انتخاب درستی است، اما برای مبلغ و موجودی نه.
      </p>

      <h2>قانون دوم: اعداد صحیح را باریک بگیرید</h2>

      <p>
        اگر شناسهٔ شعبه حداکثر عددی کوچک است، <Ltr>UInt16</Ltr> کافی است و نیازی
        به <Ltr>UInt64</Ltr> نیست. هر چه ستون باریک‌تر باشد، بخش کمتری از دیسک
        خوانده می‌شود و فشرده‌سازی بهتر جواب می‌دهد. برای زمان،{' '}
        <Ltr>DateTime</Ltr> کافی است اگر دقت ثانیه کافی باشد و{' '}
        <Ltr>DateTime64</Ltr> اگر میلی‌ثانیه یا میکروثانیه لازم است. برای تاریخ
        بدون ساعت، <Ltr>Date</Ltr>.
      </p>

      <h2>قانون سوم: ستون‌های با تکرار زیاد را LowCardinality کنید</h2>

      <p>
        ستون «نوع تراکنش» یا «وضعیت» یا «نام شعبه» چند مقدار معدود دارند.{' '}
        <Ltr>LowCardinality</Ltr> در <Ltr>ClickHouse</Ltr> یک دیکشنری داخلی می‌سازد
        و به جای رشتهٔ کامل، شناسهٔ کوتاه ذخیره می‌کند. این تفاوت در ستون‌های
        رشته‌ای که میلیاردها ردیف دارند محسوس است. استانداردش این است: اگر تعداد
        مقادیر یکتای ستون زیاد است، <Ltr>LowCardinality</Ltr> نگذارید، چون دیکشنری
        بزرگ خودش هزینه می‌شود.
      </p>

      <h2>قانون چهارم: FixedString با احتیاط</h2>

      <p>
        رشته‌های با طول ثابت مثل کد ملی یا شمارهٔ کارت را می‌توانید{' '}
        <Ltr>FixedString</Ltr> بگیرید، اما احتیاط کنید؛ <Ltr>FixedString</Ltr>{' '}
        فضای ثابت مصرف می‌کند و روی مقدارهای کوتاه اسراف است. برای بیشتر موارد{' '}
        <Ltr>String</Ltr> انتخاب سالم‌تری است، چون <Ltr>ClickHouse</Ltr> رشته‌ها را
        فشرده و کارآمد نگه می‌دارد.
      </p>

      <CodeBlock
        code={schemaSample}
        language="sql"
        filename="نمونهٔ نوع ستون‌ها در جدول tx"
      />

      <h2>نوع داده یک قرارداد است</h2>

      <p>
        یک نکتهٔ ظریف: نوع داده فقط یک برچسب نیست، قرارداد است. اگر ستون مبلغ{' '}
        <Ltr>Decimal</Ltr> است، مبلغ را از سمت برنامه به صورت عددی بفرستید، نه رشته
        با کاما. اگر ستون <Ltr>DateTime</Ltr> است، منطقهٔ زمانی را در نظر بگیرید و
        از ابتدا تصمیم بگیرید زمان را به <Ltr>UTC</Ltr> ذخیره می‌کنید یا محلی.
        تغییر این تصمیم بعد از انبار شدن میلیاردها ردیف، پروژه‌ای جداگانه است.
      </p>

      <Callout variant="tip" title="قاعدهٔ سریع">
        <p>
          پول <Ltr>Decimal</Ltr>، شمارنده‌ها و شناسه‌ها باریک‌ترین عدد صحیح ممکن،
          متن‌های تکراری <Ltr>LowCardinality</Ltr>، و بقیهٔ رشته‌ها{' '}
          <Ltr>String</Ltr>.
        </p>
      </Callout>
    </>
  )
}
