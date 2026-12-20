import { useId, useRef, useState, type FormEvent } from 'react'
import type { Category, InventoryItem, ItemInput } from '../types'
import { useInventory } from '../context/InventoryContext'
import { useToast } from '../context/ToastContext'
import { CATEGORIES, CATEGORY_LABELS, formatQuantity, parseQuantity } from '../lib/inventory'
import { Modal } from './Modal'
import { buttonPrimary, buttonSecondary, errorTextClass, inputClass, labelClass } from './styles'

const UNIT_SUGGESTIONS = ['팩', '병', '봉', '개', '통', '줄', '박스', 'kg']

interface ItemFormDialogProps {
  /** 값이 있으면 수정, 없으면 신규 등록 */
  item?: InventoryItem
  onClose: () => void
}

type FieldErrors = Partial<Record<'name' | 'unit' | 'minQuantity' | 'location' | 'quantity', string>>

export function ItemFormDialog({ item, onClose }: ItemFormDialogProps) {
  const { items, registerItem, updateItem } = useInventory()
  const showToast = useToast()
  const isEdit = item !== undefined

  const [name, setName] = useState(item?.name ?? '')
  const [category, setCategory] = useState<Category>(item?.category ?? 'dairy')
  const [unit, setUnit] = useState(item?.unit ?? '')
  const [minText, setMinText] = useState(item ? String(item.minQuantity) : '')
  const [location, setLocation] = useState(item?.location ?? '')
  const [quantityText, setQuantityText] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const savingRef = useRef(false)
  const nameRef = useRef<HTMLInputElement>(null)
  const id = useId()

  // 기존 품목에서 쓰는 보관 위치를 자동완성 후보로 제공
  const locationSuggestions = [...new Set(items.map((candidate) => candidate.location))].sort()

  function validate(): { input: ItemInput; quantity: number } | null {
    const next: FieldErrors = {}
    if (name.trim() === '') next.name = '품목명을 입력해 주세요.'
    if (unit.trim() === '') next.unit = '단위를 입력해 주세요. (예: 팩, 병, 봉)'
    if (location.trim() === '') next.location = '보관 위치를 입력해 주세요.'
    const min = parseQuantity(minText, { allowZero: true })
    if (!min.ok) next.minQuantity = min.error
    const quantity = isEdit ? null : parseQuantity(quantityText, { allowZero: true })
    if (quantity && !quantity.ok) next.quantity = quantity.error

    setErrors(next)
    if (Object.keys(next).length > 0 || !min.ok || (quantity && !quantity.ok)) return null
    return {
      input: { name: name.trim(), category, unit: unit.trim(), minQuantity: min.value, location: location.trim() },
      quantity: quantity?.ok ? quantity.value : 0,
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (savingRef.current) return
    setSubmitError(null)
    const valid = validate()
    if (!valid) return

    savingRef.current = true
    setSaving(true)
    const result = isEdit ? updateItem(item.id, valid.input) : registerItem(valid.input, valid.quantity)
    if (!result.ok) {
      savingRef.current = false
      setSaving(false)
      setSubmitError(result.error)
      if (result.error.includes('이름')) nameRef.current?.focus()
      return
    }
    showToast(result.message)
    onClose()
  }

  const fieldProps = (field: keyof FieldErrors) => ({
    'aria-invalid': errors[field] !== undefined,
    'aria-describedby': errors[field] ? `${id}-${field}-error` : undefined,
  })
  const fieldError = (field: keyof FieldErrors) =>
    errors[field] && (
      <p id={`${id}-${field}-error`} className={errorTextClass}>
        {errors[field]}
      </p>
    )

  return (
    <Modal
      title={isEdit ? '품목 정보 수정' : '새 품목 등록'}
      description={isEdit ? `현재 수량 ${formatQuantity(item.quantity, item.unit)}` : '매장에서 실제로 세는 단위로 등록해 주세요.'}
      onClose={onClose}
      initialFocusRef={nameRef}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor={`${id}-name`} className={labelClass}>
            품목명
          </label>
          <input
            ref={nameRef}
            id={`${id}-name`}
            value={name}
            maxLength={30}
            onChange={(event) => setName(event.target.value)}
            placeholder="예: 서울우유 1L"
            className={inputClass}
            {...fieldProps('name')}
          />
          {fieldError('name')}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${id}-category`} className={labelClass}>
              카테고리
            </label>
            <select
              id={`${id}-category`}
              value={category}
              onChange={(event) => setCategory(event.target.value as Category)}
              className={inputClass}
            >
              {CATEGORIES.map((option) => (
                <option key={option} value={option}>
                  {CATEGORY_LABELS[option]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-unit`} className={labelClass}>
              단위
            </label>
            <input
              id={`${id}-unit`}
              value={unit}
              maxLength={5}
              list={`${id}-units`}
              onChange={(event) => setUnit(event.target.value)}
              placeholder="팩, 병, 봉"
              className={inputClass}
              {...fieldProps('unit')}
            />
            <datalist id={`${id}-units`}>
              {UNIT_SUGGESTIONS.map((option) => (
                <option key={option} value={option} />
              ))}
            </datalist>
            {fieldError('unit')}
          </div>
        </div>

        <div className={`grid gap-3 ${isEdit ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {!isEdit && (
            <div>
              <label htmlFor={`${id}-quantity`} className={labelClass}>
                현재 수량
              </label>
              <input
                id={`${id}-quantity`}
                inputMode="decimal"
                value={quantityText}
                onChange={(event) => setQuantityText(event.target.value)}
                placeholder="예: 3.5"
                className={`${inputClass} tabular-nums`}
                {...fieldProps('quantity')}
              />
              {fieldError('quantity')}
            </div>
          )}
          <div>
            <label htmlFor={`${id}-min`} className={labelClass}>
              최소 보유 기준
            </label>
            <input
              id={`${id}-min`}
              inputMode="decimal"
              value={minText}
              onChange={(event) => setMinText(event.target.value)}
              placeholder="이 수량 미만이면 '부족'"
              className={`${inputClass} tabular-nums`}
              {...fieldProps('minQuantity')}
            />
            {fieldError('minQuantity')}
          </div>
        </div>

        <div>
          <label htmlFor={`${id}-location`} className={labelClass}>
            보관 위치
          </label>
          <input
            id={`${id}-location`}
            value={location}
            maxLength={20}
            list={`${id}-locations`}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="예: 바 냉장고 하단"
            className={inputClass}
            {...fieldProps('location')}
          />
          <datalist id={`${id}-locations`}>
            {locationSuggestions.map((option) => (
              <option key={option} value={option} />
            ))}
          </datalist>
          {fieldError('location')}
        </div>

        {isEdit && (
          <p className="rounded-xl bg-cream-100 px-3 py-2 text-sm text-espresso-700">
            수량은 입고·사용·폐기·실사 보정으로만 바꿀 수 있습니다. 그래야 변경 기록이 남습니다.
          </p>
        )}

        {submitError && (
          <p role="alert" className={errorTextClass}>
            {submitError}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={buttonSecondary}>
            취소
          </button>
          <button type="submit" disabled={saving} className={buttonPrimary}>
            {saving ? '저장 중…' : isEdit ? '수정 저장' : '품목 등록'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
