type UndoToastOptions = {
  message: string
  /**
   * Подпись и обработчик действия. Без них выводится только сообщение.
   */
  actionLabel?: string
  onAction?: () => void
  /**
   * Сколько миллисекунд показывать
   */
  duration?: number
  /**
   * Кому принадлежит сообщение: hideUndoToastOf(owner) скрывает его,
   * когда владелец размонтирован
   */
  owner?: object
  /**
   * Не убирать висящее сообщение с действием («Вернуть»), а показаться после
   * него. Для сообщений, которые приходят сами, а не в ответ на действие.
   */
  waitForAction?: boolean
}

type ActiveToast = {
  element: HTMLElement
  timer: ReturnType<typeof setTimeout>
  pageWatcher: ReturnType<typeof setInterval>
  owner?: object
  hasAction: boolean
}

/**
 * Страница без якоря: смена страницы в SPA (history.pushState) событий не даёт,
 * поэтому пока сообщение видно, адрес проверяется по таймеру
 */
const currentPage = () => window.location.pathname + window.location.search

let activeToast: ActiveToast | null = null
let waitingToast: UndoToastOptions | null = null

export const UNDO_TOAST_DURATION = 8000

function removeActiveToast() {
  if (!activeToast) {
    return
  }

  clearTimeout(activeToast.timer)
  clearInterval(activeToast.pageWatcher)
  activeToast.element.remove()
  activeToast = null
}

export function hideUndoToast() {
  removeActiveToast()

  if (waitingToast) {
    const next = waitingToast

    waitingToast = null
    showUndoToast(next)
  }
}

/**
 * Скрыть сообщение, если оно показано для owner
 */
export function hideUndoToastOf(owner: object) {
  if (activeToast?.owner === owner) {
    hideUndoToast()
  }
}

/**
 * Сообщение внизу экрана с одним действием («Удалено · Вернуть»).
 * Скрывается при смене страницы и при размонтировании владельца (owner).
 * Живёт вне дерева React: компонент, который его вызвал, к этому моменту
 * обычно уже размонтирован. Одновременно показывается одно сообщение.
 */
export function showUndoToast(options: UndoToastOptions) {
  const {
    message,
    actionLabel,
    onAction,
    duration = UNDO_TOAST_DURATION,
    owner,
    waitForAction,
  } = options

  if (typeof document === 'undefined') {
    return
  }

  if (waitForAction && activeToast?.hasAction) {
    waitingToast = options
    return
  }

  removeActiveToast()

  const page = currentPage()

  const element = document.createElement('div')

  element.setAttribute('role', 'status')
  element.setAttribute('aria-live', 'polite')
  element.setAttribute('data-redactor--undo-toast', 'true')

  Object.assign(element.style, {
    position: 'fixed',
    left: '50%',
    bottom: '24px',
    transform: 'translateX(-50%)',
    zIndex: '2000',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '10px 16px',
    borderRadius: '6px',
    background: '#252424',
    color: '#ffffff',
    font: "500 14px/1.4 'Inter', sans-serif",
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.24)',
    maxWidth: 'calc(100vw - 32px)',
  } as Partial<CSSStyleDeclaration>)

  const text = document.createElement('span')
  text.textContent = message
  element.appendChild(text)

  if (actionLabel && onAction) {
    const button = document.createElement('button')

    button.type = 'button'
    button.textContent = actionLabel

    Object.assign(button.style, {
      border: 'none',
      background: 'none',
      padding: '0',
      color: '#93c5fd',
      font: 'inherit',
      cursor: 'pointer',
      textDecoration: 'underline',
      textUnderlineOffset: '3px',
    } as Partial<CSSStyleDeclaration>)

    button.addEventListener('click', (event) => {
      event.preventDefault()
      event.stopPropagation()

      hideUndoToast()

      /**
       * Отмена относится к странице, на которой удалили
       */
      if (currentPage() === page) {
        onAction()
      }
    })

    element.appendChild(button)
  }

  document.body.appendChild(element)

  activeToast = {
    element,
    timer: setTimeout(hideUndoToast, duration),
    pageWatcher: setInterval(() => {
      if (currentPage() !== page) {
        hideUndoToast()
      }
    }, 300),
    owner,
    hasAction: !!(actionLabel && onAction),
  }
}
