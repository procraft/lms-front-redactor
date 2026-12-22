import { RedactorComponentObject } from '../RedactorComponent/interfaces'
import { getComponentLabel } from '../helpers/componentLabel'
import {
  isBackgroundComponent,
  isSoleChildWrapper,
} from '../helpers/componentsTree'
import { isTableInnerLevel } from '../helpers/table'
import {
  getAncestorsChain,
  RedactorParentContextValue,
} from '../hooks/useRedactorRenderComponents/ParentContext'
import { requestSelectObject } from '../FrontEditor/Context'
import type { EditorSelection } from './store'

type TreeObject = RedactorComponentObject

/**
 * Каркас над страницей: в крошках не показываем (как в getComponentPath)
 */
const PATH_HIDDEN_COMPONENTS = new Set(['LandingLayout', 'LayoutRoot'])

export type SelectionPathItem = {
  /**
   * Название для владельца сайта (getComponentLabel)
   */
  label: string
  object: TreeObject
  /**
   * Выделить этот элемент
   */
  select: () => void
}

export type SelectionPathSource = Pick<EditorSelection, 'object' | 'parentOps'>

/**
 * Крошки: от корня страницы до выделенного элемента по цепочке
 * parentOps.parent. Фон сайта и всё над ним, каркас и обёртка текстового
 * блока (её элемент действует за неё) в путь не входят.
 */
export function getSelectionPath(
  selection: SelectionPathSource | null
): SelectionPathItem[] {
  if (!selection) {
    return []
  }

  const chain = getAncestorsChain(selection.object, selection.parentOps)

  const items: SelectionPathItem[] = []

  for (let index = 0; index < chain.length; index++) {
    const object = chain[index]

    if (index > 0 && isBackgroundComponent(object)) {
      break
    }

    if (
      index > 0 &&
      (PATH_HIDDEN_COMPONENTS.has(object.component) ||
        isSoleChildWrapper(object) ||
        isTableInnerLevel(object))
    ) {
      continue
    }

    const parent = chain[index + 1]

    items.unshift({
      label: getComponentLabel(object, parent, {
        parentIsRoot: !!parent && chain.length === index + 2,
      }),
      object,
      select: () => requestSelectObject(object),
    })
  }

  return items
}

/** Предок, который выделяют как родителя: обёртка текста и уровни таблицы пропускаются */
export const isSelectableAncestor = (ancestor: TreeObject, index: number): boolean =>
  index > 0 && !isSoleChildWrapper(ancestor) && !isTableInnerLevel(ancestor)

/**
 * Кого выделить по Esc: ближайшего предка без обёртки текстового блока.
 * null — выше только фон сайта или ничего: выделение снимается.
 */
export function getParentSelectionTarget(
  object: TreeObject,
  parentOps: RedactorParentContextValue | null
): TreeObject | null {
  const target = getAncestorsChain(object, parentOps).find(isSelectableAncestor)

  return target && !isBackgroundComponent(target) ? target : null
}
