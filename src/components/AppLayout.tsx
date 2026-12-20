import { AlertTriangle, Info, X } from 'lucide-react'
import { Outlet } from 'react-router'
import { useInventory } from '../context/InventoryContext'
import { ErrorState } from './ErrorState'
import { LoadingState } from './LoadingState'
import { Navigation } from './Navigation'

function Logo() {
  // 공식 로고가 없어 텍스트로만 표시합니다.
  return (
    <div>
      <p className="text-lg font-black tracking-[0.12em] text-espresso-900">POTON</p>
      <p className="-mt-0.5 text-[11px] font-semibold tracking-[0.3em] text-espresso-500">INVENTORY</p>
    </div>
  )
}

/** 모든 페이지의 공통 틀: 사이드바(데스크톱) / 상단바+하단 탭(모바일) + 로딩·오류 처리 */
export function AppLayout() {
  const { load, retry, notice, dismissNotice, saveFailed } = useInventory()

  return (
    <div className="min-h-dvh md:flex">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-white px-3 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        본문으로 바로가기
      </a>

      {/* 데스크톱 사이드바 */}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-cream-200 bg-cream-100/50 px-4 py-6 md:flex">
        <div className="mb-8 px-2">
          <Logo />
          <p className="mt-2 text-xs text-espresso-600">카페 재고 관리</p>
        </div>
        <Navigation variant="sidebar" />
        <p className="mt-auto rounded-xl border border-cream-200 bg-white/60 p-3 text-xs leading-relaxed text-espresso-600">
          <strong className="text-espresso-800">시연용 데이터</strong>로 동작합니다. 실제 매장 POS·재고와 연동되지 않으며, 변경 내용은 이 브라우저에만 저장됩니다.
        </p>
      </aside>

      {/* 모바일 상단바 */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-cream-200 bg-cream-50/95 px-4 py-3 backdrop-blur md:hidden">
        <Logo />
        <span className="rounded-full bg-cream-200 px-2.5 py-1 text-[11px] font-semibold text-espresso-700">시연용 데이터</span>
      </header>

      {/* 하단 탭 높이만큼 여백(pb-24)을 둬서 내용이 가려지지 않게 합니다. */}
      <main id="main" className="mx-auto w-full max-w-6xl min-w-0 flex-1 px-4 pt-5 pb-28 md:px-8 md:py-8">
        {notice && (
          <div role="status" className="mb-4 flex items-start gap-2 rounded-xl border border-amber-ink/20 bg-amber-soft px-4 py-3 text-sm text-amber-ink">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p className="flex-1">{notice}</p>
            <button type="button" onClick={dismissNotice} aria-label="안내 닫기" className="-m-1 rounded p-1">
              <X className="size-4" aria-hidden />
            </button>
          </div>
        )}
        {saveFailed && (
          <div role="alert" className="mb-4 flex items-start gap-2 rounded-xl border border-rose-ink/20 bg-rose-soft px-4 py-3 text-sm text-rose-ink">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p>브라우저 저장에 실패했습니다. 지금 변경한 내용은 새로고침하면 사라질 수 있습니다. (사생활 보호 모드·저장 공간을 확인해 주세요.)</p>
          </div>
        )}

        {load.status === 'loading' && <LoadingState />}
        {load.status === 'error' && <ErrorState message={load.message} onRetry={retry} />}
        {load.status === 'ready' && <Outlet />}
      </main>

      {/* 모바일 하단 탭 */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-cream-200 bg-cream-50/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <Navigation variant="bottom" />
      </div>
    </div>
  )
}
