import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import ReactDOM from 'react-dom'
import AddBlockModal from './AddBlockModal'
import AddBlockModal2 from './AddBlockModal2'
import { useAddBlockButton } from './hooks/useAddBlockButton'
import { useAddBlockButtonProps } from './hooks/useAddBlockButton/interfaces'
import { RedactorComponentWrapperProps } from './interfaces'
import LmsFrontRedactorStateEditor from './StateEditor'
import {
  NARROW_WRAPPER_ATTRIBUTE,
  RedactorComponentWrapperGlobalStyled,
  WRAPPER_ATTRIBUTE,
  WRAPPER_STATE_ATTRIBUTE,
  WRAPPER_TITLE_INSIDE_ATTRIBUTE,
} from './styles'
import { RedactorComponentWrapperHTMLEditor } from './HtmlEditor'
import { RedactorComponentWrapperToolbar } from './ui/Toolbar'
import {
  getComponentLabel,
  getComponentLabelAccusative,
  getComponentPath,
} from '../../../helpers/componentLabel'
import {
  duplicateComponent,
  isBackgroundComponent,
  isSoleChildWrapper,
  getSelectionTarget,
  isStructuralComponent,
  moveComponent,
  restoreComponent,
} from '../../../helpers/componentsTree'
import {
  getAncestorsChain,
  resolveMoveTarget,
  resolveOperationTarget,
  useParentOperations,
} from '../../useRedactorRenderComponents/ParentContext'
import { showUndoToast } from '../../../ui/UndoToast'
import {
  requestOpenSettings,
  requestSelectObject,
} from '../../../FrontEditor/Context'
import { LmsFrontRedactorContext } from '../../../Context'
import { requestSelectParent } from '../../../selection/actions'

const NARROW_WIDTH = 340

/**
 * Ширина тулбара блока, пока он ещё не отрисован
 */
const TOOLBAR_WIDTH = 300
const WRAPPER_TITLE_HEIGHT = 30

/**
 * Враппер для компонентов редактора.
 * Рендерит элементы управления.
 */
export const RedactorComponentWrapper: React.FC<
  RedactorComponentWrapperProps
> = ({
  element,
  object,
  updateObject,
  closeEditor,
  container = global.window?.document.body,
  parent,
  updateParent,
  active,
  wrapperTitle,
  hovered,
  canEditHTML,
  isDirty,
  updateTemplate,
  allowChildComponents,
  hasSettings,
}) => {
  const parentOperations = useParentOperations(parent, updateParent)

  const v2 = useContext(LmsFrontRedactorContext)?.shell === 'v2'

  const title =
    wrapperTitle ||
    getComponentLabel(object, parent, {
      parentIsRoot: !!parentOperations && !parentOperations.parent,
    })

  /**
   * У выделенного в ярлыке виден путь: «Страница › Секция › Текст»
   */
  const path = active
    ? getComponentPath(getAncestorsChain(object, parentOperations))
    : ''

  const wrapperLabel = wrapperTitle || (active && path ? path : title)

  /**
   * Рамка и ярлык. Вид (наведение или выделение) задаёт атрибут, стили — в styles
   */
  const wrapper = useMemo(() => {
    const wrapper = document.createElement('div')

    wrapper.setAttribute(WRAPPER_ATTRIBUTE, 'true')

    const titleNode = document.createElement('span')

    titleNode.setAttribute('data-redactor--wrapper-title', 'true')

    wrapper.appendChild(titleNode)

    return wrapper
  }, [])

  useEffect(() => {
    const titleNode = wrapper.querySelector('[data-redactor--wrapper-title]')

    if (titleNode) {
      titleNode.textContent = wrapperLabel
    }
  }, [wrapper, wrapperLabel])

  useEffect(() => {
    wrapper.setAttribute(
      WRAPPER_STATE_ATTRIBUTE,
      active ? 'active' : hovered ? 'hovered' : 'none'
    )
  }, [wrapper, active, hovered])

  const [addBlockButtonDirection, addBlockButtonDirectionSetter] =
    useState<useAddBlockButtonProps['direction']>()

  /**
   * При наведении мышью будем определять куда выводить кнопки добавления блоков (вверх или вниз)
   */
  useEffect(() => {
    if (!element) {
      return
    }

    const onMouseMove = (event: MouseEvent) => {
      // console.log('onMouseOver', event)

      const {
        // target,
        // offsetX,
        offsetY,
      } = event

      /**
       * Сверяем с половиной высоты элемента. Если меньше, то вверх. Если больше, то вниз
       */
      if (offsetY < element.offsetHeight / 2) {
        //
        addBlockButtonDirectionSetter('Top')
      } else {
        addBlockButtonDirectionSetter('Bottom')
      }
    }

    element.addEventListener('mousemove', onMouseMove)

    return () => {
      element.removeEventListener('mousemove', onMouseMove)
    }
  }, [element])

  const [addBlockOpened, addBlockOpenedSetter] = useState(false)

  const closeAddddBlockModal = useCallback(() => {
    addBlockOpenedSetter(false)
  }, [])

  const addBlockButtonOnClick = useCallback(() => {
    addBlockOpenedSetter(true)
  }, [])

  useAddBlockButton({
    wrapper,
    hovered,
    active,
    direction: addBlockButtonDirection,
    onClick: addBlockButtonOnClick,
    parent,
  })

  /**
   * Корневому элементу компонента присваиваем ссылку на текущий враппер.
   * Это надо, потому что мы не можем заранее знать куда будет отрисован враппер,
   * потому искать мы его будем не через DOM, а напрямую через свойство элемента.
   */
  useEffect(() => {
    if (!element || !wrapper) {
      return
    }

    element.redactorComponentWrapper = wrapper

    return () => {
      delete element.redactorComponentWrapper
    }
  }, [element, wrapper])

  /**
   * Вывод элементов управления.
   * Данная логика при переключении active срабатывает только наз
   * на одно изменение.
   */
  useEffect(() => {
    if (!container) {
      return
    }

    const style: Partial<CSSStyleDeclaration> = {
      position: 'fixed',
      zIndex: '1000',
      pointerEvents: 'none',
    }

    Object.assign(wrapper.style, style)

    /**
     * Устанавливаем размеры контейнера
     */
    const setRect = () => {
      const { left, top, width, height } = element.getBoundingClientRect()

      const style: Partial<CSSStyleDeclaration> = {
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`,
        height: `${height}px`,
      }

      Object.assign(wrapper.style, style)

      /**
       * У верхнего края окна ярлыку и тулбару над рамкой нет места:
       * переносим их внутрь рамки
       */
      wrapper.toggleAttribute(
        WRAPPER_TITLE_INSIDE_ATTRIBUTE,
        top < WRAPPER_TITLE_HEIGHT
      )

      /**
       * У узкого элемента (кнопка, картинка) тулбар шире самого элемента:
       * ставим его от левого края над ярлыком, иначе он уезжает влево за экран
       */
      const title = wrapper.querySelector<HTMLElement>(
        '[data-redactor--wrapper-title]'
      )
      const buttons = wrapper.querySelector<HTMLElement>(
        '.redactor-wrapper-buttons'
      )

      /**
       * Тулбар справа и ярлык с путём слева должны поместиться в одну строку,
       * иначе тулбар ложится поверх ярлыка
       */
      const rowWidth =
        (title?.scrollWidth ?? 0) + (buttons?.offsetWidth || TOOLBAR_WIDTH) + 32

      wrapper.toggleAttribute(
        NARROW_WRAPPER_ATTRIBUTE,
        width < Math.max(NARROW_WIDTH, rowWidth)
      )

      /**
       * В узком режиме тулбар идёт от левого края элемента и у правого края
       * окна вылезал бы за экран: сдвигаем его влево на недостающую ширину
       */
      const overflow =
        left +
        (buttons?.offsetWidth || TOOLBAR_WIDTH) +
        8 -
        document.documentElement.clientWidth

      wrapper.style.setProperty(
        '--redactor-toolbar-shift',
        `${overflow > 0 ? -overflow : 0}px`
      )
    }

    /**
     * Сначала в документ: setRect меряет ширину ярлыка
     */
    container.appendChild(wrapper)
    setRect()

    const config: MutationObserverInit = {
      attributes: true,
      childList: true,
      subtree: true,
      characterData: true,
    }

    /**
     * Слушаем все изменения на документе,
     * чтобы ресайзить враппер
     */
    const mutationObserver = new MutationObserver((_changes, _observer) => {
      setRect()
    })

    // Start observing the target node for configured mutations
    mutationObserver.observe(container, config)

    window.addEventListener('resize', setRect)

    // true - handle any scrolls, not event window
    window.addEventListener('scroll', setRect, true)

    return () => {
      container.removeChild(wrapper)
      mutationObserver.disconnect()
      window.removeEventListener('resize', setRect)
      window.removeEventListener('scroll', setRect)
    }
  }, [container, element, wrapper])

  /**
   * Показать модалку добавления блока
   */
  const [showAddBlockModal, setShowAddBlockModal] = useState(false)

  /**
   * Добавляем новый блок
   */
  const addObjectHandler = useCallback((event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()

    setShowAddBlockModal(true)
  }, [])

  /**
   * Закрытие модалки
   */
  const closeAddBlockModal = useCallback(() => {
    setShowAddBlockModal(false)
  }, [])

  /**
   * Каркас сайта (шапку, подвал, точки вывода страницы) из тулбара
   * нельзя ни удалить, ни переставить, ни продублировать
   */
  const structural = isStructuralComponent(object)

  /**
   * Удаление компонента
   */
  const removeObjectHandler = useCallback(
    (event: MouseEvent) => {
      event.stopPropagation()

      const target = resolveOperationTarget(object, parentOperations)

      if (!target) {
        console.error('Не был найден текущий компонент в массиве компонентов')
        return
      }

      const { operations, index } = target
      const components = [...operations.getObject().components]

      /**
       * Запоминаем сам объект и его место, чтобы удаление можно было отменить
       */
      const [removed] = components.splice(index, 1)

      operations.setComponents(components)

      showUndoToast({
        message: 'Удалено',
        actionLabel: 'Вернуть',
        owner: operations,
        onAction: () => {
          if (!operations.isMounted()) {
            return
          }

          /**
           * operations читает актуальный объект родителя: к моменту отмены
           * дерево могло измениться
           */
          operations.setComponents(
            restoreComponent(operations.getObject().components, index, removed)
          )
          requestSelectObject(getSelectionTarget(removed))
        },
      })
    },
    [object, parentOperations]
  )

  /**
   * Перестановка. Если у компонента нет соседа с нужной стороны, двигается
   * ближайший предок, у которого он есть (см. resolveMoveTarget)
   */
  const moveObject = useCallback(
    (event: MouseEvent, delta: -1 | 1) => {
      event.preventDefault()
      event.stopPropagation()

      const target = resolveMoveTarget(object, parentOperations, delta)

      if (!target) {
        return
      }

      const components = moveComponent(
        target.operations.getObject().components,
        target.index,
        delta
      )

      if (!components) {
        return
      }

      target.operations.setComponents(components)

      /**
       * Выделение остаётся на том же элементе: повторное нажатие двигает дальше
       */
      requestSelectObject(object)
    },
    [object, parentOperations]
  )

  const moveUpHandler = useCallback(
    (event: MouseEvent) => moveObject(event, -1),
    [moveObject]
  )

  const moveDownHandler = useCallback(
    (event: MouseEvent) => moveObject(event, 1),
    [moveObject]
  )

  /**
   * Копия встаёт сразу после оригинала и выделяется
   */
  const duplicateHandler = useCallback(
    (event: MouseEvent) => {
      event.preventDefault()
      event.stopPropagation()

      const target = resolveOperationTarget(object, parentOperations)

      if (!target || target.object.id) {
        return
      }

      const components = duplicateComponent(
        target.operations.getObject().components,
        target.index
      )

      if (!components) {
        return
      }

      const copy = components[target.index + 1]

      target.operations.setComponents(components)

      requestSelectObject(getSelectionTarget(copy))
    },
    [object, parentOperations]
  )

  /**
   * Считаем на каждый рендер: соседи меняются без смены object и parent
   */
  const operationTarget = structural
    ? null
    : resolveOperationTarget(object, parentOperations)

  const describeMove = (delta: -1 | 1): string | null => {
    if (structural) {
      return null
    }

    const target = resolveMoveTarget(object, parentOperations, delta)

    if (!target) {
      return null
    }

    const direction = delta === -1 ? 'выше' : 'ниже'

    if (!target.lifted) {
      return `Переместить ${direction}`
    }

    const label = getComponentLabel(
      target.object,
      target.operations.getObject(),
      { parentIsRoot: target.parentIsRoot }
    )

    return `Переместить ${getComponentLabelAccusative(label)} ${direction}`
  }

  /**
   * null — двигать некуда
   */
  const moveUpLabel = describeMove(-1)
  const moveDownLabel = describeMove(1)

  /**
   * Копия общего блока получила бы тот же id: findComponentInParent ищет его
   * по id, и удаление или перестановка копии затронули бы первый экземпляр
   */
  const canDuplicate = !!operationTarget && !operationTarget.object.id

  /**
   * Родительский блок для кнопки «Выделить родительский блок»: обёртку
   * текстового блока пропускаем, фон сайта не предлагаем
   */
  const ancestors = getAncestorsChain(object, parentOperations)
  const parentIndex = ancestors.findIndex(
    (ancestor, index) => index > 0 && !isSoleChildWrapper(ancestor)
  )
  const parentBlock = parentIndex > 0 ? ancestors[parentIndex] : undefined

  const selectParentLabel =
    parentBlock && !isBackgroundComponent(parentBlock)
      ? `Выделить родительский блок: ${getComponentLabel(
          parentBlock,
          ancestors[parentIndex + 1],
          { parentIsRoot: ancestors.length === parentIndex + 2 }
        )}`
      : null

  const selectParentHandler = useCallback(
    (event: MouseEvent) => {
      event.preventDefault()
      event.stopPropagation()

      const chain = getAncestorsChain(object, parentOperations)
      const target = chain.find(
        (ancestor, index) => index > 0 && !isSoleChildWrapper(ancestor)
      )

      if (target && !isBackgroundComponent(target)) {
        requestSelectObject(target)
      }
    },
    [object, parentOperations]
  )

  const [stateEditorOpened, setStateEditorOpened] = useState(false)

  const showContentHandler = useCallback(() => {
    setStateEditorOpened(true)
  }, [])

  const closeContentEditor = useCallback(() => {
    setStateEditorOpened(false)
  }, [])

  const stateEditor = useMemo(() => {
    if (!stateEditorOpened) {
      return null
    }

    return (
      <LmsFrontRedactorStateEditor
        object={object}
        updateObject={updateObject}
        close={closeContentEditor}
      />
    )
  }, [closeContentEditor, object, stateEditorOpened, updateObject])

  const openSettingsHandler = useCallback(
    (event: MouseEvent) => {
      event.preventDefault()
      event.stopPropagation()

      requestOpenSettings(element)
    },
    [element]
  )

  /**
   * «Добавить секцию ниже»: новая секция страницы под той, где стоит компонент
   */
  const [addSectionOpened, addSectionOpenedSetter] = useState(false)

  const openAddSection = useCallback((event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()

    addSectionOpenedSetter(true)
  }, [])

  const closeAddSection = useCallback(() => addSectionOpenedSetter(false), [])

  /**
   * v2: Esc выделяет родителя, у корня страницы снимает выделение. Правка
   * текста забирает Esc раньше (useContentEditable2), поля ввода и окна — тоже.
   */
  useEffect(() => {
    if (!v2 || !active) {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) {
        return
      }

      const target = event.target

      if (
        target instanceof Element &&
        target.closest(
          'input, textarea, select, [contenteditable=true], [data-redactor--modal], .MuiModal-root'
        )
      ) {
        return
      }

      event.preventDefault()

      requestSelectParent({ object, parentOps: parentOperations })
    }

    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [active, object, parentOperations, v2])

  const [htmlEditorOpened, htmlEditorOpenedSetter] = useState(false)

  const openHtmlEditor = useCallback((event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()

    htmlEditorOpenedSetter(true)
  }, [])

  return useMemo(() => {
    return (
      <>
        <RedactorComponentWrapperGlobalStyled />
        {stateEditor}
        {showAddBlockModal ? (
          <AddBlockModal
            object={object}
            closeAddBlockModal={closeAddBlockModal}
            updateObject={updateObject}
            parent={parent}
            updateParent={updateParent}
          />
        ) : null}
        {active || isDirty
          ? ReactDOM.createPortal(
              <RedactorComponentWrapperToolbar
                addObjectHandler={addObjectHandler}
                showContentHandler={showContentHandler}
                allowChildComponents={allowChildComponents}
                object={object}
                canEditHTML={canEditHTML}
                updateObject={updateObject}
                openHtmlEditor={openHtmlEditor}
                parent={parent}
                updateParent={updateParent}
                isDirty={isDirty}
                updateTemplate={updateTemplate}
                removeObjectHandler={removeObjectHandler}
                closeEditor={closeEditor}
                structural={structural}
                openSettingsHandler={
                  hasSettings ? openSettingsHandler : undefined
                }
                addSectionHandler={openAddSection}
                selectParentLabel={selectParentLabel}
                selectParentHandler={selectParentHandler}
                moveUpLabel={moveUpLabel}
                moveDownLabel={moveDownLabel}
                moveUpHandler={moveUpHandler}
                moveDownHandler={moveDownHandler}
                duplicateHandler={duplicateHandler}
                canDuplicate={canDuplicate}
                shell={v2 ? 'v2' : 'v1'}
              />,
              wrapper
            )
          : null}

        {addBlockOpened && addBlockButtonDirection ? (
          updateParent && parent ? (
            <AddBlockModal2
              closeHandler={closeAddddBlockModal}
              direction={addBlockButtonDirection}
              object={object}
              updateParent={updateParent}
              parent={parent}
            />
          ) : null
        ) : null}

        {addSectionOpened && updateParent && parent ? (
          <AddBlockModal2
            closeHandler={closeAddSection}
            direction="Bottom"
            object={object}
            updateParent={updateParent}
            parent={parent}
            topLevel
          />
        ) : null}

        {htmlEditorOpened ? (
          <RedactorComponentWrapperHTMLEditor
            element={element}
            htmlEditorOpenedSetter={htmlEditorOpenedSetter}
            object={object}
            updateObject={updateObject}
            parent={parent}
            updateParent={updateParent}
          />
        ) : null}
      </>
    )
  }, [
    active,
    addBlockButtonDirection,
    addBlockOpened,
    addObjectHandler,
    closeAddBlockModal,
    closeAddddBlockModal,
    closeEditor,
    element,
    htmlEditorOpened,
    object,
    openHtmlEditor,
    parent,
    removeObjectHandler,
    showAddBlockModal,
    showContentHandler,
    stateEditor,
    updateObject,
    updateParent,
    wrapper,
    canEditHTML,
    isDirty,
    updateTemplate,
    allowChildComponents,
    hasSettings,
    openSettingsHandler,
    structural,
    moveUpLabel,
    moveDownLabel,
    selectParentLabel,
    selectParentHandler,
    moveUpHandler,
    moveDownHandler,
    duplicateHandler,
    canDuplicate,
    addSectionOpened,
    openAddSection,
    closeAddSection,
    v2,
  ])
}
