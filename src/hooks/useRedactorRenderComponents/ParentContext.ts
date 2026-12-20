import React, { useContext, useEffect, useMemo, useReducer } from 'react'
import {
  RedactorComponentObject,
  RedactorComponentProps,
} from '../../RedactorComponent/interfaces'
import { findComponentInParent } from '../../helpers/findComponentInParent'
import {
  canMoveComponent,
  isSoleChildWrapper,
  isStructuralComponent,
} from '../../helpers/componentsTree'

type TreeObject = RedactorComponentProps['object']

/**
 * Операции над дочерними компонентами того, кто их вывел
 * (useRedactorRenderComponents). Значение стабильно, а методы читают актуальный
 * объект родителя, поэтому ими можно пользоваться позже клика (отмена удаления):
 * parent и updateParent из пропсов к этому моменту устаревают.
 */
export type RedactorParentContextValue = {
  getObject: () => TreeObject
  setComponents: (components: RedactorComponentObject[]) => void

  /**
   * То же для родителя родителя
   */
  parent: RedactorParentContextValue | null

  /**
   * Сообщает об изменении объекта родителя
   */
  subscribe: (listener: () => void) => () => void

  /**
   * Родитель ещё выведен. После размонтирования (смена страницы) его операции
   * ничего не меняют: отмена удаления не должна писать в чужое дерево.
   */
  isMounted: () => boolean
}

export const RedactorParentContext =
  React.createContext<RedactorParentContextValue | null>(null)

const noopUnsubscribe = () => undefined
const noopSubscribe = () => noopUnsubscribe

/**
 * Операции родителя без подписки на его изменения: для выделения, которое
 * публикует каждый компонент страницы (перерисовка всех при каждой правке
 * родителя была бы дорогой). Методы и так читают актуальный объект.
 */
export function useParentOperationsValue(
  parent: TreeObject | undefined,
  updateParent: RedactorComponentProps['updateObject'] | undefined
): RedactorParentContextValue | null {
  const context = useContext(RedactorParentContext)

  return useMemo<RedactorParentContextValue | null>(() => {
    if (context) {
      return context
    }

    if (!parent || !updateParent) {
      return null
    }

    return {
      getObject: () => parent,
      setComponents: (components) => updateParent(parent, { components }),
      parent: null,
      subscribe: noopSubscribe,
      isMounted: () => true,
    }
  }, [context, parent, updateParent])
}

/**
 * Операции родителя для элементов управления компонента. Если компонент выведен
 * не через useRedactorRenderComponents, собираем их из пропсов.
 * Перерисовывает вызывающего при изменении родителя и родителя родителя:
 * от них зависит доступность кнопок «Выше» и «Ниже».
 */
export function useParentOperations(
  parent: TreeObject | undefined,
  updateParent: RedactorComponentProps['updateObject'] | undefined
): RedactorParentContextValue | null {
  const operations = useParentOperationsValue(parent, updateParent)

  const [, forceUpdate] = useReducer((x: number) => x + 1, 0)

  useEffect(() => {
    if (!operations) {
      return
    }

    const unsubscribe = [
      operations.subscribe(forceUpdate),
      operations.parent?.subscribe(forceUpdate),
    ]

    return () => {
      unsubscribe.forEach((fn) => fn?.())
    }
  }, [operations])

  return operations
}

export type RedactorOperationTarget = {
  /**
   * Компонент, над которым выполняется действие
   */
  object: TreeObject
  operations: RedactorParentContextValue
  /**
   * Индекс компонента среди дочерних его родителя
   */
  index: number
}

/**
 * Над чем выполнять удаление, перестановку, дублирование и вставку «после».
 * Единственный элемент обёртки текстового блока действует за всю обёртку:
 * иначе у заголовка нет соседей, а после удаления остаётся пустая обёртка.
 */
export function resolveOperationTarget(
  object: TreeObject,
  operations: RedactorParentContextValue | null
): RedactorOperationTarget | null {
  if (!operations) {
    return null
  }

  const parentObject = operations.getObject()

  const target =
    operations.parent && isSoleChildWrapper(parentObject)
      ? { object: parentObject, operations: operations.parent }
      : { object, operations }

  const index = findComponentInParent(
    [...target.operations.getObject().components],
    target.object,
    { silent: true }
  )

  return index === undefined ? null : { ...target, index }
}

/**
 * Сам компонент и его предки от ближнего к дальнему
 */
export function getAncestorsChain(
  object: TreeObject,
  operations: RedactorParentContextValue | null
): TreeObject[] {
  const chain = [object]

  for (let current = operations; current; current = current.parent) {
    chain.push(current.getObject())
  }

  return chain
}

export type RedactorMoveTarget = RedactorOperationTarget & {
  /**
   * Двигается не сам выделенный компонент, а его предок: у выделенного
   * в эту сторону нет соседа
   */
  lifted: boolean

  /**
   * Родитель того, что двигается, — корень (у него самого нет родителя)
   */
  parentIsRoot: boolean
}

/**
 * Что сдвинется по кнопке «Выше» / «Ниже». Если у компонента нет соседа с этой
 * стороны, двигается ближайший предок, у которого сосед есть: владелец сайта
 * ждёт, что сдвинется видимый блок, а не «ничего не произойдёт».
 * Каркас сайта не двигается и останавливает подъём. null — двигать некуда.
 */
export function resolveMoveTarget(
  object: TreeObject,
  operations: RedactorParentContextValue | null,
  delta: -1 | 1
): RedactorMoveTarget | null {
  let target = resolveOperationTarget(object, operations)
  let lifted = false

  while (target && !isStructuralComponent(target.object)) {
    const { components } = target.operations.getObject()

    if (canMoveComponent(components.length, target.index, delta)) {
      return { ...target, lifted, parentIsRoot: !target.operations.parent }
    }

    const upper = target.operations

    target = resolveOperationTarget(upper.getObject(), upper.parent)
    lifted = true
  }

  return null
}

/**
 * Секция верхнего уровня, в которой лежит компонент: прямой потомок корня
 * страницы или каркаса сайта. Рядом с ней встаёт новая секция страницы.
 */
export function resolveTopLevelTarget(
  object: TreeObject,
  operations: RedactorParentContextValue | null
): RedactorOperationTarget | null {
  let target = resolveOperationTarget(object, operations)

  while (target) {
    const upper = target.operations

    if (!upper.parent || isStructuralComponent(upper.getObject())) {
      return target
    }

    const next = resolveOperationTarget(upper.getObject(), upper.parent)

    if (!next) {
      return target
    }

    target = next
  }

  return target
}
