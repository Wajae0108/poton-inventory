import { AlertTriangle, ArrowRight, ClipboardList, History, Package, PackagePlus, PartyPopper, Plus, XCircle } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { useInventory } from '../context/InventoryContext'
import { CATEGORY_LABELS, getAttentionItems, getStockStatus, sortHistoryDesc, summarize } from '../lib/inventory'
import { formatDateTime, formatToday, isSameDay } from '../lib/date'
import { EmptyState } from '../components/EmptyState'
import { ChangeText, HistoryTypeBadge } from '../components/HistoryList'
import { PageHeader } from '../components/PageHeader'
import { QuantityText } from '../components/QuantityText'
import { StatCard } from '../components/StatCard'
import { StatusBadge } from '../components/StatusBadge'
import { StockAdjustmentDialog } from '../components/StockAdjustmentDialog'
import { buttonPrimary, buttonSecondary } from '../components/styles'

export function DashboardPage() {
  const { items, history } = useInventory()
  // 부족 목록에서 바로 '입고'를 누르면 열리는 대화상자 대상
  const [restockId, setRestockId] = useState<string | null>(null)
  const restockItem = items.find((item) => item.id === restockId)

  // 요약 수치와 목록은 저장하지 않고 원본 상태(items, history)에서 매번 계산합니다.
  const summary = summarize(items)
  const attentionItems = getAttentionItems(items)
  const recentHistory = sortHistoryDesc(history).slice(0, 5)
  const todayCount = history.filter((entry) => isSameDay(entry.createdAt)).length

  return (
    <>
      <PageHeader
        title="오늘의 재고 현황"
        description={`${formatToday()} · 마감 전 부족한 재료부터 확인하세요.`}
        actions={
          <>
            <Link to="/inventory" className={buttonPrimary}>
              <ClipboardList className="size-4" aria-hidden />
              재고 목록·실사
            </Link>
            <Link to="/history" className={buttonSecondary}>
              <History className="size-4" aria-hidden />
              변경 기록
            </Link>
          </>
        }
      />

      <section aria-label="재고 요약" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="전체 품목" value={summary.total} unit="개" icon={Package} to="/inventory" linkLabel="전체 목록 보기" />
        <StatCard
          label="부족"
          value={summary.low}
          unit="개"
          icon={AlertTriangle}
          tone="low"
          to="/inventory?status=low"
          linkLabel="부족 품목만 보기"
        />
        <StatCard
          label="품절"
          value={summary.out}
          unit="개"
          icon={XCircle}
          tone="out"
          to="/inventory?status=out"
          linkLabel="품절 품목만 보기"
        />
        <StatCard label="오늘 변경" value={todayCount} unit="건" icon={History} to="/history" linkLabel="기록 보기" />
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        <section aria-labelledby="attention-title" className="lg:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="attention-title" className="text-lg font-bold">
              확인이 필요한 재고 <span className="text-espresso-500 tabular-nums">{attentionItems.length}</span>
            </h2>
            <Link to="/inventory" className="text-sm text-espresso-600 hover:text-espresso-900">
              재고 관리에서 보기
            </Link>
          </div>

          {items.length === 0 ? (
            <EmptyState
              icon={PackagePlus}
              title="등록된 품목이 없습니다"
              description="재고 관리에서 품목을 등록하거나, 설정에서 시연 데이터를 다시 불러올 수 있습니다."
              action={
                <>
                  <Link to="/inventory" className={buttonPrimary}>품목 등록하러 가기</Link>
                  <Link to="/settings" className={buttonSecondary}>설정</Link>
                </>
              }
            />
          ) : attentionItems.length === 0 ? (
            <EmptyState
              icon={PartyPopper}
              title="부족하거나 품절된 품목이 없습니다"
              description="모든 품목이 최소 보유 기준 이상입니다."
            />
          ) : (
            <ul className="divide-y divide-cream-100 overflow-hidden rounded-2xl border border-cream-200 bg-white">
              {attentionItems.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
                  <div className="min-w-0 basis-full sm:flex-1 sm:basis-auto">
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold">
                      {item.name}
                      <StatusBadge status={getStockStatus(item)} />
                    </p>
                    <p className="text-xs text-espresso-500">
                      {CATEGORY_LABELS[item.category]} · {item.location}
                    </p>
                  </div>
                  <div className="flex w-full items-center justify-between gap-3 sm:w-auto">
                  <QuantityText item={item} />
                  <button
                    type="button"
                    onClick={() => setRestockId(item.id)}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-cream-300 bg-white px-3 text-sm font-medium hover:border-espresso-500"
                  >
                    <Plus className="size-4" aria-hidden />
                    <span className="sr-only">{item.name} </span>입고
                  </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="recent-title" className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="recent-title" className="text-lg font-bold">최근 변경 기록</h2>
            <Link to="/history" className="inline-flex items-center gap-0.5 text-sm text-espresso-600 hover:text-espresso-900">
              전체 기록 <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
          {recentHistory.length === 0 ? (
            <EmptyState
              icon={History}
              title="아직 변경 기록이 없습니다"
              description="입고·사용·폐기·실사 보정을 하면 이곳에 최근 기록이 표시됩니다."
            />
          ) : (
            <ol className="divide-y divide-cream-100 rounded-2xl border border-cream-200 bg-white">
              {recentHistory.map((entry) => (
                <li key={entry.id} className="px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-medium">{entry.itemName}</p>
                    <HistoryTypeBadge type={entry.type} />
                  </div>
                  <div className="mt-1 flex items-center justify-between text-sm">
                    <time dateTime={entry.createdAt} className="text-xs text-espresso-500 tabular-nums">
                      {formatDateTime(entry.createdAt)}
                    </time>
                    <ChangeText entry={entry} />
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      {restockItem && (
        <StockAdjustmentDialog item={restockItem} initialType="inbound" onClose={() => setRestockId(null)} />
      )}
    </>
  )
}
