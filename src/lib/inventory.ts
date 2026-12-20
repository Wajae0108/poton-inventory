// 재고 처리 규칙만 모아 둔 파일입니다. 화면(React)과 분리되어 있어 테스트하기 쉽습니다.
import type {
  AdjustmentType,
  Category,
  HistoryEntry,
  HistoryType,
  InventoryData,
  InventoryItem,
  ItemInput,
  StockStatus,
} from '../types'

export const CATEGORY_LABELS: Record<Category, string> = {
  dairy: '유제품',
  syrup: '시럽·소스',
  powder: '파우더',
  bakery: '베이커리',
  etc: '기타',
}

export const STATUS_LABELS: Record<StockStatus, string> = {
  normal: '정상',
  low: '부족',
  out: '품절',
}

export const HISTORY_TYPE_LABELS: Record<HistoryType, string> = {
  register: '신규 등록',
  inbound: '입고',
  usage: '사용',
  disposal: '폐기',
  count: '실사 보정',
}

export const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[]
export const STATUSES = Object.keys(STATUS_LABELS) as StockStatus[]
export const HISTORY_TYPES = Object.keys(HISTORY_TYPE_LABELS) as HistoryType[]

/** 한 번에 입력할 수 있는 최대 수량 (오타로 9999처럼 큰 값이 들어가는 것 방지) */
export const MAX_QUANTITY = 9999

/** 폐기와 실사 보정은 이유를 남겨야 나중에 손실 원인을 추적할 수 있으므로 사유 필수 */
export function isReasonRequired(type: AdjustmentType): boolean {
  return type === 'disposal' || type === 'count'
}

/**
 * 재고 상태 규칙
 * - 품절: 수량이 0
 * - 부족: 0보다 크고 최소 보유 기준보다 작음
 * - 정상: 최소 보유 기준 이상
 */
export function getStockStatus(item: Pick<InventoryItem, 'quantity' | 'minQuantity'>): StockStatus {
  if (item.quantity <= 0) return 'out'
  if (item.quantity < item.minQuantity) return 'low'
  return 'normal'
}

/**
 * 0.1 + 0.2 = 0.30000000000000004 같은 소수 오차를 막기 위해
 * 수량을 1/100 단위 정수로 바꿔 계산한 뒤 다시 소수로 돌립니다.
 */
function toCents(value: number): number {
  return Math.round(value * 100)
}

export function addQuantity(a: number, b: number): number {
  return (toCents(a) + toCents(b)) / 100
}

export function subtractQuantity(a: number, b: number): number {
  return (toCents(a) - toCents(b)) / 100
}

export type ParseResult = { ok: true; value: number } | { ok: false; error: string }

/**
 * 사용자가 입력한 수량 문자열을 검사합니다.
 * 빈 값, 숫자가 아닌 값, 음수, 소수 셋째 자리 이상, 너무 큰 값은 거부합니다.
 * 개봉한 재료를 고려해 0.5처럼 소수 둘째 자리까지 허용합니다.
 */
export function parseQuantity(raw: string, options: { allowZero: boolean }): ParseResult {
  const text = raw.trim()
  if (text === '') return { ok: false, error: '수량을 입력해 주세요.' }
  if (text.startsWith('-')) return { ok: false, error: '음수는 입력할 수 없습니다.' }
  if (!/^\d+(\.\d+)?$/.test(text)) return { ok: false, error: '숫자만 입력해 주세요. (예: 3, 0.5)' }
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return { ok: false, error: '소수는 둘째 자리까지 입력할 수 있습니다.' }

  const value = Number(text)
  if (value > MAX_QUANTITY) return { ok: false, error: `${MAX_QUANTITY.toLocaleString()} 이하로 입력해 주세요.` }
  if (!options.allowZero && value === 0) return { ok: false, error: '0보다 큰 수량을 입력해 주세요.' }
  return { ok: true, value }
}

export type AdjustmentResult =
  | { ok: true; changed: true; before: number; change: number; after: number }
  | { ok: true; changed: false; before: number }
  | { ok: false; error: string }

/**
 * 처리 유형에 따라 변경 후 수량을 계산합니다. (상태를 바꾸지 않는 순수 함수)
 * - 입고: 기존 수량 + 입력값
 * - 사용·폐기: 기존 수량 − 입력값 (현재 재고보다 많이 뺄 수 없음)
 * - 실사 보정: 입력값이 곧 '실제 남은 수량'. 변경량 = 실사 수량 − 시스템 수량
 */
export function calculateAdjustment(
  currentQuantity: number,
  type: AdjustmentType,
  amount: number,
  unit = '',
): AdjustmentResult {
  const before = currentQuantity
  let after: number

  if (type === 'inbound') {
    after = addQuantity(before, amount)
    if (after > MAX_QUANTITY) {
      return { ok: false, error: `입고 후 수량이 ${MAX_QUANTITY.toLocaleString()}을 넘을 수 없습니다.` }
    }
  } else if (type === 'usage' || type === 'disposal') {
    if (amount > before) {
      return { ok: false, error: `현재 재고(${formatQuantity(before, unit)})보다 많이 차감할 수 없습니다.` }
    }
    after = subtractQuantity(before, amount)
  } else {
    after = amount
  }

  // 수량이 그대로인 실사는 기록을 만들지 않도록 changed: false로 알려 줍니다.
  if (after === before) return { ok: true, changed: false, before }
  return { ok: true, changed: true, before, change: subtractQuantity(after, before), after }
}

/**
 * 재고 변경을 적용한 새 데이터를 돌려줍니다.
 * 품목 수량과 변경 기록을 한 번에 바꿔서 둘이 어긋나지 않게 합니다.
 */
export function applyHistoryEntry(data: InventoryData, entry: HistoryEntry): InventoryData {
  return {
    items: data.items.map((item) =>
      item.id === entry.itemId ? { ...item, quantity: entry.after, updatedAt: entry.createdAt } : item,
    ),
    history: [entry, ...data.history],
  }
}

/** 신규 품목과 '신규 등록' 기록을 함께 추가합니다. */
export function addNewItem(
  data: InventoryData,
  item: InventoryItem,
  entry: HistoryEntry,
): InventoryData {
  return { items: [...data.items, item], history: [entry, ...data.history] }
}

/** 품목 정보(이름·분류·단위·기준·위치)만 수정합니다. 수량은 재고 처리로만 바꿉니다. */
export function updateItemInfo(data: InventoryData, id: string, input: ItemInput, now: string): InventoryData {
  return {
    ...data,
    items: data.items.map((item) => (item.id === id ? { ...item, ...input, updatedAt: now } : item)),
  }
}

export interface InventorySummary {
  total: number
  normal: number
  low: number
  out: number
}

/** 대시보드 요약 수치는 저장하지 않고 항상 현재 품목 목록에서 계산합니다. */
export function summarize(items: InventoryItem[]): InventorySummary {
  const summary: InventorySummary = { total: items.length, normal: 0, low: 0, out: 0 }
  for (const item of items) summary[getStockStatus(item)] += 1
  return summary
}

/** 부족·품절 품목: 품절 먼저, 그다음 기준 대비 남은 비율이 낮은 순 */
export function getAttentionItems(items: InventoryItem[]): InventoryItem[] {
  const ratio = (item: InventoryItem) => (item.minQuantity > 0 ? item.quantity / item.minQuantity : 1)
  return items
    .filter((item) => getStockStatus(item) !== 'normal')
    .sort((a, b) => ratio(a) - ratio(b) || a.name.localeCompare(b.name, 'ko'))
}

export function normalizeKeyword(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, '')
}

export function filterItems(
  items: InventoryItem[],
  filters: { keyword: string; category: Category | 'all'; status: StockStatus | 'all' },
): InventoryItem[] {
  const keyword = normalizeKeyword(filters.keyword)
  return items.filter((item) => {
    if (keyword && !normalizeKeyword(item.name).includes(keyword)) return false
    if (filters.category !== 'all' && item.category !== filters.category) return false
    if (filters.status !== 'all' && getStockStatus(item) !== filters.status) return false
    return true
  })
}

/** 최근 기록부터 보여 주기 위해 시간 역순 정렬 */
export function sortHistoryDesc(history: HistoryEntry[]): HistoryEntry[] {
  return [...history].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
}

export function formatQuantity(value: number, unit = ''): string {
  const text = value.toLocaleString('ko-KR', { maximumFractionDigits: 2 })
  return unit ? `${text}${unit}` : text
}

/** 변경량에 +/− 부호를 붙여 표시 (예: +10, −1.5) */
export function formatChange(value: number, unit = ''): string {
  if (value === 0) return formatQuantity(0, unit)
  const sign = value > 0 ? '+' : '−'
  return `${sign}${formatQuantity(Math.abs(value), unit)}`
}
