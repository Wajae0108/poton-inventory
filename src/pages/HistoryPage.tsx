import { History, SearchX } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import type { HistoryType } from '../types'
import { useInventory } from '../context/InventoryContext'
import { HISTORY_TYPES, HISTORY_TYPE_LABELS, normalizeKeyword, sortHistoryDesc } from '../lib/inventory'
import { EmptyState } from '../components/EmptyState'
import { FilterChips } from '../components/FilterChips'
import { HistoryList } from '../components/HistoryList'
import { PageHeader } from '../components/PageHeader'
import { SearchInput } from '../components/SearchInput'
import { buttonPrimary, buttonSecondary } from '../components/styles'

export function HistoryPage() {
  const { items, history } = useInventory()
  const [keyword, setKeyword] = useState('')
  const [type, setType] = useState<HistoryType | 'all'>('all')

  // 품목 이름이 바뀐 경우에도 검색되도록 현재 이름도 함께 비교합니다.
  const currentNames = new Map(items.map((item) => [item.id, item.name]))
  const normalized = normalizeKeyword(keyword)
  const filtered = sortHistoryDesc(history).filter((entry) => {
    if (type !== 'all' && entry.type !== type) return false
    if (!normalized) return true
    const names = [entry.itemName, currentNames.get(entry.itemId) ?? '']
    return names.some((name) => normalizeKeyword(name).includes(normalized))
  })

  const typeOptions = [
    { value: 'all' as const, label: '전체' },
    ...HISTORY_TYPES.map((value) => ({ value, label: HISTORY_TYPE_LABELS[value] })),
  ]

  const resetFilters = () => {
    setKeyword('')
    setType('all')
  }

  return (
    <>
      <PageHeader title="변경 기록" description="언제, 얼마나, 왜 수량이 바뀌었는지 최근 순으로 확인합니다." />

      {history.length === 0 ? (
        <EmptyState
          icon={History}
          title="아직 변경 기록이 없습니다"
          description="재고 관리에서 입고·사용·폐기·실사 보정을 하면 이곳에 기록이 쌓입니다."
          action={
            <Link to="/inventory" className={buttonPrimary}>
              재고 관리로 이동
            </Link>
          }
        />
      ) : (
        <>
          <div className="mb-5 space-y-3 rounded-2xl border border-cream-200 bg-white/60 p-4">
            <SearchInput id="history-search" label="품목명으로 기록 검색" value={keyword} onChange={setKeyword} placeholder="품목명 검색" />
            <FilterChips label="처리 유형" options={typeOptions} value={type} onChange={setType} />
          </div>

          <p className="mb-3 text-sm text-espresso-600" aria-live="polite">
            전체 {history.length}건 중 <strong className="text-espresso-900 tabular-nums">{filtered.length}건</strong> 표시 · 최근 기록부터
          </p>

          {filtered.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="조건에 맞는 기록이 없습니다"
              description="검색어나 처리 유형을 바꿔 보세요."
              action={
                <button type="button" onClick={resetFilters} className={buttonSecondary}>
                  검색·필터 초기화
                </button>
              }
            />
          ) : (
            <HistoryList entries={filtered} />
          )}
        </>
      )}
    </>
  )
}
