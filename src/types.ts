// 앱 전체에서 쓰는 데이터 모양(타입)을 한곳에 모아 둡니다.

export type Category = 'dairy' | 'syrup' | 'powder' | 'bakery' | 'etc'

export type StockStatus = 'normal' | 'low' | 'out'

export interface InventoryItem {
  id: string
  name: string
  category: Category
  quantity: number
  unit: string
  minQuantity: number
  location: string
  updatedAt: string
}

/** 변경 기록의 처리 유형 */
export type HistoryType = 'register' | 'inbound' | 'usage' | 'disposal' | 'count'

/** 재고 처리 대화상자에서 고를 수 있는 처리(신규 등록 제외) */
export type AdjustmentType = Exclude<HistoryType, 'register'>

export interface HistoryEntry {
  id: string
  itemId: string
  /** 품목 이름이 나중에 바뀌어도 당시 이름을 남기기 위해 함께 저장 */
  itemName: string
  unit: string
  type: HistoryType
  before: number
  change: number
  after: number
  reason: string
  createdAt: string
}

/** 재고와 변경 이력은 항상 하나의 객체로 함께 갱신·저장합니다. */
export interface InventoryData {
  items: InventoryItem[]
  history: HistoryEntry[]
}

/** 품목 등록·수정 폼에서 입력받는 값 */
export interface ItemInput {
  name: string
  category: Category
  unit: string
  minQuantity: number
  location: string
}
