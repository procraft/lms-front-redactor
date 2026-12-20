import { RedactorComponentObject } from '../RedactorComponent/interfaces'
import { isTextNode } from '../helpers/componentsTree'

/**
 * Как править текст в листе телефона: field — простым полем (у узла ровно
 * один ребёнок, и это текст), inline — «Править на месте» (contentEditable)
 */
export type QuickTextMode = 'field' | 'inline'

export function getQuickTextMode(
  object: Readonly<RedactorComponentObject>
): QuickTextMode {
  const { components } = object

  return components.length === 1 && isTextNode(components[0])
    ? 'field'
    : 'inline'
}

export type RedactorStartInlineEditEventDetail = {
  element: HTMLElement
}

export const REDACTOR_START_INLINE_EDIT_EVENT = 'redactorStartInlineEdit'

/**
 * Включить правку текста на месте у выделенного узла, как второй клик по нему
 * в v1 (кнопка «Править на месте» в листе телефона). Срабатывает, только если
 * узел выделен и его текст можно править.
 */
export function startInlineEdit(element: HTMLElement) {
  if (typeof document === 'undefined') {
    return
  }

  document.dispatchEvent(
    new CustomEvent<RedactorStartInlineEditEventDetail>(
      REDACTOR_START_INLINE_EDIT_EVENT,
      { detail: { element } }
    )
  )
}

/** A pointer click starts editing. Tree selection and Alt selection must not. */
const clicks = new WeakMap<HTMLElement, { x: number; y: number }>()

export function markTextClick(element: HTMLElement, event: MouseEvent) {
  clicks.set(element, { x: event.clientX, y: event.clientY })
}

export function takeTextClick(element: HTMLElement) {
  const point = clicks.get(element)
  clicks.delete(element)
  return point
}
