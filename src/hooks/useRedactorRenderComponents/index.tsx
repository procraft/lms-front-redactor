import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react'
import { useRedactorRenderComponentsProps } from './interfaces'
import { RedactorComponentProps } from '../../RedactorComponent/interfaces'
import { LmsFrontRedactorContext } from '../../Context'
import { SavedBlock } from './SavedBlock'
import { editableChildren } from '../../helpers/componentsTree'
import { findComponentInParent } from '../../helpers/findComponentInParent'
import { trackReplacement } from '../../helpers/latestNode'
import { RedactorNodeErrorBoundary } from './RedactorNodeErrorBoundary'
import {
  RedactorParentContext,
  RedactorParentContextValue,
} from './ParentContext'
import { hideUndoToastOf } from '../../ui/UndoToast'
import { isHiddenNode } from '../../helpers/hiddenNode'
import { isEmptyVideoNode } from '../../helpers/emptyVideo'
import { isEmptyPlaceholderNode } from '../../helpers/placeholderNode'

/**
 * В цикле выводим дочерние компоненты
 */
const useRedactorRenderComponents = ({
  object,
  updateObject,
  inEditMode,
  tagsDisabled,
  wrapperContainer,
}: useRedactorRenderComponentsProps) => {
  const context = useContext(LmsFrontRedactorContext)

  const updateObjectRef = useRef(updateObject)

  /**
   * Сейчас используем такой хак, чтобы в updateObjectChildComponent не передавать updateObject,
   * который каждый раз новый при обновлении корневого объекта.
   * Это позволяет ререндерить только текущий объект и прямых оптомков 1-го уровня.
   * Но в идеале должны ререндериться только текущие объекты, без дочерних.
   */
  updateObjectRef.current = updateObject

  const objectRef = useRef(object)

  objectRef.current = object

  const upperParentContext = useContext(RedactorParentContext)
  const listenersRef = useRef(new Set<() => void>())
  const mountedRef = useRef(false)

  /**
   * Значение стабильно, а методы читают актуальный объект: ими пользуются
   * отложенные действия (отмена удаления), когда пропсы потомка уже устарели.
   */
  const parentContextRef = useRef<RedactorParentContextValue>({
    getObject: () => objectRef.current,
    setComponents: (components) => {
      updateObjectRef.current(objectRef.current, { components })
    },
    parent: upperParentContext,
    subscribe: (listener) => {
      listenersRef.current.add(listener)

      return () => {
        listenersRef.current.delete(listener)
      }
    },
    isMounted: () => mountedRef.current,
  })

  parentContextRef.current.parent = upperParentContext

  /**
   * Сообщение «Удалено · Вернуть» о дочернем элементе не переживает родителя
   */
  useEffect(() => {
    const parentContext = parentContextRef.current

    mountedRef.current = true

    return () => {
      mountedRef.current = false
      hideUndoToastOf(parentContext)
    }
  }, [])

  useEffect(() => {
    listenersRef.current.forEach((listener) => listener())
  }, [object])

  // TODO: Надо учитывать, что у нас выполняется цикл для вывода отдельных компонентов.
  // При этом изменение любого из этих компонентов должно отправляться в родительский объект.
  // TODO: Из-за этого метода у нас происходит ререндеринг всех компонентов.
  const updateObjectChildComponent: RedactorComponentProps['updateObject'] =
    useCallback(
      (current, data) => {
        // console.log('useRedactorRenderComponents updateObject object', object)

        // console.log(
        //   'useRedactorRenderComponents updateObject current, data',
        //   current,
        //   data
        // )

        /**
         * Находим объект в массиве компонентов
         */

        const components = [...(object.components ?? [])]

        // const componentIndex = components.indexOf(current)

        // if (componentIndex === -1) {
        //   console.error(
        //     'Не был найден текущий компонент в массиве компонентов',
        //     'current',
        //     current,
        //     'data',
        //     data,
        //     'object',
        //     object
        //   )
        //   return
        // }

        const componentIndex = findComponentInParent(components, current)

        if (componentIndex === undefined) {
          console.error('Не был найден текущий компонент в массиве компонентов')
          return
        }

        // const component = components[componentIndex];

        /**
         * Обновляем данные объекта в массиве данных
         */
        components[componentIndex] = {
          ...current,
          ...data,
        }
        trackReplacement(current, components[componentIndex])

        // console.log('useRedactorRenderComponents updateObject component', component)

        /**
         * Обновлять мы будем именно текущий объект.
         * Для этого в нем найдем нужный нам компонент и наверх вернем обновленный массив компонентов.
         */

        updateObjectRef.current(object, {
          components,
        })

        return
      },
      [object]
    )

  return useMemo(() => {
    /**
     * Важно не возвращать пустой массив, так как есть компоненты,
     * которым children не позволителен никак. Например img, br, hr и т.п.
     * Если им передать children={[]}, то реакт разваливается.
     */
    /**
     * Узел без components (сохранён так данными) выводится как пустой,
     * а не роняет SSR всей страницы
     */
    const children = editableChildren(object)

    if (!children.length) {
      return null
    }

    const nodes = children.reduce<React.ReactNode[]>((curr, next, index) => {
      /**
       * Узел, скрытый в редакторе (HIDDEN_NODE_PROP), посетитель не получает
       * совсем: атрибут hidden перебивается display из style (секция-сетка).
       * В правке узел выводится: v2 показывает его полупрозрачным
       * (EditModeStyle). Обычный атрибут hidden выводится как есть.
       */
      if (!inEditMode && isHiddenNode(next)) {
        return curr
      }

      /**
       * Заготовка из каталога без текста: в правке видна подсказка, посетителю
       * пустой абзац или заголовок не нужен. Видео без файла — то же самое
       */
      if (!inEditMode && (isEmptyPlaceholderNode(next) || isEmptyVideoNode(next))) {
        return curr
      }

      const Component = context?.getRedactorObjectComponent({
        object: next,
      })

      if (Component) {
        const renderProps = {
          object: next,
          updateObject: updateObjectChildComponent,
          inEditMode,
          wrapperContainer,
          parent: object,
          // updateParent: updateObject,
          updateParent: updateObjectRef.current,
          tagsDisabled,
        }

        /**
         * Ошибка рендера одного узла не должна ронять всю страницу
         */
        curr.push(
          <RedactorNodeErrorBoundary
            key={next.id ? `${next.id}--${index}` : index}
            object={next}
            inEditMode={inEditMode}
          >
            {next.id ? (
              <SavedBlock id={next.id} Component={Component} {...renderProps} />
            ) : (
              <Component
                isDirty={undefined}
                updateTemplate={undefined}
                {...renderProps}
              />
            )}
          </RedactorNodeErrorBoundary>
        )
      }

      return curr
    }, [])

    /**
     * Provider есть в обоих режимах: смена режима (вход в правку, предпросмотр)
     * не меняет структуру дерева, и потомки не перемонтируются — иначе
     * скрипты RawHtml выполнились бы повторно. Вне правки значение null.
     * Все дети скрыты — null внутри, а не пустой массив (см. выше).
     */
    return (
      <RedactorParentContext.Provider
        value={inEditMode ? parentContextRef.current : null}
      >
        {nodes.length ? nodes : null}
      </RedactorParentContext.Provider>
    )
  }, [
    object,
    context,
    updateObjectChildComponent,
    inEditMode,
    wrapperContainer,
    tagsDisabled,
  ])
}

export default useRedactorRenderComponents
