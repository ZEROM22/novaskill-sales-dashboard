import { useEffect, useRef } from 'react'
import { staffPlan } from '../model'

interface Props {
  open: boolean
  onClose: () => void
  onGoToDecision: () => void
}

export function RecommendationDialog({ open, onClose, onGoToDecision }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const six = staffPlan(6)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="dialog-title"
      onClose={onClose}
      onClick={(e) => {
        // A click on the backdrop lands on the <dialog> element itself.
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="dialog-body">
        <h2 id="dialog-title">Рекомендация: переходить на&nbsp;свой отдел</h2>
        <p>
          Собственная команда из&nbsp;<strong>{six.headcountWithReserve} менеджеров</strong> со&nbsp;сменами, сдвинутыми
          на&nbsp;вечер, закрывает текущий поток (48&nbsp;ч работы в&nbsp;день) и&nbsp;вечернее окно, где приходит 64&nbsp;%
          контактов. Подрядчик остаётся только на&nbsp;пики запусков.
        </p>
        <dl className="dialog-facts">
          <div>
            <dt>Штат</dt>
            <dd>{six.headcountWithReserve} человек</dd>
          </div>
          <div>
            <dt>Цель для&nbsp;горячих заявок</dt>
            <dd>ответ за&nbsp;15&nbsp;мин</dd>
          </div>
          <div>
            <dt>Пики</dt>
            <dd>на подряде</dd>
          </div>
        </dl>
        <div className="dialog-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              // Close first: the dialog restores focus to its trigger, then the decision block takes focus.
              ref.current?.close()
              onGoToDecision()
            }}
          >
            Перейти к&nbsp;решению и&nbsp;плану
          </button>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Закрыть
          </button>
        </div>
      </div>
      <button type="button" className="dialog-x" aria-label="Закрыть" onClick={onClose}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </dialog>
  )
}
