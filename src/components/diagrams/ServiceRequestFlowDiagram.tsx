export function ServiceRequestFlowDiagram() {
  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <span className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
        نمودار مسیر درخواست
      </span>
      <h4 className="mt-0.5 text-base font-extrabold text-slate-900 dark:text-white">
        یک درخواست سرویس از Pod مبدأ تا Pod مقصد دقیقاً چه گام‌هایی را طی می‌کند؟
      </h4>

      <div
        dir="ltr"
        className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/60 p-2 dark:border-slate-800 dark:bg-slate-950/40"
      >
        <svg
          viewBox="0 0 900 552"
          role="img"
          aria-label="مسیر کامل یک درخواست سرویس: پرس‌وجوی DNS از پاد web، پاسخ CoreDNS، قواعدی که kube-proxy برنامه‌ریزی می‌کند و kernel با DNAT اعمال می‌کند، و رساندن بسته به پاد database روی نود دیگر"
          className="h-auto w-full select-none"
          style={{ minWidth: 640 }}
        >
          <defs>
            <marker
              id="sr-flow-arrow"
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

          {/* Master (control plane) */}
          <rect
            x="560"
            y="40"
            width="316"
            height="170"
            rx="12"
            strokeWidth="1.5"
            strokeDasharray="5 5"
            className="fill-slate-50/80 stroke-slate-300 dark:fill-slate-900/40 dark:stroke-slate-700"
          />
          <text
            x="584"
            y="66"
            className="fill-slate-500 text-[16px] font-bold dark:fill-slate-400"
          >
            Master
          </text>

          {/* CoreDNS */}
          <rect
            x="592"
            y="82"
            width="252"
            height="94"
            rx="10"
            strokeWidth="1.5"
            className="fill-indigo-100/80 stroke-indigo-300 dark:fill-indigo-950/40 dark:stroke-indigo-700"
          />
          <text
            x="718"
            y="124"
            textAnchor="middle"
            className="fill-indigo-800 text-[19px] font-extrabold dark:fill-indigo-200"
          >
            CoreDNS
          </text>
          <text
            x="718"
            y="152"
            textAnchor="middle"
            className="fill-indigo-600 text-[14px] dark:fill-indigo-300"
          >
            database = 10.96.0.50
          </text>

          {/* Node 1 */}
          <rect
            x="24"
            y="40"
            width="420"
            height="470"
            rx="12"
            strokeWidth="1.5"
            strokeDasharray="5 5"
            className="fill-slate-50/80 stroke-slate-300 dark:fill-slate-900/40 dark:stroke-slate-700"
          />
          <text
            x="48"
            y="66"
            className="fill-slate-500 text-[16px] font-bold dark:fill-slate-400"
          >
            Node 1
          </text>

          {/* Pod web */}
          <rect
            x="60"
            y="86"
            width="340"
            height="92"
            rx="10"
            strokeWidth="1.5"
            className="fill-slate-200/70 stroke-slate-300 dark:fill-slate-800 dark:stroke-slate-600"
          />
          <text
            x="230"
            y="128"
            textAnchor="middle"
            className="fill-slate-800 text-[19px] font-extrabold dark:fill-slate-100"
          >
            Pod web
          </text>
          <text
            x="230"
            y="158"
            textAnchor="middle"
            className="fill-slate-500 text-[14px] dark:fill-slate-400"
          >
            knows only database:80
          </text>

          {/* kube-proxy controller */}
          <rect
            x="60"
            y="248"
            width="340"
            height="90"
            rx="10"
            strokeWidth="1.5"
            className="fill-rose-100/70 stroke-rose-300 dark:fill-rose-950/40 dark:stroke-rose-700"
          />
          <text
            x="230"
            y="288"
            textAnchor="middle"
            className="fill-rose-800 text-[19px] font-extrabold dark:fill-rose-200"
          >
            kube-proxy (controller)
          </text>
          <text
            x="230"
            y="318"
            textAnchor="middle"
            className="fill-rose-600 text-[14px] dark:fill-rose-300"
          >
            writes rules; kernel applies
          </text>

          {/* CNI plugin on node 1 */}
          <rect
            x="60"
            y="402"
            width="340"
            height="88"
            rx="10"
            strokeWidth="1.5"
            className="fill-emerald-100/70 stroke-emerald-300 dark:fill-emerald-950/40 dark:stroke-emerald-700"
          />
          <text
            x="230"
            y="442"
            textAnchor="middle"
            className="fill-emerald-800 text-[19px] font-extrabold dark:fill-emerald-200"
          >
            CNI plugin
          </text>
          <text
            x="230"
            y="472"
            textAnchor="middle"
            className="fill-emerald-600 text-[14px] dark:fill-emerald-300"
          >
            routes to database
          </text>

          {/* Node 2 */}
          <rect
            x="560"
            y="272"
            width="316"
            height="238"
            rx="12"
            strokeWidth="1.5"
            strokeDasharray="5 5"
            className="fill-slate-50/80 stroke-slate-300 dark:fill-slate-900/40 dark:stroke-slate-700"
          />
          <text
            x="584"
            y="298"
            className="fill-slate-500 text-[16px] font-bold dark:fill-slate-400"
          >
            Node 2
          </text>

          {/* Pod database */}
          <rect
            x="592"
            y="312"
            width="252"
            height="84"
            rx="10"
            strokeWidth="1.5"
            className="fill-slate-200/70 stroke-slate-300 dark:fill-slate-800 dark:stroke-slate-600"
          />
          <text
            x="718"
            y="352"
            textAnchor="middle"
            className="fill-slate-800 text-[19px] font-extrabold dark:fill-slate-100"
          >
            Pod database
          </text>
          <text
            x="718"
            y="382"
            textAnchor="middle"
            className="fill-slate-500 text-[14px] dark:fill-slate-400"
          >
            10.244.2.7:8080
          </text>

          {/* CNI plugin on node 2 */}
          <rect
            x="592"
            y="428"
            width="252"
            height="76"
            rx="10"
            strokeWidth="1.5"
            className="fill-emerald-100/70 stroke-emerald-300 dark:fill-emerald-950/40 dark:stroke-emerald-700"
          />
          <text
            x="718"
            y="464"
            textAnchor="middle"
            className="fill-emerald-800 text-[19px] font-extrabold dark:fill-emerald-200"
          >
            CNI plugin
          </text>
          <text
            x="718"
            y="490"
            textAnchor="middle"
            className="fill-emerald-600 text-[13.5px] dark:fill-emerald-300"
          >
            delivers to veth
          </text>

          {/* Step 1: DNS query */}
          <line
            x1="400"
            y1="112"
            x2="590"
            y2="112"
            strokeWidth="1.6"
            markerEnd="url(#sr-flow-arrow)"
            className="stroke-slate-400 dark:stroke-slate-500"
          />
          <text
            x="495"
            y="100"
            textAnchor="middle"
            className="fill-slate-500 text-[13.5px] font-semibold dark:fill-slate-400"
          >
            1 who is database?
          </text>

          {/* Step 2: DNS answer */}
          <line
            x1="592"
            y1="150"
            x2="402"
            y2="150"
            strokeWidth="1.6"
            markerEnd="url(#sr-flow-arrow)"
            className="stroke-slate-400 dark:stroke-slate-500"
          />
          <text
            x="495"
            y="172"
            textAnchor="middle"
            className="fill-slate-500 text-[13.5px] font-semibold dark:fill-slate-400"
          >
            2 10.96.0.50
          </text>

          {/* Step 3: to ClusterIP */}
          <line
            x1="230"
            y1="178"
            x2="230"
            y2="244"
            strokeWidth="1.6"
            markerEnd="url(#sr-flow-arrow)"
            className="stroke-slate-400 dark:stroke-slate-500"
          />
          <text
            x="246"
            y="216"
            className="fill-slate-500 text-[13.5px] font-semibold dark:fill-slate-400"
          >
            3 to ClusterIP
          </text>

          {/* Step 4: kernel DNAT */}
          <line
            x1="230"
            y1="338"
            x2="230"
            y2="398"
            strokeWidth="1.6"
            markerEnd="url(#sr-flow-arrow)"
            className="stroke-slate-400 dark:stroke-slate-500"
          />
          <text
            x="246"
            y="376"
            className="fill-slate-500 text-[13.5px] font-semibold dark:fill-slate-400"
          >
            4 kernel DNATs
          </text>

          {/* Step 5: overlay transport between nodes */}
          <line
            x1="400"
            y1="446"
            x2="592"
            y2="446"
            strokeWidth="1.6"
            markerStart="url(#sr-flow-arrow)"
            markerEnd="url(#sr-flow-arrow)"
            className="stroke-slate-400 dark:stroke-slate-500"
          />
          <text
            x="496"
            y="436"
            textAnchor="middle"
            className="fill-slate-500 text-[13.5px] font-semibold dark:fill-slate-400"
          >
            5 VXLAN / BGP
          </text>

          {/* Step 6: deliver to veth */}
          <line
            x1="718"
            y1="428"
            x2="718"
            y2="398"
            strokeWidth="1.6"
            markerEnd="url(#sr-flow-arrow)"
            className="stroke-slate-400 dark:stroke-slate-500"
          />
          <text
            x="734"
            y="420"
            className="fill-slate-500 text-[13.5px] font-semibold dark:fill-slate-400"
          >
            6 deliver
          </text>
        </svg>
      </div>
      <p className="mt-1 text-[10px] text-slate-400 dark:text-slate-500 sm:hidden">
        برای دیدن همه اجزا، نمودار را افقی بکشید.
      </p>

      <p className="mt-3 text-[11px] leading-6 text-slate-500 dark:text-slate-400">
        این شکل فقط یکی از وظایف <span className="font-mono">CNI</span> را نشان
        می‌دهد: رساندن بسته به Pod مقصد. دو وظیفهٔ دیگر، یعنی ساخت veth و
        تخصیص IP (IPAM)، در این شکل نیامده‌اند؛ IPAM را در درس مربوط به خودش جدا
        بررسی می‌کنیم.
      </p>
    </div>
  )
}
