// 데이터 조회(fetch)와 브라우저 저장(localStorage)을 담당합니다.
import type { HistoryEntry, InventoryData, InventoryItem } from '../types'
import { CATEGORIES, HISTORY_TYPES } from './inventory'

export const STORAGE_KEY = 'poton-inventory:v1'

interface SavedData extends InventoryData {
  version: 1
  savedAt: string
}

export type LoadSavedResult =
  | { kind: 'empty' } // 저장된 데이터 없음 → 초기 JSON을 불러옴
  | { kind: 'ok'; data: InventoryData }
  | { kind: 'broken' } // 저장은 되어 있지만 읽을 수 없음

function isItem(value: unknown): value is InventoryItem {
  const v = value as InventoryItem
  return (
    typeof v === 'object' &&
    v !== null &&
    typeof v.id === 'string' &&
    typeof v.name === 'string' &&
    CATEGORIES.includes(v.category) &&
    typeof v.quantity === 'number' &&
    v.quantity >= 0 &&
    typeof v.unit === 'string' &&
    typeof v.minQuantity === 'number' &&
    typeof v.location === 'string' &&
    typeof v.updatedAt === 'string'
  )
}

function isHistoryEntry(value: unknown): value is HistoryEntry {
  const v = value as HistoryEntry
  return (
    typeof v === 'object' &&
    v !== null &&
    typeof v.id === 'string' &&
    typeof v.itemId === 'string' &&
    typeof v.itemName === 'string' &&
    HISTORY_TYPES.includes(v.type) &&
    typeof v.before === 'number' &&
    typeof v.change === 'number' &&
    typeof v.after === 'number' &&
    typeof v.reason === 'string' &&
    typeof v.createdAt === 'string'
  )
}

export function isInventoryData(value: unknown): value is InventoryData {
  const v = value as InventoryData
  return (
    typeof v === 'object' &&
    v !== null &&
    Array.isArray(v.items) &&
    Array.isArray(v.history) &&
    v.items.every(isItem) &&
    v.history.every(isHistoryEntry)
  )
}

export function loadSavedData(): LoadSavedResult {
  let raw: string | null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
  } catch {
    return { kind: 'broken' } // 브라우저 설정으로 저장소 접근이 막힌 경우
  }
  if (raw === null) return { kind: 'empty' }

  try {
    const parsed: unknown = JSON.parse(raw)
    if (!isInventoryData(parsed)) return { kind: 'broken' }
    return { kind: 'ok', data: { items: parsed.items, history: parsed.history } }
  } catch {
    return { kind: 'broken' } // JSON 형식이 깨진 경우
  }
}

/** 저장 성공 여부를 돌려줍니다. 용량 초과·사생활 보호 모드 등으로 실패할 수 있습니다. */
export function saveData(data: InventoryData): boolean {
  const saved: SavedData = { version: 1, savedAt: new Date().toISOString(), ...data }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
    return true
  } catch {
    return false
  }
}

export function clearSavedData(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // 지울 수 없어도 이후 저장 시 덮어쓰므로 무시합니다.
  }
}

/** public/data 아래의 초기(시연용) JSON을 비동기로 불러옵니다. */
export async function fetchSeedData(signal?: AbortSignal): Promise<InventoryData> {
  const [itemsRes, historyRes] = await Promise.all([
    fetch('/data/items.json', { signal }),
    fetch('/data/history.json', { signal }),
  ])
  if (!itemsRes.ok || !historyRes.ok) {
    throw new Error(`초기 데이터를 불러오지 못했습니다. (HTTP ${itemsRes.ok ? historyRes.status : itemsRes.status})`)
  }
  let data: unknown
  try {
    data = { items: await itemsRes.json(), history: await historyRes.json() }
  } catch {
    // 파일이 없으면 SPA 설정 때문에 JSON 대신 index.html이 올 수 있습니다.
    throw new Error('초기 데이터 파일을 읽을 수 없습니다. (/data/items.json, /data/history.json)')
  }
  if (!isInventoryData(data)) throw new Error('초기 데이터 형식이 올바르지 않습니다.')
  return data
}

/** 배열 인덱스 대신 쓰는 고유 ID */
export function createId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  return `${prefix}-${random}`
}
