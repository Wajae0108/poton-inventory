import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react'

interface ModalProps {
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
  /** 열릴 때 먼저 포커스할 요소 (예: 수량 입력칸) */
  initialFocusRef?: RefObject<HTMLElement | null>
}

/**
 * 브라우저 기본 <dialog>를 사용한 모달입니다.
 * showModal()을 쓰면 뒤쪽 화면을 누를 수 없고 Tab 포커스가 모달 안에 머물며, Esc로 닫을 수 있습니다.
 * 모바일에서는 화면 아래에서 올라오는 시트 형태로 보입니다.
 */
export function Modal({ title, description, onClose, children, initialFocusRef }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    // 모달을 연 버튼을 기억했다가, 닫힐 때 그 버튼으로 포커스를 돌려줍니다. (키보드 사용자 배려)
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (!dialog.open) dialog.showModal()
    initialFocusRef?.current?.focus()
    return () => {
      dialog.close()
      if (opener?.isConnected) opener.focus()
    }
  }, [initialFocusRef])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault() // Esc: 브라우저가 직접 닫지 않고 React 상태로 닫기
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose() // 바깥(배경) 클릭 시 닫기
      }}
      className="mx-0 mt-auto mb-0 max-h-[92dvh] w-full max-w-full overflow-y-auto rounded-t-2xl bg-cream-50 text-espresso-900 shadow-xl md:m-auto md:max-w-lg md:rounded-2xl"
    >
      <div className="p-5 md:p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-lg font-bold">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-0.5 text-sm text-espresso-600">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="-m-1 rounded-lg p-1.5 text-espresso-600 hover:bg-cream-100 hover:text-espresso-900"
            aria-label="닫기"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
