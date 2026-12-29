import { useState } from 'react'
import type { ReactNode } from 'react'
import { Ltr } from '../ui/Ltr'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'

type PanelMode = 'compare' | 'merge' | 'p99' | 'state' | 'rule'

interface StatesSnapshot {
  caption: ReactNode
  panel: PanelMode
  focus: 'panels' | 'naive' | 'weighted' | 'merge' | 'p99problem' | 'p99state' | 'rule'
}

const SNAPSHOTS: StatesSnapshot[] = [
  {
    caption: (
      <>
        دقیقه اول فقط ۱ درخواست با مدت ۱۰۰۰ میلی‌ثانیه دارد و دقیقه دوم ۹۹
        درخواست ۱۰۰ میلی‌ثانیه‌ای؛ روی هم ۱۰۰ درخواست از ۱۰۰ مشتری. هر دو دقیقه
        یک ردیف در جدول‌اند، اما تعداد مشتری‌های پشتشان برابر نیست.
      </>
    ),
    panel: 'compare',
    focus: 'panels',
  },
  {
    caption: (
      <>
        اگر میانگین هر دقیقه را جدا حساب کنیم (۱۰۰۰ و ۱۰۰) و بعد میانگین این دو
        عدد را بگیریم، <Ltr>(1000 + 100) / 2 = 550 ms</Ltr> به دست می‌آید.
        این‌جا هر دقیقه فقط یک رأی دارد، در حالی که ۹۹ مشتری از ۱۰۰ مشتری در
        دقیقه دوم منتظر ۱۰۰ میلی‌ثانیه بودند؛ پس این عدد تجربه مشتریان را نشان
        نمی‌دهد.
      </>
    ),
    panel: 'compare',
    focus: 'naive',
  },
  {
    caption: (
      <>
        با جمع وزن‌دار روی همه درخواست‌ها: مجموع مدت‌ها برابر است با{' '}
        <Ltr>1×1000 + 99×100 = 10,900 ms</Ltr> و تعداد کل ۱۰۰ است؛ پس{' '}
        <Ltr>10,900 / 100 = 109 ms</Ltr>. این میانگین واقعی مشتریان است، نه
        میانگین میانگین‌ها.
      </>
    ),
    panel: 'compare',
    focus: 'weighted',
  },
  {
    caption: (
      <>
        آیا می‌شود این عدد را بعداً از خلاصه هر دقیقه بازسازی کرد؟ اگر به‌جای
        میانگین نهایی، <Ltr>sum(duration)</Ltr> و <Ltr>count</Ltr> را در هر دقیقه
        ذخیره کنیم، ترکیبشان جمع‌زدنی است: <Ltr>1000 + 9900 = 10,900</Ltr> و{' '}
        <Ltr>1 + 99 = 100</Ltr>، همان ۱۰۹ میلی‌ثانیه.
      </>
    ),
    panel: 'merge',
    focus: 'merge',
  },
  {
    caption: (
      <>
        برای <Ltr>P99</Ltr> این کار جواب نمی‌دهد: صدک هر دقیقه (۱۰۰۰ و ۱۰۰)
        به‌همراه تعداد، توزیع مشترک را نمی‌سازد. نمی‌دانیم مقدارها کجا افتاده‌اند
        و صدک توزیع ترکیبی از صدک‌های جداگانه به دست نمی‌آید.
      </>
    ),
    panel: 'p99',
    focus: 'p99problem',
  },
  {
    caption: (
      <>
        راه‌حل، نگه‌داشتن وضعیت قابل ترکیب تابع است: در{' '}
        <Ltr>AggregatingMergeTree</Ltr> ستون وضعیت را با{' '}
        <Ltr>quantileTDigestState(0.99)(duration_ms)</Ltr> می‌سازیم و هنگام
        گزارش، وضعیت دقیقه‌ها را با{' '}
        <Ltr>quantileTDigestMerge(0.99)(state)</Ltr> ترکیب می‌کنیم.
      </>
    ),
    panel: 'state',
    focus: 'p99state',
  },
  {
    caption: (
      <>
        قاعده کلی: برای گزارش‌های ترکیبی، وضعیت قابل ترکیب را ذخیره کنید نه نتیجه
        نهایی را؛ اگر فقط شمارش و جمع لازم است، ستون‌های ساده <Ltr>count</Ltr> و{' '}
        <Ltr>sum</Ltr> کافی‌اند و نیازی به <Ltr>AggregatingMergeTree</Ltr> نیست.
      </>
    ),
    panel: 'rule',
    focus: 'rule',
  },
]

const MAX_BAR_MS = 600
const COMPARE_X = 176
const COMPARE_W = 400

const MINUTE_2_DOTS = 99

export function ClickhouseStatesExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]
  const panelsActive = snapshot.focus === 'panels'

  return (
    <ExplainerFrame
      title="چرا میانگین میانگین‌های دقیقه‌ای با میانگین واقعی مشتریان فرق دارد؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="دو دقیقه با ۱ درخواست ۱۰۰۰ میلی‌ثانیه‌ای و ۹۹ درخواست ۱۰۰ میلی‌ثانیه‌ای و مقایسه میانگین ۵۵۰ با ۱۰۹ میلی‌ثانیه"
      viewBox="0 0 680 340"
      minWidth={600}
      context={
        <span>
          minute 1: 1 request × 1000 ms · minute 2: 99 requests × 100 ms · total: 100
          requests
        </span>
      }
      footnote="برای P99، وضعیت توزیع (quantileTDigestState) ذخیره می‌شود؛ جمع‌زدن صدک‌های نهایی هر دقیقه توزیع ترکیبی را نمی‌سازد."
    >
      <rect
        x={24}
        y={18}
        width={304}
        height={154}
        rx={10}
        strokeWidth={1.5}
        className={boxClass(panelsActive ? 'active' : 'idle')}
      />
      <text x={38} y={40} fontSize={12} fontWeight={700} className="fill-slate-900 font-mono dark:fill-slate-100">
        minute 1
      </text>
      <text x={38} y={57} fontSize={10} className="fill-slate-500 font-mono dark:fill-slate-400">
        1 req × 1000 ms
      </text>
      <rect x={50} y={80} width={28} height={62} rx={4} className="fill-primary-400 dark:fill-primary-500" />
      <text x={64} y={162} textAnchor="middle" fontSize={9} className="fill-slate-600 font-mono dark:fill-slate-300">
        1000 ms
      </text>
      <rect x={130} y={76} width={5} height={5} rx={1} className="fill-primary-400 dark:fill-primary-500" />
      <text x={130} y={162} fontSize={9} className="fill-slate-600 font-mono dark:fill-slate-300">
        1 request
      </text>

      <rect
        x={352}
        y={18}
        width={304}
        height={154}
        rx={10}
        strokeWidth={1.5}
        className={boxClass(panelsActive ? 'active' : 'idle')}
      />
      <text x={366} y={40} fontSize={12} fontWeight={700} className="fill-slate-900 font-mono dark:fill-slate-100">
        minute 2
      </text>
      <text x={366} y={57} fontSize={10} className="fill-slate-500 font-mono dark:fill-slate-400">
        99 req × 100 ms
      </text>
      <rect x={378} y={135.8} width={28} height={6.2} rx={2} className="fill-emerald-400 dark:fill-emerald-500" />
      <text x={392} y={162} textAnchor="middle" fontSize={9} className="fill-slate-600 font-mono dark:fill-slate-300">
        100 ms
      </text>
      {Array.from({ length: MINUTE_2_DOTS }, (_, index) => {
        const col = index % 10
        const row = Math.floor(index / 10)
        return (
          <rect
            key={index}
            x={458 + col * 7}
            y={76 + row * 7}
            width={4.5}
            height={4.5}
            rx={1}
            className="fill-emerald-400 dark:fill-emerald-500"
          />
        )
      })}
      <text x={458} y={162} fontSize={9} className="fill-slate-600 font-mono dark:fill-slate-300">
        99 requests
      </text>

      {snapshot.panel === 'compare' ? (
        <g>
          <text x={COMPARE_X - 10} y={210} textAnchor="end" fontSize={10} className="fill-slate-600 dark:fill-slate-300">
            avg of minutes
          </text>
          <rect
            x={COMPARE_X}
            y={196}
            width={COMPARE_W}
            height={20}
            rx={6}
            className="fill-slate-100 dark:fill-slate-800"
          />
          <rect
            x={COMPARE_X}
            y={196}
            width={(550 / MAX_BAR_MS) * COMPARE_W}
            height={20}
            rx={6}
            className={
              snapshot.focus === 'naive'
                ? 'fill-amber-400 transition-[width] duration-500 motion-reduce:transition-none dark:fill-amber-500'
                : 'fill-slate-300 transition-[width] duration-500 motion-reduce:transition-none dark:fill-slate-600'
            }
          />
          <text
            x={COMPARE_X + (550 / MAX_BAR_MS) * COMPARE_W + 8}
            y={210}
            fontSize={10}
            fontWeight={700}
            className={
              snapshot.focus === 'naive'
                ? 'fill-amber-700 font-mono dark:fill-amber-300'
                : 'fill-slate-500 font-mono dark:fill-slate-400'
            }
          >
            550 ms
          </text>

          <text x={COMPARE_X - 10} y={244} textAnchor="end" fontSize={10} className="fill-slate-600 dark:fill-slate-300">
            weighted avg
          </text>
          <rect
            x={COMPARE_X}
            y={230}
            width={COMPARE_W}
            height={20}
            rx={6}
            className="fill-slate-100 dark:fill-slate-800"
          />
          <rect
            x={COMPARE_X}
            y={230}
            width={(109 / MAX_BAR_MS) * COMPARE_W}
            height={20}
            rx={6}
            className={
              snapshot.focus === 'weighted'
                ? 'fill-emerald-400 transition-[width] duration-500 motion-reduce:transition-none dark:fill-emerald-500'
                : 'fill-slate-300 transition-[width] duration-500 motion-reduce:transition-none dark:fill-slate-600'
            }
          />
          <text
            x={COMPARE_X + (109 / MAX_BAR_MS) * COMPARE_W + 8}
            y={244}
            fontSize={10}
            fontWeight={700}
            className={
              snapshot.focus === 'weighted'
                ? 'fill-emerald-700 font-mono dark:fill-emerald-300'
                : 'fill-slate-500 font-mono dark:fill-slate-400'
            }
          >
            109 ms
          </text>

          <text x={COMPARE_X} y={282} fontSize={10} className="fill-slate-500 font-mono dark:fill-slate-400">
            avg of minutes: (1000 + 100) / 2 = 550 ms
          </text>
          <text x={COMPARE_X} y={300} fontSize={10} className="fill-slate-500 font-mono dark:fill-slate-400">
            weighted: (1×1000 + 99×100) / 100 = 109 ms
          </text>
          <text x={COMPARE_X} y={322} fontSize={10} className="fill-slate-400 font-mono dark:fill-slate-500">
            total requests: 1 + 99 = 100
          </text>
        </g>
      ) : null}

      {snapshot.panel === 'merge' ? (
        <g>
          <rect x={24} y={188} width={210} height={44} rx={8} strokeWidth={1.3} className={boxClass('idle')} />
          <text x={36} y={206} fontSize={9} className="fill-slate-500 dark:fill-slate-400">
            minute 1
          </text>
          <text x={36} y={223} fontSize={10} className="fill-slate-700 font-mono dark:fill-slate-200">
            sum=1000 · count=1
          </text>

          <rect x={24} y={244} width={210} height={44} rx={8} strokeWidth={1.3} className={boxClass('idle')} />
          <text x={36} y={262} fontSize={9} className="fill-slate-500 dark:fill-slate-400">
            minute 2
          </text>
          <text x={36} y={279} fontSize={10} className="fill-slate-700 font-mono dark:fill-slate-200">
            sum=9900 · count=99
          </text>

          <line x1={234} y1={210} x2={314} y2={220} strokeWidth={1.6} strokeDasharray="4 3" className={edgeClass(true)} />
          <line x1={234} y1={266} x2={314} y2={264} strokeWidth={1.6} strokeDasharray="4 3" className={edgeClass(true)} />

          <rect x={320} y={200} width={224} height={84} rx={10} strokeWidth={1.5} className={boxClass('ok')} />
          <text x={334} y={221} fontSize={9} className="fill-slate-500 dark:fill-slate-400">
            merged summary
          </text>
          <text x={334} y={240} fontSize={11} className="fill-slate-700 font-mono dark:fill-slate-200">
            sum = 10,900
          </text>
          <text x={334} y={257} fontSize={11} className="fill-slate-700 font-mono dark:fill-slate-200">
            count = 100
          </text>
          <text x={334} y={276} fontSize={10} fontWeight={700} className="fill-emerald-700 font-mono dark:fill-emerald-300">
            10,900 / 100 = 109 ms
          </text>
        </g>
      ) : null}

      {snapshot.panel === 'p99' ? (
        <g>
          <rect x={24} y={192} width={212} height={50} rx={8} strokeWidth={1.3} className={boxClass('idle')} />
          <text x={36} y={210} fontSize={9} className="fill-slate-500 dark:fill-slate-400">
            minute 1
          </text>
          <text x={36} y={229} fontSize={10} className="fill-slate-700 font-mono dark:fill-slate-200">
            P99 = 1000 ms · n = 1
          </text>

          <rect x={24} y={256} width={212} height={50} rx={8} strokeWidth={1.3} className={boxClass('idle')} />
          <text x={36} y={274} fontSize={9} className="fill-slate-500 dark:fill-slate-400">
            minute 2
          </text>
          <text x={36} y={293} fontSize={10} className="fill-slate-700 font-mono dark:fill-slate-200">
            P99 = 100 ms · n = 99
          </text>

          <line x1={238} y1={214} x2={318} y2={232} strokeWidth={1.4} strokeDasharray="4 3" className={edgeClass(false)} />
          <line x1={238} y1={280} x2={318} y2={266} strokeWidth={1.4} strokeDasharray="4 3" className={edgeClass(false)} />

          <rect x={324} y={210} width={212} height={78} rx={10} strokeWidth={1.5} className={boxClass('warn')} />
          <text x={338} y={244} fontSize={11} fontWeight={700} className="fill-amber-700 font-mono dark:fill-amber-300">
            combined P99 = ?
          </text>
          <text x={338} y={264} fontSize={10} className="fill-slate-600 font-mono dark:fill-slate-300">
            distribution lost
          </text>
          <text x={338} y={280} fontSize={9} className="fill-slate-500 font-mono dark:fill-slate-400">
            p99 + count is not enough
          </text>
        </g>
      ) : null}

      {snapshot.panel === 'state' ? (
        <g>
          <text x={24} y={192} fontSize={10} fontWeight={700} className="fill-primary-700 dark:fill-primary-300">
            AggregatingMergeTree
          </text>

          <rect x={24} y={202} width={262} height={46} rx={8} strokeWidth={1.3} className={boxClass('idle')} />
          <text x={34} y={218} fontSize={8.5} className="fill-slate-500 dark:fill-slate-400">
            state 1 (minute 1)
          </text>
          <text x={34} y={236} fontSize={9.5} className="fill-slate-700 font-mono dark:fill-slate-200">
            quantileTDigestState(0.99)(duration_ms)
          </text>

          <rect x={24} y={262} width={262} height={46} rx={8} strokeWidth={1.3} className={boxClass('idle')} />
          <text x={34} y={278} fontSize={8.5} className="fill-slate-500 dark:fill-slate-400">
            state 2 (minute 2)
          </text>
          <text x={34} y={296} fontSize={9.5} className="fill-slate-700 font-mono dark:fill-slate-200">
            quantileTDigestState(0.99)(duration_ms)
          </text>

          <line x1={290} y1={224} x2={320} y2={238} strokeWidth={1.6} strokeDasharray="4 3" className={edgeClass(true)} />
          <line x1={290} y1={284} x2={320} y2={272} strokeWidth={1.6} strokeDasharray="4 3" className={edgeClass(true)} />

          <rect x={324} y={210} width={224} height={82} rx={10} strokeWidth={1.5} className={boxClass('ok')} />
          <text x={336} y={228} fontSize={9} className="fill-slate-500 dark:fill-slate-400">
            merged state
          </text>
          <text x={336} y={248} fontSize={9} className="fill-slate-700 font-mono dark:fill-slate-200">
            quantileTDigestMerge(0.99)(state)
          </text>
          <text x={336} y={276} fontSize={11} fontWeight={700} className="fill-emerald-700 font-mono dark:fill-emerald-300">
            → P99
          </text>
        </g>
      ) : null}

      {snapshot.panel === 'rule' ? (
        <g>
          <rect x={24} y={204} width={304} height={84} rx={10} strokeWidth={1.5} className={boxClass('ok')} />
          <text x={40} y={228} fontSize={12} fontWeight={700} className="fill-slate-900 dark:fill-slate-100">
            count / sum
          </text>
          <text x={40} y={250} fontSize={10} className="fill-slate-700 font-mono dark:fill-slate-200">
            count, sum(duration) → 10,900 / 100
          </text>
          <text x={40} y={272} fontSize={10} fontWeight={700} className="fill-emerald-700 font-mono dark:fill-emerald-300">
            = 109 ms (plain columns)
          </text>

          <rect x={352} y={204} width={304} height={84} rx={10} strokeWidth={1.5} className={boxClass('active')} />
          <text x={368} y={228} fontSize={12} fontWeight={700} className="fill-slate-900 dark:fill-slate-100">
            quantile / P99
          </text>
          <text x={368} y={250} fontSize={10} className="fill-slate-700 font-mono dark:fill-slate-200">
            quantileTDigestState(0.99)
          </text>
          <text x={368} y={272} fontSize={9.5} className="fill-primary-700 font-mono dark:fill-primary-300">
            quantileTDigestMerge(0.99)(state)
          </text>
        </g>
      ) : null}
    </ExplainerFrame>
  )
}
