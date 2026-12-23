import {
  RedactorComponentObject,
  RedactorComponentProps,
} from '../RedactorComponent/interfaces'
import {
  appendChildPatch,
  isSharedArea,
  canContainBlockChildren,
  insertComponent,
  isStructuralComponent,
  withoutSectionAnchors,
} from '../helpers/componentsTree'
import { isFormulaNode } from '../helpers/formula'
import { columnForGrid } from '../helpers/sectionLayout'
import { InsertPlace } from '../hooks/useAddComponent/interfaces'
import { isAccordionItem } from '../helpers/accordion'
import type { BlockActions } from '../selection/blockActions'
import {
  RedactorParentContextValue,
  resolveOperationTarget,
} from '../hooks/useRedactorRenderComponents/ParentContext'

type TreeObject = RedactorComponentProps['object']

// Pair markup has no standalone behaviour, so keep it inside a compatible
// question list. The menu and the keyboard use the same predicate.
export function canPasteBlock(actions: BlockActions, component: TreeObject): boolean {
  if (actions.pageRoot) return false
  if (isAccordionItem(component)) return !!actions.accordion
  return !actions.isQuestion
}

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
  if (isSharedArea(object)) {
    return { kind: 'inside' }
  }

  const container =
    canContainBlockChildren(object) &&
    (!isStructuralComponent(object) || object.component === 'LandingLayout')

  if (container && !(object.components ?? []).length) {
    return { kind: 'inside' }
  }

  let target = isStructuralComponent(object)
    ? null
    : resolveOperationTarget(object, operations)

  // Формулу выделяют и внутри абзаца, а блок в абзаце сломал бы страницу
  while (target && isFormulaNode(object) && !canContainBlockChildren(target.operations.getObject())) {
    target = resolveOperationTarget(target.operations.getObject(), target.operations.parent)
  }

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
  component: source,
  column = false,
  actions,
}: {
  column?: boolean
  actions?: BlockActions
  object: TreeObject
  updateObject: RedactorComponentProps['updateObject'] | undefined
  operations: RedactorParentContextValue | null
  component: RedactorComponentObject
}): RedactorComponentObject | null {
  const component = actions ? withoutSectionAnchors(source, column) : source
  if (actions) {
    if (!canPasteBlock(actions, component)) return null
    if (isAccordionItem(component)) {
      return updateObject && actions.accordion
        ? actions.accordion.pasteQuestion(component, updateObject)
        : null
    }
    if (actions.horizontal) {
      if (column && actions.target) {
        const { operations: gridOps, index } = actions.target
        const grid = gridOps.getObject()
        if (!gridOps.isMounted() || grid.components[index] !== object) return null
        const sibling = columnForGrid(grid, component)
        gridOps.setComponents(insertComponent(grid.components, index, InsertPlace.After, sibling))
        return sibling
      }
      if (!updateObject) return null
      updateObject(object, appendChildPatch(object, component))
      return component
    }
  }
  const place = resolvePastePlace(object, operations)

  if (!place) {
    return null
  }

  if (place.kind === 'inside') {
    if (!updateObject) {
      return null
    }

    updateObject(object, appendChildPatch(object, component))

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
