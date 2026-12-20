import { RefreshCw, WifiOff } from 'lucide-react'

interface ErrorStateProps {
  message: string
  onRetry: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-2xl border border-rose-ink/20 bg-rose-soft/50 px-6 py-12 text-center">
      <WifiOff className="mb-3 size-8 text-rose-ink" aria-hidden />
      <p className="font-semibold">재고 데이터를 불러오지 못했습니다</p>
      <p className="mt-1 max-w-md text-sm text-espresso-600">{message}</p>
      <p className="mt-1 text-sm text-espresso-600">네트워크 상태를 확인한 뒤 다시 시도해 주세요.</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-espresso-800 px-4 text-sm font-semibold text-cream-50 hover:bg-espresso-900"
      >
        <RefreshCw className="size-4" aria-hidden />
        다시 시도
      </button>
    </div>
  )
}
