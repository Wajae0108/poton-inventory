import { ArrowRight } from 'lucide-react'
import { useId, useRef, useState, type FormEvent } from 'react'
import type { AdjustmentType, InventoryItem } from '../types'
import { useInventory } from '../context/InventoryContext'
import { useToast } from '../context/ToastContext'
import {
  HISTORY_TYPE_LABELS,
  calculateAdjustment,
  formatChange,
  formatQuantity,
  getStockStatus,
  isReasonRequired,
  parseQuantity,
} from '../lib/inventory'
import { Modal } from './Modal'
import { StatusBadge } from './StatusBadge'
import { buttonPrimary, buttonSecondary, errorTextClass, inputClass, labelClass } from './styles'

const TYPES: AdjustmentType[] = ['inbound', 'usage', 'disposal', 'count']

/** 처리 유형별 화면 문구. 실제 매장에서 자주 쓰던 사유를 빠른 선택으로 넣어 두었습니다. */
const COPY: Record<AdjustmentType, { amountLabel: string; hint: string; reasons: string[] }> = {
  inbound: {
    amountLabel: '입고 수량',
    hint: '받은 수량만큼 현재 재고에 더합니다.',
    reasons: ['정기 납품', '긴급 발주 입고', '다른 매장에서 이동'],
  },
  usage: {
    amountLabel: '사용 수량',
    hint: '영업에 쓴 수량만큼 현재 재고에서 뺍니다.',
    reasons: ['영업 사용', '신메뉴 테스트', '직원 음료'],
  },
  disposal: {
    amountLabel: '폐기 수량',
    hint: '버린 수량만큼 현재 재고에서 뺍니다. 폐기 사유는 꼭 남겨 주세요.',
    reasons: ['유통기한 경과', '개봉 후 변질', '파손·누수'],
  },
  count: {
    amountLabel: '실제 남은 수량',
    hint: '시스템 수량이 아니라 지금 직접 센 수량을 입력하세요. 개봉한 봉·병은 0.5처럼 입력할 수 있습니다.',
    reasons: ['마감 실사', '오픈 실사', '개봉 제품 잔량 반영'],
  },
}

interface StockAdjustmentDialogProps {
  item: InventoryItem
  initialType: AdjustmentType
  onClose: () => void
}

export function StockAdjustmentDialog({ item, initialType, onClose }: StockAdjustmentDialogProps) {
  const { adjustStock } = useInventory()
  const showToast = useToast()
  const [type, setType] = useState<AdjustmentType>(initialType)
  const [amountText, setAmountText] = useState('')
  const [reason, setReason] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  // 저장 버튼을 빠르게 두 번 눌러도 한 번만 처리되도록 막는 표시
  const savingRef = useRef(false)
  const [saving, setSaving] = useState(false)
  const amountRef = useRef<HTMLInputElement>(null)
  const ids = { amount: useId(), amountError: useId(), reason: useId(), reasonError: useId(), hint: useId() }

  const copy = COPY[type]
  const reasonRequired = isReasonRequired(type)

  // 입력값이 바뀔 때마다 미리보기(변경 후 예상 수량)를 다시 계산합니다.
  const parsed = parseQuantity(amountText, { allowZero: type === 'count' })
  const preview = parsed.ok ? calculateAdjustment(item.quantity, type, parsed.value, item.unit) : null
  const showAmountError = submitted || amountText.trim() !== ''
  const amountError = !parsed.ok ? parsed.error : preview && !preview.ok ? preview.error : null
  const isNoChange = preview?.ok === true && !preview.changed
  const reasonError = reasonRequired && !isNoChange && reason.trim() === '' ? '폐기와 실사 보정은 사유를 입력해야 합니다.' : null

  function handleTypeChange(next: AdjustmentType) {
    setType(next)
    setSubmitError(null)
    amountRef.current?.focus()
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (savingRef.current) return
    setSubmitted(true)
    setSubmitError(null)
    if (!parsed.ok || amountError || reasonError || !preview?.ok) return

    savingRef.current = true
    setSaving(true)
    const result = adjustStock(item.id, type, parsed.value, reason)
    if (!result.ok) {
      savingRef.current = false
      setSaving(false)
      setSubmitError(result.error)
      return
    }
    if (preview.changed) {
      showToast(
        `${item.name} ${HISTORY_TYPE_LABELS[type]} ${formatChange(preview.change, item.unit)} 저장 완료 (${formatQuantity(preview.before, item.unit)} → ${formatQuantity(preview.after, item.unit)})`,
      )
    } else {
      showToast(result.message, 'info')
    }
    onClose()
  }

  return (
    <Modal
      title="재고 처리"
      description={`${item.name} · ${item.location}`}
      onClose={onClose}
      initialFocusRef={amountRef}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <fieldset>
          <legend className={labelClass}>처리 유형</legend>
          <div className="grid grid-cols-4 gap-1 rounded-xl bg-cream-100 p-1">
            {TYPES.map((option) => (
              <label
                key={option}
                className="cursor-pointer rounded-lg py-2 text-center text-sm font-medium text-espresso-700 has-checked:bg-white has-checked:font-semibold has-checked:text-espresso-900 has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-sage-600"
              >
                <input
                  type="radio"
                  name="adjust-type"
                  value={option}
                  checked={type === option}
                  onChange={() => handleTypeChange(option)}
                  className="sr-only"
                />
                {HISTORY_TYPE_LABELS[option]}
              </label>
            ))}
          </div>
          <p id={ids.hint} className="mt-2 text-sm text-espresso-600">
            {copy.hint}
          </p>
        </fieldset>

        <div>
          <label htmlFor={ids.amount} className={labelClass}>
            {copy.amountLabel} <span className="font-normal text-espresso-500">({item.unit})</span>
          </label>
          <div className="relative">
            <input
              ref={amountRef}
              id={ids.amount}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={amountText}
              onChange={(event) => setAmountText(event.target.value)}
              placeholder={type === 'count' ? `예: ${formatQuantity(item.quantity)}` : '예: 1, 0.5'}
              aria-invalid={showAmountError && amountError !== null}
              aria-describedby={`${ids.hint} ${showAmountError && amountError ? ids.amountError : ''}`}
              className={`${inputClass} pr-12 text-lg font-semibold tabular-nums`}
            />
            <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-sm text-espresso-500">
              {item.unit}
            </span>
          </div>
          {showAmountError && amountError && (
            <p id={ids.amountError} className={errorTextClass}>
              {amountError}
            </p>
          )}
        </div>

        {/* 기존 수량과 변경 후 예상 수량 */}
        <div className="rounded-xl border border-cream-200 bg-white p-4" aria-live="polite">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs text-espresso-600">현재 수량</p>
              <p className="text-xl font-bold tabular-nums">{formatQuantity(item.quantity, item.unit)}</p>
            </div>
            <ArrowRight className="size-5 text-espresso-500" aria-label="변경 후" />
            <div className="text-right">
              <p className="text-xs text-espresso-600">변경 후 예상</p>
              <p className="text-xl font-bold tabular-nums">
                {preview?.ok ? formatQuantity(preview.changed ? preview.after : preview.before, item.unit) : '—'}
              </p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-cream-100 pt-3 text-sm">
            <span className="text-espresso-600">
              변경량{' '}
              <strong className="tabular-nums text-espresso-900">
                {preview?.ok ? (preview.changed ? formatChange(preview.change, item.unit) : '변경 없음') : '—'}
              </strong>
            </span>
            {preview?.ok && (
              <StatusBadge
                status={getStockStatus({
                  quantity: preview.changed ? preview.after : preview.before,
                  minQuantity: item.minQuantity,
                })}
              />
            )}
          </div>
          <p className="mt-2 text-xs text-espresso-500">
            최소 보유 기준 {formatQuantity(item.minQuantity, item.unit)}
          </p>
        </div>

        <div>
          <label htmlFor={ids.reason} className={labelClass}>
            사유{' '}
            <span className={reasonRequired && !isNoChange ? 'text-rose-ink' : 'font-normal text-espresso-500'}>
              ({reasonRequired && !isNoChange ? '필수' : '선택'})
            </span>
          </label>
          <input
            id={ids.reason}
            type="text"
            value={reason}
            maxLength={60}
            onChange={(event) => setReason(event.target.value)}
            placeholder="예: 마감 실사"
            aria-invalid={submitted && reasonError !== null}
            aria-describedby={submitted && reasonError ? ids.reasonError : undefined}
            className={inputClass}
          />
          <div className="mt-2 flex flex-wrap gap-1.5" aria-label="자주 쓰는 사유">
            {copy.reasons.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setReason(preset)}
                className="rounded-full border border-cream-300 bg-white px-2.5 py-1 text-xs text-espresso-700 hover:border-espresso-500"
              >
                {preset}
              </button>
            ))}
          </div>
          {submitted && reasonError && (
            <p id={ids.reasonError} className={errorTextClass}>
              {reasonError}
            </p>
          )}
        </div>

        {submitError && (
          <p role="alert" className={errorTextClass}>
            {submitError}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={buttonSecondary}>
            취소
          </button>
          <button type="submit" disabled={saving} className={buttonPrimary}>
            {saving ? '저장 중…' : isNoChange ? '수량 일치 확인' : `${HISTORY_TYPE_LABELS[type]} 저장`}
          </button>
        </div>
      </form>
    </Modal>
  )
}
