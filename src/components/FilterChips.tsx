interface FilterOption<T extends string> {
  value: T
  label: string
  count?: number
}

interface FilterChipsProps<T extends string> {
  label: string
  options: FilterOption<T>[]
  value: T
  onChange: (value: T) => void
}

/** 카테고리·상태·처리 유형 필터에 공통으로 쓰는 선택 버튼 묶음 */
export function FilterChips<T extends string>({ label, options, value, onChange }: FilterChipsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 text-xs font-semibold text-espresso-600">{label}</span>
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={`h-8 rounded-full border px-3 text-sm transition ${
              selected
                ? 'border-espresso-800 bg-espresso-800 text-cream-50'
                : 'border-cream-300 bg-white text-espresso-700 hover:border-espresso-500'
            }`}
          >
            {option.label}
            {option.count !== undefined && (
              <span className={`ml-1 tabular-nums ${selected ? 'text-cream-200' : 'text-espresso-500'}`}>
                {option.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
