import { CheckCircle2, CircleDashed, Database, RotateCcw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useInventory } from '../context/InventoryContext'
import { useToast } from '../context/ToastContext'
import { STORAGE_KEY } from '../lib/storage'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { PageHeader } from '../components/PageHeader'
import { buttonSecondary } from '../components/styles'

const DONE = [
  '대시보드 요약(전체·부족·품절·오늘 변경)과 부족 재고·최근 기록',
  '품목 검색, 카테고리·상태 필터, 품목 등록·정보 수정',
  '입고, 사용·폐기, 실사 보정과 변경 기록 자동 저장',
  '브라우저(localStorage) 저장으로 새로고침 후에도 유지',
]

const LATER = [
  '서버 데이터베이스 저장과 여러 기기 간 공유',
  '직원 계정·로그인과 기록 작성자 표시',
  'POS 판매 데이터와 연동한 자동 차감',
  '발주 목록 자동 작성, 유통기한 알림',
]

type ConfirmKind = 'reset' | 'clear' | null

export function SettingsPage() {
  const { items, history, resetToDemo, clearAll } = useInventory()
  const showToast = useToast()
  const [confirm, setConfirm] = useState<ConfirmKind>(null)

  return (
    <>
      <PageHeader title="설정" description="데이터 저장 상태를 확인하고 시연 데이터를 관리합니다." />

      <div className="grid gap-5 xl:grid-cols-2">
        <section aria-labelledby="data-title" className="rounded-2xl border border-cream-200 bg-white p-5">
          <h2 id="data-title" className="flex items-center gap-2 font-bold">
            <Database className="size-4" aria-hidden />
            데이터 저장
          </h2>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-cream-50 p-3">
              <dt className="text-espresso-600">품목</dt>
              <dd className="text-xl font-bold tabular-nums">{items.length}개</dd>
            </div>
            <div className="rounded-xl bg-cream-50 p-3">
              <dt className="text-espresso-600">변경 기록</dt>
              <dd className="text-xl font-bold tabular-nums">{history.length}건</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-espresso-700">
            처음 접속하면 <code className="rounded bg-cream-100 px-1">/data/*.json</code> 시연 데이터를 불러오고, 이후 변경 내용은 이 브라우저의{' '}
            <code className="rounded bg-cream-100 px-1">localStorage</code>(<code className="text-xs">{STORAGE_KEY}</code>)에 저장됩니다. 다른 기기나 브라우저와는 공유되지 않습니다.
          </p>
        </section>

        <section aria-labelledby="reset-title" className="rounded-2xl border border-cream-200 bg-white p-5">
          <h2 id="reset-title" className="flex items-center gap-2 font-bold">
            <RotateCcw className="size-4" aria-hidden />
            시연 데이터 관리
          </h2>
          <p className="mt-2 text-sm text-espresso-700">
            화면에 보이는 품목과 기록은 과제 시연용으로 만든 예시 데이터입니다.
          </p>
          <div className="mt-4 space-y-3">
            <div className="flex flex-col gap-2 rounded-xl border border-cream-200 p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm">
                <p className="font-semibold">시연 데이터 초기화</p>
                <p className="text-espresso-600">저장된 재고와 이력을 지우고 처음 시연 데이터로 되돌립니다.</p>
              </div>
              <button type="button" onClick={() => setConfirm('reset')} className={buttonSecondary}>
                초기화
              </button>
            </div>
            <div className="flex flex-col gap-2 rounded-xl border border-cream-200 p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm">
                <p className="font-semibold">모든 데이터 비우기</p>
                <p className="text-espresso-600">품목과 기록이 하나도 없는 상태에서 새로 시작합니다.</p>
              </div>
              <button type="button" onClick={() => setConfirm('clear')} className={`${buttonSecondary} text-rose-ink`}>
                <Trash2 className="size-4" aria-hidden />
                비우기
              </button>
            </div>
          </div>
        </section>

        <section aria-labelledby="scope-title" className="rounded-2xl border border-cream-200 bg-white p-5 xl:col-span-2">
          <h2 id="scope-title" className="font-bold">구현 범위</h2>
          <div className="mt-3 grid gap-5 md:grid-cols-2">
            <div>
              <h3 className="mb-2 text-sm font-semibold text-sage-700">현재 동작하는 기능</h3>
              <ul className="space-y-1.5 text-sm">
                {DONE.map((text) => (
                  <li key={text} className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-sage-600" aria-hidden />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-2 text-sm font-semibold text-espresso-600">향후 확장 계획 (미구현)</h3>
              <ul className="space-y-1.5 text-sm text-espresso-700">
                {LATER.map((text) => (
                  <li key={text} className="flex gap-2">
                    <CircleDashed className="mt-0.5 size-4 shrink-0 text-espresso-500" aria-hidden />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-4 text-xs text-espresso-500">
            POTON 로고와 공식 색상 자료가 없어 텍스트 로고와 임시 색상을 사용했습니다. 공식 디자인이 아닙니다.
          </p>
        </section>
      </div>

      {confirm === 'reset' && (
        <ConfirmDialog
          title="시연 데이터로 초기화할까요?"
          description={`지금 저장된 품목 ${items.length}개와 변경 기록 ${history.length}건이 모두 지워지고 처음 시연 데이터로 바뀝니다. 되돌릴 수 없습니다.`}
          confirmLabel="초기화"
          onConfirm={() => {
            resetToDemo()
            showToast('시연 데이터로 초기화했습니다.')
          }}
          onClose={() => setConfirm(null)}
        />
      )}
      {confirm === 'clear' && (
        <ConfirmDialog
          title="모든 데이터를 비울까요?"
          description={`품목 ${items.length}개와 변경 기록 ${history.length}건이 모두 삭제됩니다. 되돌릴 수 없습니다.`}
          confirmLabel="모두 비우기"
          onConfirm={() => {
            clearAll()
            showToast('모든 품목과 기록을 비웠습니다.')
          }}
          onClose={() => setConfirm(null)}
        />
      )}
    </>
  )
}
