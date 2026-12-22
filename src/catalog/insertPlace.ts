import {
  RedactorComponentObject,
  RedactorComponentProps,
} from '../RedactorComponent/interfaces'
import { InsertPlace } from '../hooks/useAddComponent/interfaces'
import {
  appendChildPatch,
  isSharedArea,
  cloneComponent,
  getSelectionTarget,
  insertComponent,
  isStructuralComponent,
  resolveInsertPlace,
} from '../helpers/componentsTree'
import { hasSectionColumns } from '../helpers/sectionLayout'
import { findTableSelection, isTableFrame } from '../helpers/table'
import { isAccordionList } from '../helpers/accordion'
import { isParagraphNode } from '../helpers/paragraphBlocks'
import { isEmptyPlaceholderNode } from '../helpers/placeholderNode'
import { getComponentLabel } from '../helpers/componentLabel'
import { findComponentInParent } from '../helpers/findComponentInParent'
import {
  getAncestorsChain,
  RedactorOperationTarget,
  resolveOperationTarget,
  resolveTopLevelTarget,
} from '../hooks/useRedactorRenderComponents/ParentContext'
import { requestSelectObject } from '../FrontEditor/Context'
import type { EditorSelection } from '../selection/store'

type TreeObject = RedactorComponentObject
type UpdateObject = RedactorComponentProps['updateObject']

/**
 * element — элемент вкладки «Элементы», layout — секция вкладки «Раскладки»
 */
export type CatalogItemKind = 'element' | 'layout'
export type CatalogPosition = 'before' | 'inside' | 'after'

/**
 * Что выбрали в каталоге «Добавить»
 */
export type CatalogItem = {
  kind: CatalogItemKind
  component: TreeObject
}

/**
 * Корень страницы: туда новый элемент встаёт, когда ничего не выделено
 */
export type CatalogPageRoot = {
  object: TreeObject
  updateObject: UpdateObject
}

export type CatalogSelection = Pick<
  EditorSelection,
  'object' | 'updateObject' | 'parentOps'
>

export type CatalogInsertPlace = { sharedArea?: string } & (
  | {
      /**
       * В конец контейнера (выделенная секция, колонка или корень страницы)
       */
      mode: 'inside'
      object: TreeObject
      updateObject: UpdateObject
      /**
       * Корень страницы: ничего не выделено или выделен сам корень
       */
      pageEnd: boolean
      label: string
    }
  | {
      /**
       * Рядом с элементом или с обёрткой текстового блока
       */
      mode: 'before' | 'after'
      target: RedactorOperationTarget
      label: string
    }
)

/**
 * Может ли выделенный компонент принять элемент внутрь. Виджеты приложения
 * (курсы, запись на курс) выводят своё содержимое сами: элемент встаёт после них.
 */
function allowsChildren(object: TreeObject): boolean {
  return (
    object.component === 'Section' ||
    (object.component === 'HtmlTag' && !isTableFrame(object)) ||
    object.component === 'LandingLayout'
  )
}

function labelOf(object: TreeObject, target: RedactorOperationTarget | null) {
  if (!target) {
    return getComponentLabel(object)
  }

  return getComponentLabel(object, target.operations.getObject(), {
    parentIsRoot: !target.operations.parent,
  })
}

function pageEndPlace(
  pageRoot: CatalogPageRoot | null
): CatalogInsertPlace | null {
  if (!pageRoot) {
    return null
  }

  return {
    mode: 'inside',
    object: pageRoot.object,
    updateObject: pageRoot.updateObject,
    pageEnd: true,
    label: getComponentLabel(pageRoot.object),
  }
}

/**
 * Куда встанет элемент из каталога «Добавить» по текущему выделению.
 * - Ничего не выделено — в конец корня страницы.
 * - Элемент: внутрь контейнера (секция, колонка), у заголовка, текста,
 *   картинки, кнопки — сразу после них (resolveInsertPlace, как кнопка «+»).
 * - Раскладка: новая секция страницы после секции верхнего уровня с выделенным
 *   элементом (как «Добавить секцию ниже»).
 * null — вставить некуда (нет ни выделения, ни корня страницы).
 */
export function resolveCatalogInsertPlace(
  selection: CatalogSelection | null,
  pageRoot: CatalogPageRoot | null,
  kind: CatalogItemKind = 'element',
  position?: CatalogPosition
): CatalogInsertPlace | null {
  if (!selection || selection.object === pageRoot?.object) {
    if (position && (!selection || position !== 'inside')) return null
    return pageEndPlace(pageRoot)
  }

  const { object, updateObject, parentOps } = selection

  const ancestors = getAncestorsChain(object, parentOps)
  if (ancestors.slice(1).some(isAccordionList)) return null
  if (isAccordionList(object)) {
    if (position === 'inside') return null
    position = position ?? 'after'
  }

  if (isSharedArea(object)) {
    if (position && position !== 'inside') return null
    return {
      mode: 'inside',
      object,
      updateObject,
      pageEnd: false,
      label: object.component === 'LayoutHeader' ? 'Шапка' : 'Подвал',
    }
  }

  const sharedArea = ancestors.find(isSharedArea)?.component

  // Explicit positions are identical for layouts and elements.
  if (!position && kind === 'layout') {
    const target = resolveTopLevelTarget(object, parentOps)

    if (!target) {
      return sharedArea ? null : pageEndPlace(pageRoot)
    }

    return {
      mode: 'after',
      sharedArea,
      target,
      label: labelOf(target.object, target),
    }
  }

  const place = resolveInsertPlace(object, {
    allowChildComponents: allowsChildren(object),
    hasParent: !!parentOps,
  })

  if (position === 'inside' || (!position && place === InsertPlace.Child)) {
    if (place !== InsertPlace.Child || (position && hasSectionColumns(object)))
      return null
    return {
      mode: 'inside',
      object,
      updateObject,
      /**
       * Узел без родителя — корень страницы
       */
      pageEnd: !parentOps,
      sharedArea,
      label: getComponentLabel(object, parentOps?.getObject(), {
        parentIsRoot: !!parentOps && !parentOps.parent,
      }),
    }
  }

  // Рядом с ячейкой или строкой блок встал бы внутрь таблицы: ставим рядом с ней
  const table = findTableSelection(object, parentOps)
  const neighbor = table?.table ?? object
  const target =
    position || place === InsertPlace.After
      ? resolveOperationTarget(neighbor, table?.operations ?? parentOps)
      : null

  if (!target) {
    return position || sharedArea ? null : pageEndPlace(pageRoot)
  }

  if (position) {
    if (isStructuralComponent(object) || !target.operations.isMounted())
      return null
    const container = target.operations.getObject()
    // Direct children of a grid must be columns.
    if (
      hasSectionColumns(container) ||
      (!isSharedArea(container) &&
        resolveInsertPlace(container, {
          allowChildComponents: allowsChildren(container),
          hasParent: false,
        }) !== InsertPlace.Child)
    )
      return null
  }

  return {
    mode: position ?? 'after',
    sharedArea,
    target,
    /**
     * Подпись выделенного элемента, а не обёртки текстового блока
     */
    label: getComponentLabel(neighbor, parentOps?.getObject(), {
      parentIsRoot: !!parentOps && !parentOps.parent,
    }),
  }
}

/**
 * Prefer a sibling unless filling an empty container or a shared area/column.
 */
export function defaultCatalogPosition(
  selection: CatalogSelection | null,
  pageRoot: CatalogPageRoot | null
): CatalogPosition | undefined {
  if (!selection) return undefined
  const inside = resolveCatalogInsertPlace(
    selection,
    pageRoot,
    'element',
    'inside'
  )
  if (inside && !selection.object.components?.length) return 'inside'
  if (resolveCatalogInsertPlace(selection, pageRoot, 'element', 'after'))
    return 'after'
  return inside ? 'inside' : undefined
}

/**
 * Подпись места вставки для панели «Добавить»
 */
export function getCatalogInsertHint(place: CatalogInsertPlace | null): string {
  if (!place) {
    return 'Выберите место на странице'
  }

  const area =
    place.sharedArea === 'LayoutHeader'
      ? 'В шапке'
      : place.sharedArea === 'LayoutFooter'
      ? 'В подвале'
      : ''

  if (place.mode !== 'inside') {
    const direction = place.mode === 'before' ? 'перед' : 'после'
    return area
      ? `${area} ${direction} «${place.label}» на всех страницах`
      : `Встанет ${direction} «${place.label}»`
  }

  if (isSharedArea(place.object)) {
    return place.object.component === 'LayoutHeader'
      ? 'Добавится в шапку на всех страницах'
      : 'Добавится в подвал на всех страницах'
  }

  if (area) {
    return `${area} внутри «${place.label}» на всех страницах`
  }

  return place.pageEnd
    ? 'Встанет в конец страницы'
    : `Встанет в конец «${place.label}»`
}

/**
 * В готовом блоке («Правило», «Цитата») сразу правится первый пустой текст
 */
function getInsertedTarget(component: TreeObject): TreeObject {
  if (component.component === 'Section') {
    const empty = component.components
      .map(getSelectionTarget)
      .find((node) => isParagraphNode(node) && isEmptyPlaceholderNode(node))
    if (empty) return empty
  }
  return getSelectionTarget(component)
}

/**
 * Вставляет копию выбранного в каталоге и выделяет её. Возвращает вставленный
 * объект; null — место устарело (элемента больше нет у родителя).
 */
export function insertFromCatalog(
  place: CatalogInsertPlace,
  item: CatalogItem | TreeObject
): TreeObject | null {
  const component = cloneComponent('kind' in item ? item.component : item)

  if (place.mode === 'inside') {
    place.updateObject(place.object, appendChildPatch(place.object, component))
  } else {
    const { operations, object } = place.target

    if (!operations.isMounted()) {
      return null
    }

    /**
     * Индекс заново: дерево могло измениться после расчёта места
     */
    const index = findComponentInParent(
      [...operations.getObject().components],
      object
    )

    if (index === undefined) {
      return null
    }

    operations.setComponents(
      insertComponent(
        operations.getObject().components,
        index,
        place.mode === 'before' ? InsertPlace.Before : InsertPlace.After,
        component
      )
    )
  }

  requestSelectObject(getInsertedTarget(component), 'catalog')

  return component
}
