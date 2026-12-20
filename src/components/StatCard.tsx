import { ChevronRight, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'

type Tone = 'default' | 'low' | 'out'

const TONES: Record<Tone, string> = {
  default: 'text-espresso-900',
  low: 'text-amber-ink',
  out: 'text-rose-ink',
}

interface StatCardProps {
  label: string
  value: number
  unit: string
  icon: LucideIcon
  to: string
  linkLabel: string
  tone?: Tone
}

/** 대시보드 요약 카드. 누르면 해당 조건으로 걸러진 목록으로 이동합니다. */
export function StatCard({ label, value, unit, icon: Icon, to, linkLabel, tone = 'default' }: StatCardProps) {
  return (
    <Link
      to={to}
      className="group flex flex-col justify-between gap-3 rounded-2xl border border-cream-200 bg-white/70 p-4 transition hover:border-espresso-500/40 hover:bg-white md:p-5"
    >
      <div className="flex items-center justify-between text-sm font-medium text-espresso-600">
        <span className="flex items-center gap-2">
          <Icon className="size-4" aria-hidden />
          {label}
        </span>
      </div>
      <p className={`text-3xl font-bold tabular-nums tracking-tight ${TONES[tone]}`}>
        {value}
        <span className="ml-1 text-base font-medium text-espresso-600">{unit}</span>
      </p>
      <span className="flex items-center gap-0.5 text-xs text-espresso-600 group-hover:text-espresso-900">
        {linkLabel}
        <ChevronRight className="size-3.5" aria-hidden />
      </span>
    </Link>
  )
}
