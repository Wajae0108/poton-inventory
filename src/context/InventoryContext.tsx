// 재고·이력 상태를 앱 최상단에서 한 번만 관리하고, 필요한 페이지에 Context로 나눠 줍니다.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AdjustmentType, HistoryEntry, InventoryData, InventoryItem, ItemInput } from '../types'
import {
  addNewItem,
  applyHistoryEntry,
  calculateAdjustment,
  isReasonRequired,
  normalizeKeyword,
  updateItemInfo,
} from '../lib/inventory'
import { clearSavedData, createId, fetchSeedData, loadSavedData, saveData } from '../lib/storage'

type LoadState = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready' }

export type ActionResult = { ok: true; message: string } | { ok: false; error: string }

interface InventoryContextValue {
  load: LoadState
  items: InventoryItem[]
  history: HistoryEntry[]
  /** 저장된 데이터를 읽지 못했을 때 등 사용자에게 알릴 안내 */
  notice: string | null
  dismissNotice: () => void
  /** localStorage 저장 실패 여부 */
  saveFailed: boolean
  retry: () => void
  adjustStock: (itemId: string, type: AdjustmentType, amount: number, reason: string) => ActionResult
  registerItem: (input: ItemInput, quantity: number) => ActionResult
  updateItem: (itemId: string, input: ItemInput) => ActionResult
  resetToDemo: () => void
  clearAll: () => void
}

const InventoryContext = createContext<InventoryContextValue | null>(null)

const EMPTY_DATA: InventoryData = { items: [], history: [] }

export function InventoryProvider({ children }: { children: ReactNode }) {
  // 앱을 처음 열 때 한 번만 저장된 데이터를 확인합니다.
  const [initial] = useState(loadSavedData)
  const [data, setData] = useState<InventoryData>(initial.kind === 'ok' ? initial.data : EMPTY_DATA)
  // 저장된 데이터가 있으면 바로 'ready', 없거나 깨졌으면 'loading' 상태에서 초기 JSON을 불러옵니다.
  const [load, setLoad] = useState<LoadState>(initial.kind === 'ok' ? { status: 'ready' } : { status: 'loading' })
  const [notice, setNotice] = useState<string | null>(
    initial.kind === 'broken' ? '브라우저에 저장된 데이터를 읽을 수 없어 시연 데이터를 다시 불러왔습니다.' : null,
  )
  const [saveFailed, setSaveFailed] = useState(false)

  // 1) 초기 데이터 조회: 'loading' 상태일 때만 public/data의 JSON을 fetch 합니다.
  //    (처음 접속, 다시 시도, 시연 데이터 초기화 때 'loading'이 됩니다.)
  useEffect(() => {
    if (load.status !== 'loading') return
    const controller = new AbortController()
    fetchSeedData(controller.signal)
      .then((seed) => {
        setData(seed)
        setLoad({ status: 'ready' })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const message = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.'
        setLoad({ status: 'error', message })
      })
    return () => controller.abort()
  }, [load.status])

  // 2) 저장: 불러오기가 끝난 뒤 데이터가 바뀔 때마다 localStorage에 저장합니다.
  //    불러오는 중에는 저장하지 않으므로 초기 데이터가 저장된 수정 내용을 덮어쓰지 않습니다.
  useEffect(() => {
    if (load.status !== 'ready') return
    const saved = saveData(data)
    // 외부 저장소(localStorage)의 저장 결과를 화면 경고에 반영하기 위한 setState입니다.
    // oxlint-disable-next-line react/set-state-in-effect
    setSaveFailed(!saved)
  }, [data, load.status])

  const retry = useCallback(() => setLoad({ status: 'loading' }), [])

  const adjustStock = useCallback(
    (itemId: string, type: AdjustmentType, amount: number, reason: string): ActionResult => {
      const item = data.items.find((candidate) => candidate.id === itemId)
      if (!item) return { ok: false, error: '품목을 찾을 수 없습니다.' }
      const result = calculateAdjustment(item.quantity, type, amount, item.unit)
      if (!result.ok) return result
      // 수량이 그대로면 기록을 만들지 않으므로 사유 확인보다 먼저 처리합니다.
      if (!result.changed) {
        return { ok: true, message: `${item.name} 실사 수량이 시스템과 같습니다. 변경 기록은 남기지 않았습니다.` }
      }
      if (isReasonRequired(type) && reason.trim() === '') {
        return { ok: false, error: '사유를 입력해 주세요.' }
      }

      const entry: HistoryEntry = {
        id: createId('hist'),
        itemId: item.id,
        itemName: item.name,
        unit: item.unit,
        type,
        before: result.before,
        change: result.change,
        after: result.after,
        reason: reason.trim(),
        createdAt: new Date().toISOString(),
      }
      // 재고 수량과 변경 기록을 같은 상태 갱신에서 함께 바꿉니다.
      setData((prev) => applyHistoryEntry(prev, entry))
      return { ok: true, message: `${item.name} 저장 완료` }
    },
    [data.items],
  )

  const hasDuplicateName = useCallback(
    (name: string, exceptId?: string) =>
      data.items.some((item) => item.id !== exceptId && normalizeKeyword(item.name) === normalizeKeyword(name)),
    [data.items],
  )

  const registerItem = useCallback(
    (input: ItemInput, quantity: number): ActionResult => {
      if (hasDuplicateName(input.name)) return { ok: false, error: '같은 이름의 품목이 이미 있습니다.' }
      const now = new Date().toISOString()
      const item: InventoryItem = { id: createId('item'), ...input, quantity, updatedAt: now }
      const entry: HistoryEntry = {
        id: createId('hist'),
        itemId: item.id,
        itemName: item.name,
        unit: item.unit,
        type: 'register',
        before: 0,
        change: quantity,
        after: quantity,
        reason: '신규 품목 등록',
        createdAt: now,
      }
      setData((prev) => addNewItem(prev, item, entry))
      return { ok: true, message: `${item.name} 품목을 등록했습니다.` }
    },
    [hasDuplicateName],
  )

  const updateItem = useCallback(
    (itemId: string, input: ItemInput): ActionResult => {
      if (hasDuplicateName(input.name, itemId)) return { ok: false, error: '같은 이름의 품목이 이미 있습니다.' }
      setData((prev) => updateItemInfo(prev, itemId, input, new Date().toISOString()))
      return { ok: true, message: `${input.name} 정보를 수정했습니다.` }
    },
    [hasDuplicateName],
  )

  const resetToDemo = useCallback(() => {
    clearSavedData()
    setNotice(null)
    setData(EMPTY_DATA)
    setLoad({ status: 'loading' })
  }, [])

  const clearAll = useCallback(() => {
    setNotice(null)
    setData(EMPTY_DATA)
  }, [])

  const value = useMemo<InventoryContextValue>(
    () => ({
      load,
      items: data.items,
      history: data.history,
      notice,
      dismissNotice: () => setNotice(null),
      saveFailed,
      retry,
      adjustStock,
      registerItem,
      updateItem,
      resetToDemo,
      clearAll,
    }),
    [load, data, notice, saveFailed, retry, adjustStock, registerItem, updateItem, resetToDemo, clearAll],
  )

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>
}

/** 어느 컴포넌트에서든 재고 상태와 처리 함수를 꺼내 쓰는 커스텀 훅 */
export function useInventory(): InventoryContextValue {
  const context = useContext(InventoryContext)
  if (!context) throw new Error('useInventory는 InventoryProvider 안에서만 사용할 수 있습니다.')
  return context
}
