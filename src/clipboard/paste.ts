import {
  RedactorComponentObject,
  RedactorComponentProps,
} from '../RedactorComponent/interfaces'
import {
  canContainBlockChildren,
  insertComponent,
  isStructuralComponent,
} from '../helpers/componentsTree'
import { InsertPlace } from '../hooks/useAddComponent/interfaces'
import {
  RedactorParentContextValue,
  resolveOperationTarget,
} from '../hooks/useRedactorRenderComponents/ParentContext'

type TreeObject = RedactorComponentProps['object']

export type PastePlace =
  | { kind: 'inside' }
  | { kind: 'after'; operations: RedactorParentContextValue; index: number }

/**
 * Куда встаёт вставленный элемент: в пустую выделенную колонку или секцию —
 * внутрь, иначе — сразу после выделенного (текстовый блок — после обёртки).
 * У выделенного корня страницы без родителя — в конец. null — некуда.
 */
export function resolvePastePlace(
  object: TreeObject,
  operations: RedactorParentContextValue | null
): PastePlace | null {
  const container =
    canContainBlockChildren(object) &&
    (!isStructuralComponent(object) || object.component === 'LandingLayout')

  if (container && !(object.components ?? []).length) {
    return { kind: 'inside' }
  }

  const target = isStructuralComponent(object)
    ? null
    : resolveOperationTarget(object, operations)

  if (target) {
    return { kind: 'after', operations: target.operations, index: target.index }
  }

  return container && !operations ? { kind: 'inside' } : null
}

/**
 * Вставляет копию из буфера. Возвращает вставленный узел (его выделяют), null —
 * вставить некуда.
 */
export function pasteComponent({
  object,
  updateObject,
  operations,
  component,
}: {
  object: TreeObject
  updateObject: RedactorComponentProps['updateObject'] | undefined
  operations: RedactorParentContextValue | null
  component: RedactorComponentObject
}): RedactorComponentObject | null {
  const place = resolvePastePlace(object, operations)

  if (!place) {
    return null
  }

  if (place.kind === 'inside') {
    if (!updateObject) {
      return null
    }

    updateObject(object, {
      components: [...(object.components ?? []), component],
    })

    return component
  }

  place.operations.setComponents(
    insertComponent(
      place.operations.getObject().components,
      place.index,
      InsertPlace.After,
      component
    )
  )

  return component
}
