import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react'
import type { StockStatus } from '../types'
import { STATUS_LABELS } from '../lib/inventory'

const STYLES: Record<StockStatus, { className: string; Icon: typeof CheckCircle2 }> = {
  normal: { className: 'bg-sage-50 text-sage-700 ring-sage-600/25', Icon: CheckCircle2 },
  low: { className: 'bg-amber-soft text-amber-ink ring-amber-ink/25', Icon: AlertTriangle },
  out: { className: 'bg-rose-soft text-rose-ink ring-rose-ink/25', Icon: XCircle },
}

interface StatusBadgeProps {
  status: StockStatus
}

/** 색상만이 아니라 아이콘과 글자(정상·부족·품절)로도 상태를 구별합니다. */
export function StatusBadge({ status }: StatusBadgeProps) {
  const { className, Icon } = STYLES[status]
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${className}`}
    >
      <Icon className="size-3.5" aria-hidden />
      {STATUS_LABELS[status]}
    </span>
  )
}
