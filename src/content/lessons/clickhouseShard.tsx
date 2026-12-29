import { Ltr } from '../../components/ui/Ltr'
import { ClickhouseShardsExplainer } from '../../components/simulators/ClickhouseShardsExplainer'

export function ClickhouseShardContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        فضای هر دو ماشین به انتها نزدیک شده. پیشنهاد خرید ماشین سوم مطرح است. اگر
        ماشین سوم را یک <Ltr>Replica</Ltr> دیگر از همان مجموعه بگیریم، آن هم باید
        همه تاریخچه را نگه دارد. کمی بعد سه ماشین پُر داریم!
      </p>

      <p>
        برای تقسیم داده به چند زیرمجموعه مستقل، شارد می‌سازیم. مثلاً بخشی از
        درخواست‌ها روی شارد اول و بقیه روی شارد دوم باشند. حالا اگر هر شارد دو{' '}
        <Ltr>Replica</Ltr> داشته باشد، با چهار ماشین، دو قسمت مستقل داریم و از هر
        قسمت دو کپی.
      </p>

      <ClickhouseShardsExplainer />

      <p>
        در گام‌های بالا دیدید که حجم منطقی روی هر عضو با افزودن <Ltr>Replica</Ltr>{' '}
        کم نمی‌شود. اضافه کردن شارد هم خودبه‌خود داده قبلی را نصف نمی‌کند. برای
        رسیدن به تصویر متوازن باید توزیع داده قدیمی را هم برنامه‌ریزی کنیم. اگر
        گلوگاه فقط تعداد خواننده‌هاست و داده جا می‌شود، آزمودن توزیع خواندن بین{' '}
        <Ltr>Replica</Ltr>ها ممکن است ساده‌تر باشد.
      </p>
    </>
  )
}
