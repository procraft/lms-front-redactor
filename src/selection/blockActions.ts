import type { EditorSelection } from './store'
import { resolveAccordionSelection } from '../helpers/accordionActions'
import { isAccordionItem, isAccordionList } from '../helpers/accordion'
import { isStructuralComponent } from '../helpers/componentsTree'
import { isTableFixedPart } from '../helpers/table'
import {
  hasSectionColumns,
  isLegacyGrid,
  isSectionNode,
} from '../helpers/sectionLayout'
import { resolveOperationTarget } from '../hooks/useRedactorRenderComponents/ParentContext'

/** One model for the v2 toolbar, keyboard shortcuts and inspector.
 * Lifting is limited to transparent text wrappers and question/answer pairs.
 */
export function getBlockActions({
  object,
  parentOps,
}: Pick<EditorSelection, 'object' | 'parentOps'>) {
  const pageRoot = !parentOps && isSectionNode(object)
  const accordion = resolveAccordionSelection(object, parentOps)
  const service =
    !accordion && !!parentOps && isAccordionList(parentOps.getObject())
  const target =
    isStructuralComponent(object) || service || isTableFixedPart(object)
      ? null
      : accordion?.item ?? resolveOperationTarget(object, parentOps)
  const isQuestion = !!accordion?.item
  const parent = target?.operations.getObject()
  const siblings = parent?.components ?? []
  const horizontal = !!parent && hasSectionColumns(parent)
  const canChangeLayout =
    !!target &&
    !horizontal &&
    (isSectionNode(object) || isLegacyGrid(object)) &&
    (parent?.component !== 'Section' || !target.operations.parent)
  const canMove = (delta: -1 | 1) => {
    if (!target) return false
    const neighbor = siblings[target.index + delta]
    return (
      !!neighbor &&
      !isStructuralComponent(neighbor) &&
      (!isQuestion || isAccordionItem(neighbor))
    )
  }

  const canRemove =
    !!target && (!isQuestion || siblings.filter(isAccordionItem).length > 1)
  const duplicateHint = isQuestion
    ? 'Дублировать вопрос с ответом'
    : horizontal
    ? 'Дублировать колонку. Если ряд заполнен, последняя колонка перейдёт в новый ряд.'
    : 'Дублировать'

  return {
    pageRoot,
    accordion,
    target,
    isQuestion,
    horizontal,
    canChangeLayout,
    canMoveUp: canMove(-1),
    canMoveDown: canMove(1),
    canDuplicate: !!target && !target.object.id,
    canRemove,
    duplicateHint,
    moveUpLabel: isQuestion
      ? 'Переместить вопрос выше'
      : horizontal
      ? 'Переместить влево'
      : 'Переместить выше',
    moveDownLabel: isQuestion
      ? 'Переместить вопрос ниже'
      : horizontal
      ? 'Переместить вправо'
      : 'Переместить ниже',
    removeLabel: !isQuestion
      ? 'Удалить'
      : canRemove
      ? 'Удалить вопрос с ответом'
      : 'Нельзя удалить последний вопрос',
  }
}

export type BlockActions = ReturnType<typeof getBlockActions>
