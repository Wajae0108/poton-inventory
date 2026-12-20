const dateTimeFormat = new Intl.DateTimeFormat('ko-KR', {
  month: 'numeric',
  day: 'numeric',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

/** 예: 12. 19. (금) 21:50 */
export function formatDateTime(iso: string): string {
  return dateTimeFormat.format(new Date(iso))
}

export function formatToday(date = new Date()): string {
  return new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }).format(date)
}

/** 같은 날(사용자 기기 시간 기준)인지 확인 */
export function isSameDay(iso: string, date = new Date()): boolean {
  const target = new Date(iso)
  return (
    target.getFullYear() === date.getFullYear() &&
    target.getMonth() === date.getMonth() &&
    target.getDate() === date.getDate()
  )
}
