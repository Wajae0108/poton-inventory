/** 데이터를 불러오는 동안 보여 주는 뼈대(스켈레톤) 화면 */
export function LoadingState() {
  return (
    <div role="status" aria-live="polite" className="animate-pulse space-y-6">
      <span className="sr-only">재고 데이터를 불러오는 중입니다…</span>
      <p className="text-sm text-espresso-600" aria-hidden>
        재고 데이터를 불러오는 중입니다…
      </p>
      <div className="h-8 w-48 rounded-lg bg-cream-200" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {['a', 'b', 'c', 'd'].map((key) => (
          <div key={key} className="h-28 rounded-2xl bg-cream-200/70" />
        ))}
      </div>
      <div className="space-y-2">
        {['a', 'b', 'c', 'd', 'e'].map((key) => (
          <div key={key} className="h-12 rounded-xl bg-cream-200/60" />
        ))}
      </div>
    </div>
  )
}
