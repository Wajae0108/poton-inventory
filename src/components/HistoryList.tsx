import type { HistoryEntry, HistoryType } from '../types'
import { HISTORY_TYPE_LABELS, formatChange, formatQuantity } from '../lib/inventory'
import { formatDateTime } from '../lib/date'

const TYPE_STYLES: Record<HistoryType, string> = {
  register: 'bg-cream-100 text-espresso-700',
  inbound: 'bg-sage-50 text-sage-700',
  usage: 'bg-cream-100 text-espresso-700',
  disposal: 'bg-rose-soft text-rose-ink',
  count: 'bg-amber-soft text-amber-ink',
}

export function HistoryTypeBadge({ type }: { type: HistoryType }) {
  return (
    <span className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${TYPE_STYLES[type]}`}>
      {HISTORY_TYPE_LABELS[type]}
    </span>
  )
}

export function ChangeText({ entry }: { entry: HistoryEntry }) {
  const color = entry.change > 0 ? 'text-sage-700' : 'text-rose-ink'
  return <span className={`font-semibold tabular-nums ${color}`}>{formatChange(entry.change, entry.unit)}</span>
}

interface HistoryListProps {
  entries: HistoryEntry[]
}

/** 변경 기록: 데스크톱은 표, 모바일은 카드 */
export function HistoryList({ entries }: HistoryListProps) {
  return (
    <>
      <div className="hidden overflow-x-auto rounded-2xl border border-cream-200 bg-white lg:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">재고 변경 기록</caption>
          <thead className="border-b border-cream-200 bg-cream-100/60 text-xs text-espresso-600">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">일시</th>
              <th scope="col" className="px-4 py-3 font-semibold">품목</th>
              <th scope="col" className="px-4 py-3 font-semibold">처리 유형</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">이전</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">변경량</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">이후</th>
              <th scope="col" className="px-4 py-3 font-semibold">사유</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-100">
            {entries.map((entry) => (
              <tr key={entry.id}>
                <td className="px-4 py-3 whitespace-nowrap text-espresso-700 tabular-nums">
                  <time dateTime={entry.createdAt}>{formatDateTime(entry.createdAt)}</time>
                </td>
                <td className="px-4 py-3 font-semibold whitespace-nowrap">{entry.itemName}</td>
                <td className="px-4 py-3">
                  <HistoryTypeBadge type={entry.type} />
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums text-espresso-700">
                  {formatQuantity(entry.before, entry.unit)}
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <ChangeText entry={entry} />
                </td>
                <td className="px-4 py-3 text-right font-semibold whitespace-nowrap tabular-nums">
                  {formatQuantity(entry.after, entry.unit)}
                </td>
                <td className="px-4 py-3 text-espresso-700">{entry.reason || <span className="text-espresso-500">—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="grid gap-2 md:grid-cols-2 lg:hidden">
        {entries.map((entry) => (
          <li key={entry.id} className="rounded-2xl border border-cream-200 bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold">{entry.itemName}</p>
              <HistoryTypeBadge type={entry.type} />
            </div>
            <p className="mt-2 flex items-baseline gap-2 text-sm tabular-nums">
              <span className="text-espresso-600">{formatQuantity(entry.before, entry.unit)}</span>
              <span aria-hidden>→</span>
              <span className="sr-only">에서</span>
              <span className="font-bold">{formatQuantity(entry.after, entry.unit)}</span>
              <span>(<ChangeText entry={entry} />)</span>
            </p>
            <p className="mt-1 text-sm text-espresso-700">{entry.reason || '사유 없음'}</p>
            <p className="mt-1 text-xs text-espresso-500 tabular-nums">
              <time dateTime={entry.createdAt}>{formatDateTime(entry.createdAt)}</time>
            </p>
          </li>
        ))}
      </ul>
    </>
  )
}
