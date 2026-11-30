export function IptablesVsEbpfDiagram() {
  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <span className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
        نمودار مقایسهٔ datapath
      </span>
      <h4 className="mt-0.5 text-base font-extrabold text-slate-900 dark:text-white">
        iptables در برابر eBPF: پیمایش زنجیره یا lookup در map؟
      </h4>

      <div
        dir="ltr"
        className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/60 p-2 dark:border-slate-800 dark:bg-slate-950/40"
      >
        <svg
          viewBox="0 0 900 440"
          role="img"
          aria-label="مقایسهٔ دو datapath: در سمت iptables هر بسته از زنجیرهٔ قواعد KUBE-SERVICES و KUBE-SVC و KUBE-SEP عبور می‌کند و با زیاد شدن سرویس‌ها زنجیره بلندتر می‌شود؛ در سمت eBPF یک برنامه در نقطهٔ عبور بسته با یک lookup در map به backend می‌رسد"
          className="h-auto w-full select-none"
          style={{ minWidth: 680 }}
        >
          <defs>
            <marker
              id="ipt-arrow"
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
              id="ebpf-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-emerald-500 dark:fill-emerald-400" />
            </marker>
            <marker
              id="ebpf-lookup-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-emerald-400 dark:fill-emerald-500" />
            </marker>
          </defs>

          {/* Divider */}
          <line
            x1="450"
            y1="24"
            x2="450"
            y2="416"
            strokeWidth="1.5"
            strokeDasharray="5 5"
            className="stroke-slate-300 dark:stroke-slate-700"
          />

          {/* ---------- Left: iptables ---------- */}
          <text
            x="32"
            y="46"
            className="fill-slate-800 text-[17px] font-extrabold dark:fill-slate-100"
          >
            iptables
          </text>
          <text
            x="32"
            y="68"
            className="fill-slate-500 text-[12.5px] dark:fill-slate-400"
          >
            chain of rules, walked per packet
          </text>

          {/* packet in */}
          <rect
            x="32"
            y="112"
            width="96"
            height="44"
            rx="9"
            strokeWidth="1.5"
            className="fill-primary-100/80 stroke-primary-300 dark:fill-primary-950/50 dark:stroke-primary-700"
          />
          <text
            x="80"
            y="139"
            textAnchor="middle"
            className="fill-primary-800 text-[13px] font-bold dark:fill-primary-200"
          >
            packet in
          </text>
          <line
            x1="128"
            y1="134"
            x2="186"
            y2="134"
            strokeWidth="2"
            markerEnd="url(#ipt-arrow)"
            className="stroke-primary-500 dark:stroke-primary-400"
          />

          {/* chain boxes */}
          <rect
            x="190"
            y="112"
            width="190"
            height="44"
            rx="9"
            strokeWidth="1.5"
            className="fill-slate-100/80 stroke-slate-300 dark:fill-slate-800/70 dark:stroke-slate-600"
          />
          <text
            x="285"
            y="139"
            textAnchor="middle"
            className="fill-slate-800 font-mono text-[13px] font-bold dark:fill-slate-100"
          >
            KUBE-SERVICES
          </text>

          <rect
            x="190"
            y="182"
            width="190"
            height="44"
            rx="9"
            strokeWidth="1.5"
            className="fill-slate-100/80 stroke-slate-300 dark:fill-slate-800/70 dark:stroke-slate-600"
          />
          <text
            x="285"
            y="209"
            textAnchor="middle"
            className="fill-slate-800 font-mono text-[13px] font-bold dark:fill-slate-100"
          >
            KUBE-SVC-XXXX
          </text>

          <rect
            x="190"
            y="252"
            width="190"
            height="44"
            rx="9"
            strokeWidth="1.5"
            className="fill-slate-100/80 stroke-slate-300 dark:fill-slate-800/70 dark:stroke-slate-600"
          />
          <text
            x="285"
            y="279"
            textAnchor="middle"
            className="fill-slate-800 font-mono text-[13px] font-bold dark:fill-slate-100"
          >
            KUBE-SEP-AAAA
          </text>

          <rect
            x="190"
            y="322"
            width="190"
            height="44"
            rx="9"
            strokeWidth="1.5"
            className="fill-slate-100/80 stroke-slate-300 dark:fill-slate-800/70 dark:stroke-slate-600"
          />
          <text
            x="285"
            y="349"
            textAnchor="middle"
            className="fill-slate-800 font-mono text-[13px] font-bold dark:fill-slate-100"
          >
            endpoint → pod
          </text>

          {/* vertical chain arrows */}
          <line
            x1="285"
            y1="156"
            x2="285"
            y2="178"
            strokeWidth="2"
            markerEnd="url(#ipt-arrow)"
            className="stroke-primary-500 dark:stroke-primary-400"
          />
          <line
            x1="285"
            y1="226"
            x2="285"
            y2="248"
            strokeWidth="2"
            markerEnd="url(#ipt-arrow)"
            className="stroke-primary-500 dark:stroke-primary-400"
          />
          <line
            x1="285"
            y1="296"
            x2="285"
            y2="318"
            strokeWidth="2"
            markerEnd="url(#ipt-arrow)"
            className="stroke-primary-500 dark:stroke-primary-400"
          />

          {/* stacked hint boxes */}
          <rect
            x="200"
            y="188"
            width="190"
            height="44"
            rx="9"
            strokeWidth="1"
            strokeDasharray="4 4"
            className="fill-none stroke-slate-300 dark:stroke-slate-600"
          />
          <rect
            x="210"
            y="258"
            width="190"
            height="44"
            rx="9"
            strokeWidth="1"
            strokeDasharray="4 4"
            className="fill-none stroke-slate-300 dark:stroke-slate-600"
          />

          {/* complexity note */}
          <text
            x="285"
            y="396"
            textAnchor="middle"
            className="fill-rose-600 text-[12.5px] font-bold dark:fill-rose-400"
          >
            #Services ↑ ⇒ chain ↑ ⇒ O(n) per packet
          </text>

          {/* ---------- Right: eBPF ---------- */}
          <text
            x="480"
            y="46"
            className="fill-slate-800 text-[17px] font-extrabold dark:fill-slate-100"
          >
            eBPF
          </text>
          <text
            x="480"
            y="68"
            className="fill-slate-500 text-[12.5px] dark:fill-slate-400"
          >
            program at the hook, one map lookup
          </text>

          {/* packet in */}
          <rect
            x="470"
            y="150"
            width="96"
            height="44"
            rx="9"
            strokeWidth="1.5"
            className="fill-emerald-100/70 stroke-emerald-300 dark:fill-emerald-950/40 dark:stroke-emerald-700"
          />
          <text
            x="518"
            y="177"
            textAnchor="middle"
            className="fill-emerald-800 text-[13px] font-bold dark:fill-emerald-200"
          >
            packet in
          </text>
          <line
            x1="566"
            y1="172"
            x2="612"
            y2="172"
            strokeWidth="2"
            markerEnd="url(#ebpf-arrow)"
            className="stroke-emerald-500 dark:stroke-emerald-400"
          />

          {/* eBPF program */}
          <rect
            x="616"
            y="128"
            width="156"
            height="88"
            rx="10"
            strokeWidth="1.5"
            className="fill-emerald-100/70 stroke-emerald-300 dark:fill-emerald-950/40 dark:stroke-emerald-700"
          />
          <text
            x="694"
            y="162"
            textAnchor="middle"
            className="fill-emerald-800 text-[14px] font-extrabold dark:fill-emerald-200"
          >
            eBPF program
          </text>
          <text
            x="694"
            y="188"
            textAnchor="middle"
            className="fill-emerald-600 font-mono text-[12px] dark:fill-emerald-300"
          >
            at hook point
          </text>

          {/* map */}
          <rect
            x="616"
            y="286"
            width="156"
            height="66"
            rx="10"
            strokeWidth="1.5"
            className="fill-slate-100/80 stroke-slate-300 dark:fill-slate-800/70 dark:stroke-slate-600"
          />
          <text
            x="694"
            y="314"
            textAnchor="middle"
            className="fill-slate-800 text-[13.5px] font-extrabold dark:fill-slate-100"
          >
            map
          </text>
          <text
            x="694"
            y="337"
            textAnchor="middle"
            className="fill-slate-500 font-mono text-[11.5px] dark:fill-slate-400"
          >
            service → backend
          </text>

          {/* lookup arrow */}
          <line
            x1="694"
            y1="216"
            x2="694"
            y2="282"
            strokeWidth="1.8"
            strokeDasharray="5 4"
            markerEnd="url(#ebpf-lookup-arrow)"
            className="stroke-emerald-500 dark:stroke-emerald-400"
          />
          <text
            x="708"
            y="254"
            className="fill-emerald-600 text-[12px] font-semibold dark:fill-emerald-300"
          >
            lookup
          </text>

          {/* output */}
          <line
            x1="772"
            y1="172"
            x2="824"
            y2="172"
            strokeWidth="2"
            markerEnd="url(#ebpf-arrow)"
            className="stroke-emerald-500 dark:stroke-emerald-400"
          />
          <text
            x="798"
            y="160"
            textAnchor="middle"
            className="fill-emerald-600 text-[12px] font-semibold dark:fill-emerald-300"
          >
            forward
          </text>
          <text
            x="838"
            y="177"
            className="fill-slate-500 text-[12.5px] font-semibold dark:fill-slate-400"
          >
            pod
          </text>

          {/* complexity note */}
          <text
            x="694"
            y="396"
            textAnchor="middle"
            className="fill-emerald-600 text-[12.5px] font-bold dark:fill-emerald-400"
          >
            #Services ↑ ⇒ map grows, lookup still O(1)
          </text>
        </svg>
      </div>
      <p className="mt-1 text-[10px] text-slate-400 dark:text-slate-500 sm:hidden">
        برای دیدن همه اجزا، نمودار را افقی بکشید.
      </p>

      <p className="mt-3 text-[11px] leading-6 text-slate-500 dark:text-slate-400">
        در <span className="font-mono">iptables</span> هر بسته باید زنجیرهٔ قواعد را
        از بالا به پایین طی کند، پس با زیاد شدن <span className="font-mono">Service</span>
        ها زنجیره بلندتر و تصمیم کندتر می‌شود. در <span className="font-mono">eBPF</span>{' '}
        یک برنامه در همان نقطهٔ عبور بسته با یک <span className="font-mono">lookup</span>{' '}
        در <span className="font-mono">map</span> به <span className="font-mono">backend</span>{' '}
        می‌رسد و زمان تصمیم تقریباً ثابت می‌ماند.
      </p>
    </div>
  )
}
