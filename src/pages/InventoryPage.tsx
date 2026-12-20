import { PackagePlus, Plus, SearchX } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import type { AdjustmentType, Category, InventoryItem, StockStatus } from '../types'
import { useInventory } from '../context/InventoryContext'
import {
  CATEGORIES,
  CATEGORY_LABELS,
  STATUSES,
  STATUS_LABELS,
  filterItems,
  getStockStatus,
} from '../lib/inventory'
import { EmptyState } from '../components/EmptyState'
import { FilterChips } from '../components/FilterChips'
import { InventoryCard } from '../components/InventoryCard'
import { InventoryTable } from '../components/InventoryTable'
import type { InventoryAction } from '../components/ItemActions'
import { ItemFormDialog } from '../components/ItemFormDialog'
import { PageHeader } from '../components/PageHeader'
import { SearchInput } from '../components/SearchInput'
import { StockAdjustmentDialog } from '../components/StockAdjustmentDialog'
import { buttonPrimary, buttonSecondary } from '../components/styles'

/** 지금 열려 있는 대화상자. 품목은 id로만 기억하고, 그릴 때 최신 품목을 다시 찾습니다. */
type DialogState =
  | { kind: 'adjust'; itemId: string; type: AdjustmentType }
  | { kind: 'edit'; itemId: string }
  | { kind: 'create' }
  | null

export function InventoryPage() {
  const { items } = useInventory()
  const [dialog, setDialog] = useState<DialogState>(null)

  // 검색어와 필터를 주소(?q=&category=&status=)에 담아 두면
  // 대시보드에서 '부족 품목만 보기'로 바로 들어오거나 새로고침해도 조건이 유지됩니다.
  const [searchParams, setSearchParams] = useSearchParams()
  const keyword = searchParams.get('q') ?? ''
  const categoryParam = searchParams.get('category')
  const statusParam = searchParams.get('status')
  const category: Category | 'all' = CATEGORIES.includes(categoryParam as Category) ? (categoryParam as Category) : 'all'
  const status: StockStatus | 'all' = STATUSES.includes(statusParam as StockStatus) ? (statusParam as StockStatus) : 'all'

  function updateParam(key: string, value: string) {
    // 현재 렌더링의 searchParams를 복사해 한 항목만 바꿉니다.
    const next = new URLSearchParams(searchParams)
    if (value === '' || value === 'all') next.delete(key)
    else next.set(key, value)
    setSearchParams(next, { replace: true })
  }

  const filtered = filterItems(items, { keyword, category, status })
  const hasFilter = keyword !== '' || category !== 'all' || status !== 'all'

  function handleAction(item: InventoryItem, action: InventoryAction) {
    setDialog(action === 'edit' ? { kind: 'edit', itemId: item.id } : { kind: 'adjust', itemId: item.id, type: action })
  }

  const dialogItem = dialog && dialog.kind !== 'create' ? items.find((item) => item.id === dialog.itemId) : undefined
  const closeDialog = () => setDialog(null)

  const categoryOptions = [
    { value: 'all' as const, label: '전체' },
    ...CATEGORIES.map((value) => ({ value, label: CATEGORY_LABELS[value] })),
  ]
  const statusOptions = [
    { value: 'all' as const, label: '전체' },
    ...STATUSES.map((value) => ({
      value,
      label: STATUS_LABELS[value],
      count: items.filter((item) => getStockStatus(item) === value).length,
    })),
  ]

  return (
    <>
      <PageHeader
        title="재고 관리"
        description="입고·사용·폐기는 수량을 더하거나 빼고, 실사 보정은 직접 센 수량으로 맞춥니다."
        actions={
          <button type="button" onClick={() => setDialog({ kind: 'create' })} className={buttonPrimary}>
            <Plus className="size-4" aria-hidden />
            품목 등록
          </button>
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon={PackagePlus}
          title="등록된 품목이 없습니다"
          description="우유·시럽·파우더처럼 매장에서 관리할 품목을 먼저 등록해 주세요."
          action={
            <>
              <button type="button" onClick={() => setDialog({ kind: 'create' })} className={buttonPrimary}>
                <Plus className="size-4" aria-hidden />
                첫 품목 등록
              </button>
              <Link to="/settings" className={buttonSecondary}>
                시연 데이터 불러오기
              </Link>
            </>
          }
        />
      ) : (
        <>
          <div className="mb-5 space-y-3 rounded-2xl border border-cream-200 bg-white/60 p-4">
            <SearchInput
              id="inventory-search"
              label="품목명 검색"
              value={keyword}
              onChange={(value) => updateParam('q', value)}
              placeholder="품목명 검색 (예: 우유, 시럽)"
            />
            <FilterChips label="카테고리" options={categoryOptions} value={category} onChange={(value) => updateParam('category', value)} />
            <FilterChips label="상태" options={statusOptions} value={status} onChange={(value) => updateParam('status', value)} />
          </div>

          <div className="mb-3 flex items-center justify-between text-sm text-espresso-600">
            <p aria-live="polite">
              전체 {items.length}개 중 <strong className="text-espresso-900 tabular-nums">{filtered.length}개</strong> 표시
            </p>
            {hasFilter && (
              <button type="button" onClick={() => setSearchParams({}, { replace: true })} className="underline-offset-2 hover:underline">
                조건 초기화
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="조건에 맞는 품목이 없습니다"
              description={keyword ? `'${keyword}'에 해당하는 품목을 찾지 못했습니다. 검색어나 필터를 바꿔 보세요.` : '선택한 필터에 해당하는 품목이 없습니다.'}
              action={
                <button type="button" onClick={() => setSearchParams({}, { replace: true })} className={buttonSecondary}>
                  검색·필터 초기화
                </button>
              }
            />
          ) : (
            <>
              <div className="hidden lg:block">
                <InventoryTable items={filtered} onAction={handleAction} />
              </div>
              <div className="grid gap-3 md:grid-cols-2 lg:hidden">
                {filtered.map((item) => (
                  <InventoryCard key={item.id} item={item} onAction={handleAction} />
                ))}
              </div>
            </>
          )}
        </>
      )}

      {dialog?.kind === 'adjust' && dialogItem && (
        <StockAdjustmentDialog item={dialogItem} initialType={dialog.type} onClose={closeDialog} />
      )}
      {dialog?.kind === 'edit' && dialogItem && <ItemFormDialog item={dialogItem} onClose={closeDialog} />}
      {dialog?.kind === 'create' && <ItemFormDialog onClose={closeDialog} />}
    </>
  )
}
