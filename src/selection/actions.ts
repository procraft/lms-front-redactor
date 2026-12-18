import {
  RedactorComponentActiveEventDetail,
  RedactorComponentOpenSettingsEventDetail,
  REDACTOR_OPEN_SETTINGS_EVENT,
  requestSelectObject,
} from '../FrontEditor/Context'
import { getParentSelectionTarget } from './path'
import type { EditorSelection } from './store'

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

/**
 * Кнопка «Настройки» в тулбаре компонента (requestOpenSettings). В оболочке v2
 * окна картинки, кнопки и видео не открываются: приложение подписывается здесь
 * и открывает правую панель для выделенного элемента.
 */
export function subscribeOpenSettings(
  listener: (element: HTMLElement) => void
): () => void {
  if (typeof document === 'undefined') {
    return () => undefined
  }

  const onRequest = (event: Event) => {
    listener(
      (event as CustomEvent<RedactorComponentOpenSettingsEventDetail>).detail
        .element
    )
  }

  document.addEventListener(REDACTOR_OPEN_SETTINGS_EVENT, onRequest)

  return () => {
    document.removeEventListener(REDACTOR_OPEN_SETTINGS_EVENT, onRequest)
  }
}

/**
 * Esc в оболочке v2: выделить родителя, у корня страницы — снять выделение
 */
export function requestSelectParent(
  selection: Pick<EditorSelection, 'object' | 'parentOps'>
) {
  const target = getParentSelectionTarget(
    selection.object,
    selection.parentOps
  )

  if (target) {
    requestSelectObject(target)
  } else {
    requestClearSelection()
  }
}
