export function CniPodVethDiagram() {
  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <span className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
        نمودار اتصال پاد به نود
      </span>
      <h4 className="mt-0.5 text-base font-extrabold text-slate-900 dark:text-white">
        پاد چگونه با یک جفت veth به شبکهٔ نود وصل می‌شود؟
      </h4>

      <div
        dir="ltr"
        className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/60 p-2 dark:border-slate-800 dark:bg-slate-950/40"
      >
        <svg
          viewBox="0 0 900 420"
          role="img"
          aria-label="اتصال پاد به نود از طریق جفت veth: رابط eth0 داخل network namespace پاد، سر دیگر veth روی نود، جدول مسیر نود و رابط eth0 نود؛ مسیر رفت بسته با فلش و مسیر برگشت با فلش خط‌چین"
          className="h-auto w-full select-none"
          style={{ minWidth: 640 }}
        >
          <defs>
            <marker
              id="cni-forward-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-primary-500 dark:fill-primary-400" />
            </marker>
            <marker
              id="cni-return-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>

          {/* Node boundary */}
          <rect
            x="20"
            y="30"
            width="860"
            height="370"
            rx="12"
            strokeWidth="1.5"
            strokeDasharray="5 5"
            className="fill-slate-50/80 stroke-slate-300 dark:fill-slate-900/40 dark:stroke-slate-700"
          />
          <text
            x="44"
            y="58"
            className="fill-slate-500 text-[16px] font-bold dark:fill-slate-400"
          >
            Node A
          </text>

          {/* Pod network namespace */}
          <rect
            x="48"
            y="88"
            width="330"
            height="270"
            rx="10"
            strokeWidth="1.5"
            strokeDasharray="5 5"
            className="fill-primary-50/60 stroke-primary-300 dark:fill-primary-950/30 dark:stroke-primary-700"
          />
          <text
            x="70"
            y="114"
            className="fill-primary-700 text-[15px] font-bold dark:fill-primary-300"
          >
            Pod network namespace
          </text>

          {/* eth0 inside pod */}
          <rect
            x="70"
            y="180"
            width="160"
            height="80"
            rx="10"
            strokeWidth="1.5"
            className="fill-primary-100/80 stroke-primary-300 dark:fill-primary-950/50 dark:stroke-primary-700"
          />
          <text
            x="150"
            y="214"
            textAnchor="middle"
            className="fill-primary-800 text-[18px] font-extrabold dark:fill-primary-200"
          >
            eth0
          </text>
          <text
            x="150"
            y="240"
            textAnchor="middle"
            className="fill-primary-600 font-mono text-[13px] dark:fill-primary-300"
          >
            10.244.1.7
          </text>

          {/* Node-side veth peer */}
          <rect
            x="350"
            y="180"
            width="140"
            height="80"
            rx="10"
            strokeWidth="1.5"
            className="fill-emerald-100/70 stroke-emerald-300 dark:fill-emerald-950/40 dark:stroke-emerald-700"
          />
          <text
            x="420"
            y="214"
            textAnchor="middle"
            className="fill-emerald-800 text-[17px] font-extrabold dark:fill-emerald-200"
          >
            vethXXXX
          </text>
          <text
            x="420"
            y="240"
            textAnchor="middle"
            className="fill-emerald-600 text-[12.5px] dark:fill-emerald-300"
          >
            peer of eth0
          </text>

          {/* Routing table */}
          <rect
            x="560"
            y="100"
            width="290"
            height="140"
            rx="10"
            strokeWidth="1.5"
            className="fill-slate-100/80 stroke-slate-300 dark:fill-slate-800/70 dark:stroke-slate-600"
          />
          <text
            x="705"
            y="128"
            textAnchor="middle"
            className="fill-slate-800 text-[16px] font-extrabold dark:fill-slate-100"
          >
            Node routing table
          </text>
          <text
            x="580"
            y="158"
            className="fill-slate-600 font-mono text-[12.5px] dark:fill-slate-300"
          >
            10.244.1.0/24 dev vethXXXX
          </text>
          <text
            x="580"
            y="184"
            className="fill-slate-600 font-mono text-[12.5px] dark:fill-slate-300"
          >
            10.244.2.0/24 via 192.168.1.20
          </text>
          <text
            x="580"
            y="210"
            className="fill-slate-600 font-mono text-[12.5px] dark:fill-slate-300"
          >
            default via 192.168.1.1
          </text>

          {/* Node NIC */}
          <rect
            x="560"
            y="290"
            width="290"
            height="80"
            rx="10"
            strokeWidth="1.5"
            className="fill-slate-200/70 stroke-slate-300 dark:fill-slate-800 dark:stroke-slate-600"
          />
          <text
            x="705"
            y="324"
            textAnchor="middle"
            className="fill-slate-800 text-[17px] font-extrabold dark:fill-slate-100"
          >
            node eth0
          </text>
          <text
            x="705"
            y="350"
            textAnchor="middle"
            className="fill-slate-500 font-mono text-[13px] dark:fill-slate-400"
          >
            192.168.1.10
          </text>

          {/* Step 1: eth0 -> veth peer */}
          <line
            x1="230"
            y1="220"
            x2="346"
            y2="220"
            strokeWidth="2"
            markerEnd="url(#cni-forward-arrow)"
            className="stroke-primary-500 dark:stroke-primary-400"
          />
          <text
            x="288"
            y="208"
            textAnchor="middle"
            className="fill-primary-600 text-[13px] font-semibold dark:fill-primary-300"
          >
            1 veth pair
          </text>

          {/* Step 2: veth -> routing table */}
          <line
            x1="490"
            y1="210"
            x2="556"
            y2="210"
            strokeWidth="2"
            markerEnd="url(#cni-forward-arrow)"
            className="stroke-primary-500 dark:stroke-primary-400"
          />
          <text
            x="523"
            y="232"
            textAnchor="middle"
            className="fill-primary-600 text-[13px] font-semibold dark:fill-primary-300"
          >
            2 lookup
          </text>

          {/* Step 3: routing table -> node NIC */}
          <line
            x1="705"
            y1="240"
            x2="705"
            y2="286"
            strokeWidth="2"
            markerEnd="url(#cni-forward-arrow)"
            className="stroke-primary-500 dark:stroke-primary-400"
          />
          <text
            x="720"
            y="268"
            className="fill-primary-600 text-[13px] font-semibold dark:fill-primary-300"
          >
            3 forward
          </text>

          {/* Return path */}
          <polyline
            points="705,370 705,388 150,388 150,264"
            fill="none"
            strokeWidth="1.6"
            strokeDasharray="6 5"
            markerEnd="url(#cni-return-arrow)"
            className="stroke-slate-400 dark:stroke-slate-500"
          />
          <text
            x="430"
            y="382"
            textAnchor="middle"
            className="fill-slate-500 text-[12.5px] font-semibold dark:fill-slate-400"
          >
            return packet (same path, reverse)
          </text>
        </svg>
      </div>
      <p className="mt-1 text-[10px] text-slate-400 dark:text-slate-500 sm:hidden">
        برای دیدن همه اجزا، نمودار را افقی بکشید.
      </p>

      <p className="mt-3 text-[11px] leading-6 text-slate-500 dark:text-slate-400">
        افزونه یک جفت <span className="font-mono">veth</span> می‌سازد؛ سر داخل پاد
        به <span className="font-mono">eth0</span> تغییر نام می‌دهد و سر دیگر با
        نامی مثل <span className="font-mono">vethXXXX</span> روی نود می‌ماند. آدرس
        پاد از <span className="font-mono">IPAM</span> می‌آید و مسیرهای لازم در
        جدول مسیر نود ثبت می‌شوند.
      </p>
    </div>
  )
}
