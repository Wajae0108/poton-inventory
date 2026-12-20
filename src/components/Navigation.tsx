import { History, LayoutDashboard, Package, Settings, type LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: '대시보드', icon: LayoutDashboard },
  { to: '/inventory', label: '재고 관리', icon: Package },
  { to: '/history', label: '변경 기록', icon: History },
  { to: '/settings', label: '설정', icon: Settings },
]

interface NavigationProps {
  variant: 'sidebar' | 'bottom'
}

/** 같은 메뉴 목록을 데스크톱 사이드바와 모바일 하단 탭에서 함께 사용합니다. */
export function Navigation({ variant }: NavigationProps) {
  if (variant === 'bottom') {
    return (
      <nav aria-label="주 메뉴" className="grid grid-cols-4">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-2 text-xs font-medium ${
                isActive ? 'text-espresso-900' : 'text-espresso-500'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className={`rounded-full px-4 py-1 ${isActive ? 'bg-cream-200' : ''}`}>
                  <Icon className="size-5" aria-hidden />
                </span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    )
  }

  return (
    <nav aria-label="주 메뉴" className="space-y-1">
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              isActive ? 'bg-espresso-800 text-cream-50' : 'text-espresso-700 hover:bg-cream-100'
            }`
          }
        >
          <Icon className="size-4.5" aria-hidden />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
