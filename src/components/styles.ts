// 여러 화면에서 반복되는 버튼·입력창 스타일을 한곳에서 관리합니다.
const buttonBase =
  'inline-flex h-10 items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50'

export const buttonPrimary = `${buttonBase} bg-espresso-800 text-cream-50 hover:bg-espresso-900`
export const buttonSecondary = `${buttonBase} border border-cream-300 bg-white text-espresso-800 hover:border-espresso-500`
export const buttonDanger = `${buttonBase} bg-rose-ink text-white hover:bg-rose-ink/90`

export const inputBase =
  'h-11 w-full rounded-xl border bg-white px-3 text-base focus:outline-none aria-[invalid=true]:border-rose-ink'
export const inputClass = `${inputBase} border-cream-300 focus:border-sage-600`
export const labelClass = 'mb-1.5 block text-sm font-semibold text-espresso-800'
export const errorTextClass = 'mt-1.5 text-sm text-rose-ink'
