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
 * Выделить компонент, когда React выведет обновлённое дерево
 */
export function requestSelectObject(object: RedactorComponentProps['object']) {
  if (typeof document === 'undefined') {
    return
  }

  setTimeout(() => {
    document.dispatchEvent(
      new CustomEvent<RedactorComponentSelectObjectEventDetail>(
        REDACTOR_SELECT_OBJECT_EVENT,
        { detail: { object } }
      )
    )
  }, 50)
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
