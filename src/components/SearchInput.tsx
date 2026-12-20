import { Search, X } from 'lucide-react'

interface SearchInputProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function SearchInput({ id, label, value, onChange, placeholder }: SearchInputProps) {
  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-espresso-500" aria-hidden />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-xl border border-cream-300 bg-white pr-10 pl-9 text-sm placeholder:text-espresso-500/70 focus:border-sage-600 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-espresso-500 hover:bg-cream-100 hover:text-espresso-900"
          aria-label="검색어 지우기"
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </div>
  )
}
