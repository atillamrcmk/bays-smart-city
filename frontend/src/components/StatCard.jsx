// KPI kartı — varyanta göre sol border ve küçük ikon (veri odaklı vurgu).
const VARIANTS = {
  total: {
    border: "border-l-slate-500",
    iconWrap: "bg-slate-100 text-slate-600",
  },
  open: {
    border: "border-l-blue-600",
    iconWrap: "bg-blue-50 text-blue-700",
  },
  high: {
    border: "border-l-red-600",
    iconWrap: "bg-red-50 text-red-700",
  },
  solved: {
    border: "border-l-emerald-600",
    iconWrap: "bg-emerald-50 text-emerald-700",
  },
  critical: {
    border: "border-l-red-800",
    iconWrap: "bg-red-100 text-red-800",
  },
  highLevel: {
    border: "border-l-orange-600",
    iconWrap: "bg-orange-50 text-orange-800",
  },
  risk: {
    border: "border-l-violet-600",
    iconWrap: "bg-violet-50 text-violet-800",
  },
  category: {
    border: "border-l-cyan-700",
    iconWrap: "bg-cyan-50 text-cyan-900",
  },
};

function IconTotal() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM13.5 8.25a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18V8.25z" />
    </svg>
  );
}

function IconOpen() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function IconAlert() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
    </svg>
  );
}

function IconCheck() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function IconBolt() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
    </svg>
  );
}

function IconMapPin() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
    </svg>
  );
}

function IconTag() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
    </svg>
  );
}

const ICONS = {
  total: IconTotal,
  open: IconOpen,
  high: IconAlert,
  solved: IconCheck,
  critical: IconBolt,
  highLevel: IconAlert,
  risk: IconMapPin,
  category: IconTag,
};

export default function StatCard({ title, value, subtitle, variant = "total" }) {
  const v = VARIANTS[variant] || VARIANTS.total;
  const Icon = ICONS[variant] || ICONS.total;

  return (
    <article
      className={`rounded-lg border border-slate-200 border-l-4 bg-white p-5 shadow-card ${v.border}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm text-slate-500">{title}</p>
          <p className="mt-2 break-words text-2xl font-semibold tabular-nums text-slate-800 sm:text-3xl">
            {value}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">{subtitle}</p>
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${v.iconWrap}`}>
          <Icon />
        </div>
      </div>
    </article>
  );
}
