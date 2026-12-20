import { MapPin } from 'lucide-react'
import type { InventoryItem } from '../types'
import { CATEGORY_LABELS, getStockStatus } from '../lib/inventory'
import { ItemActions, type InventoryAction } from './ItemActions'
import { QuantityText } from './QuantityText'
import { StatusBadge } from './StatusBadge'

interface InventoryCardProps {
  item: InventoryItem
  onAction: (item: InventoryItem, action: InventoryAction) => void
}

/** 모바일용 재고 카드: 한 손으로 보며 바로 처리할 수 있게 큰 버튼 배치 */
export function InventoryCard({ item, onAction }: InventoryCardProps) {
  return (
    <article className="rounded-2xl border border-cream-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-espresso-900">{item.name}</h3>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-espresso-500">
            {CATEGORY_LABELS[item.category]}
            <span aria-hidden>·</span>
            <MapPin className="size-3" aria-hidden />
            {item.location}
          </p>
        </div>
        <StatusBadge status={getStockStatus(item)} />
      </div>
      <div className="mt-3">
        <QuantityText item={item} />
      </div>
      <div className="mt-3">
        <ItemActions item={item} onAction={onAction} stretch />
      </div>
    </article>
  )
}
