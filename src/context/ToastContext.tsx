// 저장 결과를 화면 하단에 잠깐 보여 주는 알림(토스트)
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { CheckCircle2, Info, X } from 'lucide-react'

type ToastTone = 'success' | 'info'

interface Toast {
  id: number
  message: string
  tone: ToastTone
}

const ToastContext = createContext<((message: string, tone?: ToastTone) => void) | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null)
  const nextId = useRef(1)

  const showToast = useCallback((message: string, tone: ToastTone = 'success') => {
    setToast({ id: nextId.current++, message, tone })
  }, [])

  // 4초 뒤 자동으로 닫기
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 4000)
    return () => window.clearTimeout(timer)
  }, [toast])

  const Icon = toast?.tone === 'info' ? Info : CheckCircle2

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {/* aria-live: 화면 낭독기에도 저장 결과를 읽어 줌 */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 md:bottom-6"
      >
        {toast && (
          <div
            key={toast.id}
            className="pointer-events-auto flex max-w-md items-start gap-3 rounded-xl bg-espresso-900 px-4 py-3 text-sm text-cream-50 shadow-lg"
          >
            <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p className="flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="-m-1 rounded p-1 text-cream-200 hover:text-white"
              aria-label="알림 닫기"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast는 ToastProvider 안에서만 사용할 수 있습니다.')
  return context
}
