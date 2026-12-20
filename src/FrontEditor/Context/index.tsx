import { isParagraphNode } from '../../helpers/paragraphBlocks'
import {
  RedactorComponentObject,
  RedactorComponentProps,
} from '../../RedactorComponent/interfaces'

/**
 * Событие клика элемента
 */
export type RedactorComponentClickEventDetail<
  T extends HTMLElement = HTMLElement
> = { element: T }

export type RedactorComponentClickEvent =
  CustomEvent<RedactorComponentClickEventDetail>

/**
 * Мышь наведена
 */
export type RedactorComponentHoveredEventDetail<
  T extends HTMLElement = HTMLElement
> = { element: T; hovered: boolean }

export type RedactorComponentHoveredEvent =
  CustomEvent<RedactorComponentHoveredEventDetail>

/**
 * Элемент был установлен активным
 */
export type RedactorComponentActiveEventDetail<
  T extends HTMLElement = HTMLElement
> = { element: T }

export type RedactorComponentActiveEvent =
  CustomEvent<RedactorComponentActiveEventDetail>

/**
 * Просьба выделить компонент по его объекту: после перестановки, дублирования
 * и вставки выделение должно оказаться на том же объекте, а экземпляры
 * компонентов привязаны к индексу в родителе.
 */
export type RedactorComponentSelectObjectEventDetail = {
  object: RedactorComponentProps['object']
}
export type RedactorComponentSelectObjectEvent =
  CustomEvent<RedactorComponentSelectObjectEventDetail>

export const REDACTOR_SELECT_OBJECT_EVENT = 'redactorComponentSelectObject'

/**
 * Ожидающая просьба выделить объект. Новый компонент (вставка, дублирование)
 * забирает её сам, когда выведен с этим объектом (consumePendingSelectObject),
 * без гонки с таймером: на большой странице рендер дольше любой паузы, и
 * выделение оставалось на старом элементе.
 */
type PendingSelection = {
  object: RedactorComponentProps['object']
  expires: number
}

let pendingSelectObject: PendingSelection | null = null
let pendingCatalogEdit: PendingSelection | null = null

/**
 * Сколько ждать компонент с объектом: позже выделение было бы неожиданным
 */
const PENDING_SELECT_TTL_MS = 2000

/**
 * true — просьба была об этом объекте; она снимается
 */
export function consumePendingSelectObject(
  object: RedactorComponentProps['object']
): boolean {
  // A saved block renders the resolved template, while the page tree holds its reference.
  if (!pendingSelectObject || (pendingSelectObject.object !== object &&
    (!object.id || object.id !== pendingSelectObject.object.id))) {
    return false
  }

  const { expires } = pendingSelectObject

  pendingSelectObject = null

  return Date.now() <= expires
}

/**
 * Выделить компонент по объекту. Уже выведенный компонент с этим объектом
 * получает событие в следующей задаче; компонент, который React ещё выведет,
 * забирает просьбу в своём эффекте.
 */
export function requestSelectObject(
  object: RedactorComponentProps['object'],
  source?: 'catalog'
) {
  if (typeof document === 'undefined') {
    return
  }

  pendingSelectObject = { object, expires: Date.now() + PENDING_SELECT_TTL_MS }
  pendingCatalogEdit =
    source === 'catalog' && (isParagraphNode(object) || object.props?.tag === 'img')
      ? pendingSelectObject
      : null

  setTimeout(() => {
    if (pendingSelectObject?.object !== object) {
      return
    }

    document.dispatchEvent(
      new CustomEvent<RedactorComponentSelectObjectEventDetail>(
        REDACTOR_SELECT_OBJECT_EVENT,
        { detail: { object } }
      )
    )
  }, 0)
}

/**
 * Правка начинается после выделения, когда активный элемент уже в DOM.
 * Любое следующее выделение по объекту отменяет прежнюю просьбу.
 */
export function consumeCatalogEdit(object: RedactorComponentProps['object']) {
  if (pendingCatalogEdit?.object !== object) {
    return false
  }

  const { expires } = pendingCatalogEdit
  pendingCatalogEdit = null
  return Date.now() <= expires
}

/**
 * Просьба открыть настройки компонента (кнопка «Настройки» в тулбаре).
 * Окно настроек принадлежит самому компоненту, тулбар о нём не знает.
 */
export type RedactorComponentOpenSettingsEventDetail = {
  element: HTMLElement
}

export const REDACTOR_OPEN_SETTINGS_EVENT = 'redactorComponentOpenSettings'

export function requestOpenSettings(element: HTMLElement) {
  document.dispatchEvent(
    new CustomEvent<RedactorComponentOpenSettingsEventDetail>(
      REDACTOR_OPEN_SETTINGS_EVENT,
      { detail: { element } }
    )
  )
}

/**
 * Сохранить все элементы.
 * Сейчас выполняется только в @procraft/lms-redactor
 */
export type RedactorComponentSaveAllEvent = CustomEvent

/**
 * Выбрасываем событие обновления блока.
 * Требуется для перехвата обновления сохраняемого блока.
 * Сейчас выполняется только в @procraft/lms-redactor
 */
export type RedactorComponentUpdateObjectEventDetail = {
  object: RedactorComponentProps['object']
  data: Partial<RedactorComponentObject>
}
export type RedactorComponentUpdateObjectEvent =
  CustomEvent<RedactorComponentUpdateObjectEventDetail>

/**
 * Этот ивент нам нужен, чтобы сообщить, что шаблон успешно сохранен,
 * чтобы убрать из списка измененных шаблонов для кнопки "Сохранить все"
 */
export type RedactorComponentUpdatedObjectEventDetail = {
  object: RedactorComponentProps['object']
}
export type RedactorComponentUpdatedObjectEvent =
  CustomEvent<RedactorComponentUpdatedObjectEventDetail>
