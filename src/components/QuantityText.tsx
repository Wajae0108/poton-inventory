import type { InventoryItem } from '../types'
import { formatQuantity, getStockStatus } from '../lib/inventory'

const COLORS = { normal: 'text-espresso-900', low: 'text-amber-ink', out: 'text-rose-ink' }

/** "6팩 / 기준 8팩"처럼 숫자와 단위를 크게, 기준은 작게 보여 줍니다. */
export function QuantityText({ item }: { item: InventoryItem }) {
  return (
    <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
      <span className={`text-lg font-bold tabular-nums ${COLORS[getStockStatus(item)]}`}>
        {formatQuantity(item.quantity)}
        <span className="ml-0.5 text-sm font-medium">{item.unit}</span>
      </span>
      <span className="text-xs text-espresso-500 tabular-nums">/ 기준 {formatQuantity(item.minQuantity, item.unit)}</span>
    </span>
  )
}
