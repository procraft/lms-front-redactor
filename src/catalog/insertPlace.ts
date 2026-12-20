import {
  RedactorComponentObject,
  RedactorComponentProps,
} from '../RedactorComponent/interfaces'
import { InsertPlace } from '../hooks/useAddComponent/interfaces'
import {
  cloneComponent,
  getSelectionTarget,
  insertComponent,
  resolveInsertPlace,
} from '../helpers/componentsTree'
import { getComponentLabel } from '../helpers/componentLabel'
import { findComponentInParent } from '../helpers/findComponentInParent'
import {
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

export type CatalogInsertPlace =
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
       * Сразу после элемента (у обёртки текстового блока — после обёртки)
       */
      mode: 'after'
      target: RedactorOperationTarget
      label: string
    }

/**
 * Может ли выделенный компонент принять элемент внутрь. Виджеты приложения
 * (курсы, запись на курс) выводят своё содержимое сами: элемент встаёт после них.
 */
function allowsChildren(object: TreeObject): boolean {
  return (
    object.component === 'Section' ||
    object.component === 'HtmlTag' ||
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
  kind: CatalogItemKind = 'element'
): CatalogInsertPlace | null {
  if (!selection || selection.object === pageRoot?.object) {
    return pageEndPlace(pageRoot)
  }

  const { object, updateObject, parentOps } = selection

  if (kind === 'layout') {
    const target = resolveTopLevelTarget(object, parentOps)

    if (!target) {
      return pageEndPlace(pageRoot)
    }

    return {
      mode: 'after',
      target,
      label: labelOf(target.object, target),
    }
  }

  const place = resolveInsertPlace(object, {
    allowChildComponents: allowsChildren(object),
    hasParent: !!parentOps,
  })

  if (place === InsertPlace.Child) {
    return {
      mode: 'inside',
      object,
      updateObject,
      /**
       * Узел без родителя — корень страницы
       */
      pageEnd: !parentOps,
      label: getComponentLabel(object, parentOps?.getObject(), {
        parentIsRoot: !!parentOps && !parentOps.parent,
      }),
    }
  }

  const target =
    place === InsertPlace.After
      ? resolveOperationTarget(object, parentOps)
      : null

  if (!target) {
    return pageEndPlace(pageRoot)
  }

  return {
    mode: 'after',
    target,
    /**
     * Подпись выделенного элемента, а не обёртки текстового блока
     */
    label: getComponentLabel(object, parentOps?.getObject(), {
      parentIsRoot: !!parentOps && !parentOps.parent,
    }),
  }
}

/**
 * Подпись места вставки для панели «Добавить»
 */
export function getCatalogInsertHint(place: CatalogInsertPlace | null): string {
  if (!place) {
    return 'Выберите место на странице'
  }

  if (place.mode === 'after') {
    return `Встанет после «${place.label}»`
  }

  return place.pageEnd
    ? 'Встанет в конец страницы'
    : `Встанет в конец «${place.label}»`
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
    place.updateObject(place.object, {
      components: insertComponent(
        place.object.components,
        -1,
        InsertPlace.Child,
        component
      ),
    })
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
        InsertPlace.After,
        component
      )
    )
  }

  requestSelectObject(getSelectionTarget(component), 'catalog')

  return component
}
