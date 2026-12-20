import { ClipboardCheck, Minus, Pencil, Plus } from 'lucide-react'
import type { AdjustmentType, InventoryItem } from '../types'

export type InventoryAction = AdjustmentType | 'edit'

interface ItemActionsProps {
  item: InventoryItem
  onAction: (item: InventoryItem, action: InventoryAction) => void
  /** 모바일 카드에서는 버튼을 가로로 꽉 채워 누르기 쉽게 */
  stretch?: boolean
}

const actionButton =
  'inline-flex h-9 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-cream-300 bg-white px-2.5 text-sm font-medium text-espresso-800 hover:border-espresso-500 hover:bg-cream-50'

/** 표와 카드에서 함께 쓰는 품목별 처리 버튼 묶음 */
export function ItemActions({ item, onAction, stretch = false }: ItemActionsProps) {
  const name = <span className="sr-only">{item.name} </span>
  return (
    <div className={stretch ? 'grid grid-cols-[1fr_1.3fr_1fr_1fr] gap-1.5' : 'flex justify-end gap-1.5'}>
      <button type="button" className={actionButton} onClick={() => onAction(item, 'inbound')}>
        <Plus className="size-4" aria-hidden />
        {name}입고
      </button>
      <button type="button" className={actionButton} onClick={() => onAction(item, 'usage')}>
        <Minus className="size-4" aria-hidden />
        {name}사용·폐기
      </button>
      <button type="button" className={actionButton} onClick={() => onAction(item, 'count')}>
        <ClipboardCheck className="size-4" aria-hidden />
        {name}실사
      </button>
      <button
        type="button"
        className={actionButton}
        onClick={() => onAction(item, 'edit')}
        aria-label={`${item.name} 정보 수정`}
        title="정보 수정"
      >
        <Pencil className="size-4" aria-hidden />
        {stretch && <span aria-hidden>수정</span>}
      </button>
    </div>
  )
}
