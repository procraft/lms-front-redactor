import React, { useContext, useEffect, useMemo, useReducer } from 'react'
import {
  RedactorComponentObject,
  RedactorComponentProps,
} from '../../RedactorComponent/interfaces'
import { findComponentInParent } from '../../helpers/findComponentInParent'
import { isSoleChildWrapper } from '../../helpers/componentsTree'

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
 * Операции родителя для элементов управления компонента. Если компонент выведен
 * не через useRedactorRenderComponents, собираем их из пропсов.
 * Перерисовывает вызывающего при изменении родителя и родителя родителя:
 * от них зависит доступность кнопок «Выше» и «Ниже».
 */
export function useParentOperations(
  parent: TreeObject | undefined,
  updateParent: RedactorComponentProps['updateObject'] | undefined
): RedactorParentContextValue | null {
  const context = useContext(RedactorParentContext)

  const operations = useMemo<RedactorParentContextValue | null>(() => {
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
    target.object
  )

  return index === undefined ? null : { ...target, index }
}
