import { RedactorComponentActiveEventDetail } from '../FrontEditor/Context'

/**
 * Выделить компонент по объекту (крошки, «на уровень выше»). Срабатывает,
 * когда React выведет дерево: компонент с этим объектом становится активным.
 */
export { requestSelectObject } from '../FrontEditor/Context'

/**
 * Снять выделение (Esc): как клик по фону сайта
 */
export function requestClearSelection() {
  if (typeof document === 'undefined') {
    return
  }

  document.dispatchEvent(
    new CustomEvent<RedactorComponentActiveEventDetail>(
      'redactorComponentActive',
      { detail: { element: document.body } }
    )
  )
}
