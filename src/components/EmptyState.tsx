import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-cream-300 bg-white/50 px-6 py-12 text-center">
      <div className="mb-3 rounded-full bg-cream-100 p-3 text-espresso-600">
        <Icon className="size-6" aria-hidden />
      </div>
      <p className="font-semibold text-espresso-900">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-espresso-600">{description}</p>
      {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  )
}
