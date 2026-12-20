import { MapPinOff } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '../components/EmptyState'
import { buttonPrimary } from '../components/styles'

export function NotFoundPage() {
  return (
    <EmptyState
      icon={MapPinOff}
      title="페이지를 찾을 수 없습니다"
      description="주소가 바뀌었거나 없는 페이지입니다."
      action={
        <Link to="/" className={buttonPrimary}>
          대시보드로 이동
        </Link>
      }
    />
  )
}
