import { MapPin } from 'lucide-react'
import type { InventoryItem } from '../types'
import { CATEGORY_LABELS, getStockStatus } from '../lib/inventory'
import { ItemActions, type InventoryAction } from './ItemActions'
import { QuantityText } from './QuantityText'
import { StatusBadge } from './StatusBadge'

interface InventoryTableProps {
  items: InventoryItem[]
  onAction: (item: InventoryItem, action: InventoryAction) => void
}

/** 데스크톱(md 이상)용 재고 표 */
export function InventoryTable({ items, onAction }: InventoryTableProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-cream-200 bg-white">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">재고 목록</caption>
        <thead className="border-b border-cream-200 bg-cream-100/60 text-xs text-espresso-600">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">품목</th>
            <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">현재 수량 / 최소 기준</th>
            <th scope="col" className="px-4 py-3 font-semibold">상태</th>
            <th scope="col" className="hidden px-4 py-3 font-semibold xl:table-cell">보관 위치</th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">처리</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-cream-100">
          {items.map((item) => (
            <tr key={item.id} className="hover:bg-cream-50/70">
              <td className="px-4 py-3">
                <p className="font-semibold text-espresso-900">{item.name}</p>
                <p className="text-xs text-espresso-500">
                  {CATEGORY_LABELS[item.category]}
                  <span className="xl:hidden"> · {item.location}</span>
                </p>
              </td>
              <td className="px-4 py-3">
                <QuantityText item={item} />
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={getStockStatus(item)} />
              </td>
              <td className="hidden px-4 py-3 text-espresso-700 xl:table-cell">
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <MapPin className="size-3.5 text-espresso-500" aria-hidden />
                  {item.location}
                </span>
              </td>
              <td className="px-4 py-3">
                <ItemActions item={item} onAction={onAction} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
