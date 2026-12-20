import { useRef } from 'react'
import { Modal } from './Modal'
import { buttonDanger, buttonSecondary } from './styles'

interface ConfirmDialogProps {
  title: string
  description: string
  confirmLabel: string
  onConfirm: () => void
  onClose: () => void
}

/** 되돌릴 수 없는 작업(데이터 초기화 등) 전에 한 번 더 확인합니다. */
export function ConfirmDialog({ title, description, confirmLabel, onConfirm, onClose }: ConfirmDialogProps) {
  // 실수로 Enter를 눌러도 위험한 작업이 실행되지 않도록 '취소'에 먼저 포커스
  const cancelRef = useRef<HTMLButtonElement>(null)
  return (
    <Modal title={title} description={description} onClose={onClose} initialFocusRef={cancelRef}>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button ref={cancelRef} type="button" onClick={onClose} className={buttonSecondary}>
          취소
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm()
            onClose()
          }}
          className={buttonDanger}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
