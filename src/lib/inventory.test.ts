import { describe, expect, it } from 'vitest'
import type { HistoryEntry, InventoryData, InventoryItem } from '../types'
import {
  addQuantity,
  applyHistoryEntry,
  calculateAdjustment,
  filterItems,
  formatChange,
  formatQuantity,
  getAttentionItems,
  getStockStatus,
  parseQuantity,
  summarize,
} from './inventory'
import { isInventoryData } from './storage'

function makeItem(overrides: Partial<InventoryItem>): InventoryItem {
  return {
    id: 'item-1',
    name: '서울우유 1L',
    category: 'dairy',
    quantity: 5,
    unit: '팩',
    minQuantity: 3,
    location: '바 냉장고',
    updatedAt: '2026-12-20T00:00:00.000Z',
    ...overrides,
  }
}

describe('재고 상태', () => {
  it('수량 0은 품절', () => {
    expect(getStockStatus({ quantity: 0, minQuantity: 3 })).toBe('out')
  })
  it('0보다 크고 기준보다 작으면 부족', () => {
    expect(getStockStatus({ quantity: 2.5, minQuantity: 3 })).toBe('low')
  })
  it('기준과 같거나 크면 정상', () => {
    expect(getStockStatus({ quantity: 3, minQuantity: 3 })).toBe('normal')
    expect(getStockStatus({ quantity: 10, minQuantity: 3 })).toBe('normal')
  })
})

describe('수량 입력 검사', () => {
  it('정수와 소수 둘째 자리까지 허용', () => {
    expect(parseQuantity('3', { allowZero: false })).toEqual({ ok: true, value: 3 })
    expect(parseQuantity(' 0.5 ', { allowZero: false })).toEqual({ ok: true, value: 0.5 })
    expect(parseQuantity('1.25', { allowZero: false })).toEqual({ ok: true, value: 1.25 })
  })
  it('빈 값, 음수, 문자, 지수 표기, 소수 셋째 자리는 거부', () => {
    for (const raw of ['', '   ', '-1', 'abc', '1e3', '1.234', '1.', '.5', '3팩']) {
      expect(parseQuantity(raw, { allowZero: true }).ok).toBe(false)
    }
  })
  it('입고·사용에서는 0을 거부하고 실사에서는 0을 허용', () => {
    expect(parseQuantity('0', { allowZero: false }).ok).toBe(false)
    expect(parseQuantity('0', { allowZero: true })).toEqual({ ok: true, value: 0 })
  })
  it('최대 수량을 넘으면 거부', () => {
    expect(parseQuantity('10000', { allowZero: false }).ok).toBe(false)
  })
})

describe('재고 처리 계산', () => {
  it('입고는 기존 수량에 더함', () => {
    expect(calculateAdjustment(6, 'inbound', 10)).toEqual({ ok: true, changed: true, before: 6, change: 10, after: 16 })
  })
  it('사용·폐기는 기존 수량에서 뺌', () => {
    expect(calculateAdjustment(6, 'usage', 2)).toMatchObject({ ok: true, change: -2, after: 4 })
    expect(calculateAdjustment(3, 'disposal', 0.5)).toMatchObject({ ok: true, change: -0.5, after: 2.5 })
  })
  it('현재 재고보다 많이 차감할 수 없음', () => {
    expect(calculateAdjustment(2, 'usage', 3).ok).toBe(false)
    expect(calculateAdjustment(2, 'disposal', 2.01).ok).toBe(false)
    expect(calculateAdjustment(2, 'usage', 2)).toMatchObject({ ok: true, after: 0 })
  })
  it('실사 보정: 시스템 5봉, 실사 3.5봉이면 변경량 -1.5봉', () => {
    expect(calculateAdjustment(5, 'count', 3.5)).toEqual({ ok: true, changed: true, before: 5, change: -1.5, after: 3.5 })
  })
  it('실사 수량이 같으면 변경 없음으로 처리', () => {
    expect(calculateAdjustment(4, 'count', 4)).toEqual({ ok: true, changed: false, before: 4 })
  })
  it('소수 계산 오차가 생기지 않음', () => {
    expect(addQuantity(0.1, 0.2)).toBe(0.3)
    expect(calculateAdjustment(0.3, 'usage', 0.1)).toMatchObject({ after: 0.2, change: -0.1 })
    expect(calculateAdjustment(1.1, 'inbound', 2.2)).toMatchObject({ after: 3.3 })
  })
})

describe('상태 갱신', () => {
  it('재고 수량과 변경 기록을 함께 바꿈', () => {
    const data: InventoryData = { items: [makeItem({ quantity: 5 })], history: [] }
    const entry: HistoryEntry = {
      id: 'hist-1',
      itemId: 'item-1',
      itemName: '서울우유 1L',
      unit: '팩',
      type: 'count',
      before: 5,
      change: -1.5,
      after: 3.5,
      reason: '마감 실사',
      createdAt: '2026-12-20T12:00:00.000Z',
    }
    const next = applyHistoryEntry(data, entry)
    expect(next.items[0].quantity).toBe(3.5)
    expect(next.history[0]).toBe(entry)
    expect(data.items[0].quantity).toBe(5) // 원본은 바뀌지 않음(불변성)
  })
})

describe('요약과 필터', () => {
  const items = [
    makeItem({ id: 'a', name: '서울우유 1L', quantity: 0, minQuantity: 2 }),
    makeItem({ id: 'b', name: '바닐라 시럽', category: 'syrup', quantity: 1, minQuantity: 2, unit: '병' }),
    makeItem({ id: 'c', name: '초코 파우더', category: 'powder', quantity: 3.5, minQuantity: 2, unit: '봉' }),
  ]

  it('요약 수치를 원본 목록에서 계산', () => {
    expect(summarize(items)).toEqual({ total: 3, normal: 1, low: 1, out: 1 })
    expect(summarize([])).toEqual({ total: 0, normal: 0, low: 0, out: 0 })
  })
  it('부족·품절 목록은 품절이 먼저', () => {
    expect(getAttentionItems(items).map((item) => item.id)).toEqual(['a', 'b'])
  })
  it('검색어는 공백·대소문자를 무시하고 카테고리·상태와 함께 적용', () => {
    expect(filterItems(items, { keyword: '우유1l', category: 'all', status: 'all' }).map((i) => i.id)).toEqual(['a'])
    expect(filterItems(items, { keyword: '', category: 'syrup', status: 'low' }).map((i) => i.id)).toEqual(['b'])
    expect(filterItems(items, { keyword: '없는품목', category: 'all', status: 'all' })).toEqual([])
  })
})

describe('표시 형식', () => {
  it('불필요한 소수점 없이 단위와 함께 표시', () => {
    expect(formatQuantity(3, '팩')).toBe('3팩')
    expect(formatQuantity(3.5, '봉')).toBe('3.5봉')
    expect(formatChange(-1.5, '봉')).toBe('−1.5봉')
    expect(formatChange(10, '팩')).toBe('+10팩')
  })
})

describe('저장 데이터 검사', () => {
  it('형식이 맞지 않는 데이터는 거부', () => {
    expect(isInventoryData({ items: [], history: [] })).toBe(true)
    expect(isInventoryData({ items: [makeItem({})], history: [] })).toBe(true)
    expect(isInventoryData(null)).toBe(false)
    expect(isInventoryData({ items: 'x', history: [] })).toBe(false)
    expect(isInventoryData({ items: [{ ...makeItem({}), quantity: '3' }], history: [] })).toBe(false)
  })
})
