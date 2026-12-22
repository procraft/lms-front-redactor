import React, { useCallback, useEffect, useMemo, useState } from 'react'
import ReactDOM from 'react-dom'
import { RedactorComponentWrapperProps } from './interfaces'
import {
  RedactorComponentWrapperGlobalStyled,
  WRAPPER_ATTRIBUTE,
  WRAPPER_STATE_ATTRIBUTE,
  WRAPPER_TITLE_BELOW_ATTRIBUTE,
  WRAPPER_TITLE_INSIDE_ATTRIBUTE,
} from './styles'
import { columnToolbarShift, getChromePlacement, toolbarLift } from './chromePlacement'
import { readCanvasInsets } from '../../../ui/Modal2/shellPosition'
import { RedactorComponentWrapperHTMLEditor } from './HtmlEditor'
import { RedactorComponentWrapperToolbar } from './ui/Toolbar'
import {
  getComponentLabel,
  getComponentLabelAccusative,
  getComponentPath,
} from '../../../helpers/componentLabel'
import {
  duplicateBlock,
  isBackgroundComponent,
  isSoleChildWrapper,
  getSelectionTarget,
  isStructuralComponent,
  moveComponent,
  restoreComponent,
} from '../../../helpers/componentsTree'
import {
  getAncestorsChain,
  resolveTopLevelTarget,
  useParentOperations,
} from '../../useRedactorRenderComponents/ParentContext'
import { showUndoToast } from '../../../ui/UndoToast'
import {
  requestOpenSettings,
  requestSelectObject,
} from '../../../FrontEditor/Context'
import { requestOpenCatalog, requestSelectParent } from '../../../selection/actions'
import { defaultCatalogPosition } from '../../../catalog/insertPlace'
import { getBlockActions } from '../../../selection/blockActions'
import {
  canCopyComponent,
  copyToEditorClipboard,
  readEditorClipboardEntry,
} from '../../../clipboard/editorClipboard'
import { pasteComponent, resolvePastePlace } from '../../../clipboard/paste'
import {
  changeSectionColumns,
  getSectionColumnCount,
  SectionColumnCount,
} from '../../../helpers/sectionLayout'

/**
 * Поля ввода, правка текста и окна оставляют себе клавиши (Esc, Ctrl+C/V)
 */
const KEYS_OWNER_SELECTOR =
  'input, textarea, select, [contenteditable=true], [data-redactor--modal], .MuiModal-root'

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
  container = global.window?.document.body,
  parent,
  updateParent,
  active,
  wrapperTitle,
  hovered,
  canEditHTML,
  hasSettings,
}) => {
  const parentOperations = useParentOperations(parent, updateParent)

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

      const buttons = wrapper.querySelector<HTMLElement>(
        '[role=redactor-wrapper-buttons]'
      )

      /**
       * Ярлык и тулбар стоят снаружи рамки, чтобы не закрывать текст и метку
       * «Скрыто»: над рамкой, без места сверху — под ней, у элемента выше
       * экрана — внутри, у видимого верхнего края
       */
      const insets = readCanvasInsets()
      const placement = getChromePlacement({
        top,
        bottom: top + height,
        narrow: false,
        toolbarHeight: buttons ? buttons.offsetHeight : undefined,
        viewportHeight: window.innerHeight,
        insets,
      })

      wrapper.toggleAttribute(
        WRAPPER_TITLE_INSIDE_ATTRIBUTE,
        placement.side === 'inside'
      )
      wrapper.toggleAttribute(
        WRAPPER_TITLE_BELOW_ATTRIBUTE,
        placement.side === 'below'
      )
      wrapper.style.setProperty(
        '--redactor-inside-offset',
        `${placement.insideOffset}px`
      )

      const viewportWidth = document.documentElement.clientWidth

      /**
       * Широкий элемент правее видимой части холста (панель свойств):
       * тулбар у правого края держим в пределах экрана
       */
      if (buttons) {
        const toolbarLeft = Math.max(
          insets.left + 4,
          Math.min(left + width, viewportWidth - insets.right - 4) - buttons.offsetWidth
        )
        const shift = placement.side === 'above'
          ? columnToolbarShift(
              element,
              toolbarLeft,
              toolbarLeft + buttons.offsetWidth,
              top - buttons.offsetHeight - 4,
              viewportWidth - insets.right - 4
            )
          : 0
        buttons.style.left = `${toolbarLeft + shift - left}px`
        buttons.style.right = 'auto'
        const lift = placement.side === 'above' && width <= 2 * buttons.offsetWidth
          ? toolbarLift(element, top, buttons.offsetHeight, insets.top)
          : 0
        buttons.style.bottom = lift ? `calc(100% + ${4 + lift}px)` : ''
      }
      const rightOverflow = left + width - (viewportWidth - insets.right)

      wrapper.style.setProperty(
        '--redactor-toolbar-right',
        `${Math.max(rightOverflow, 0) + 14}px`
      )
    }

    /**
     * Пересчёт не чаще кадра: наблюдатели срабатывают пачками
     */
    let frame = 0

    const scheduleRect = () => {
      if (frame) {
        return
      }

      frame = window.requestAnimationFrame(() => {
        frame = 0
        setRect()
      })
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
    const mutationObserver = new MutationObserver(scheduleRect)

    // Start observing the target node for configured mutations
    mutationObserver.observe(container, config)

    /**
     * Плашка версии, публикация и панели оболочки сдвигают сайт отступами
     * html и меняют размер холста, не трогая содержимое container
     */
    mutationObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style', 'class'],
    })

    const resizeObserver =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(scheduleRect)

    resizeObserver?.observe(element)
    resizeObserver?.observe(document.documentElement)

    if (container !== document.documentElement) {
      resizeObserver?.observe(container)
    }

    window.addEventListener('resize', scheduleRect)

    // true - handle any scrolls, not event window
    window.addEventListener('scroll', setRect, true)

    /**
     * Сдвиг с анимацией: позиция окончательна только после неё
     */
    document.addEventListener('transitionend', scheduleRect, true)

    return () => {
      window.cancelAnimationFrame(frame)
      container.removeChild(wrapper)
      mutationObserver.disconnect()
      resizeObserver?.disconnect()
      window.removeEventListener('resize', scheduleRect)
      window.removeEventListener('scroll', setRect, true)
      document.removeEventListener('transitionend', scheduleRect, true)
    }
  }, [container, element, wrapper])

  /**
   * Каркас сайта (шапку, подвал, точки вывода страницы) из тулбара
   * нельзя ни удалить, ни переставить, ни продублировать
   */
  const selection = { object, updateObject, parentOps: parentOperations }
  const actions = active ? getBlockActions(selection) : undefined
  const structural = isStructuralComponent(object) || !!actions?.pageRoot
  const operationTarget = structural ? null : actions?.target ?? null

  /**
   * Удаление компонента
   */
  const removeObjectHandler = useCallback(
    (event: MouseEvent) => {
      event.stopPropagation()

      if (!actions?.canRemove) return
      const target = operationTarget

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
        message: actions?.isQuestion ? 'Вопрос с ответом удалён' : 'Удалено',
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
    [actions, operationTarget]
  )

  /**
   * Границы перемещения заданы соседями самого блока
   */
  const moveObject = useCallback(
    (event: MouseEvent, delta: -1 | 1) => {
      event.preventDefault()
      event.stopPropagation()

      if (!actions || !(delta === -1 ? actions.canMoveUp : actions.canMoveDown)) return
      const target = actions.target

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
    [object, actions]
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

      const target = operationTarget

      if (!target || target.object.id) {
        return
      }

      const siblings = target.operations.getObject().components
      const components = duplicateBlock(siblings, target.index, actions?.horizontal)

      if (!components) {
        return
      }

      const copy = components[target.index + 1]

      target.operations.setComponents(components)

      requestSelectObject(getSelectionTarget(copy))
    },
    [operationTarget, actions]
  )

  /**
   * Считаем на каждый рендер: соседи меняются без смены object и parent
   */
  const addPosition = active ? defaultCatalogPosition(selection, null) : undefined
  const sectionTarget = active && !!operationTarget && !actions?.isQuestion
    ? resolveTopLevelTarget(object, parentOperations)?.object
    : undefined

  /**
   * null — двигать некуда
   */
  const moveUpLabel = actions?.canMoveUp ? actions.moveUpLabel : null
  const moveDownLabel = actions?.canMoveDown ? actions.moveDownLabel : null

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

  const parentLabel =
    parentBlock && !isBackgroundComponent(parentBlock)
      ? getComponentLabel(parentBlock, ancestors[parentIndex + 1], {
          parentIsRoot: ancestors.length === parentIndex + 2,
        })
      : null
  const parentAction = parentBlock?.component === 'Section' && !ancestors[parentIndex + 1]
    ? 'страницу'
    : getComponentLabelAccusative(parentLabel ?? '')
  const selectParentLabel = parentLabel
    ? `Выбрать ${parentAction === 'блок' ? 'родительский блок' : parentAction}`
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

  /**
   * «Копировать»: текстовый блок копируется с обёрткой, как при дублировании.
   * Общий блок не копируется (копия с тем же id, см. canDuplicate).
   */
  const copyTarget = structural
    ? null
    : operationTarget?.object ?? (parentOperations ? null : object)
  const canCopy = canCopyComponent(copyTarget)

  const copyObject = useCallback(() => {
    if (structural) {
      return
    }

    if (!copyTarget) return
    if (!copyToEditorClipboard(copyTarget, undefined, actions?.horizontal)) {
      showUndoToast({ message: 'Общий блок нельзя копировать', duration: 3000 })
      return
    }

    showUndoToast({
      message: 'Скопировано. Вставить: Ctrl+V или «Ещё» → «Вставить»',
      duration: 3000,
    })
  }, [copyTarget, structural, actions?.horizontal])

  const canPasteHere = !!actions && !actions.pageRoot && (!!operationTarget || structural)
    && !!resolvePastePlace(object, parentOperations)

  const pasteObject = useCallback(() => {
    if (!canPasteHere) return
    const entry = readEditorClipboardEntry()

    if (!entry) {
      showUndoToast({ message: 'Буфер пуст: сначала скопируйте элемент', duration: 3000 })
      return
    }

    const inserted = pasteComponent({
      object,
      updateObject,
      operations: parentOperations,
      component: entry.component,
      column: entry.column,
      actions,
    })

    if (!inserted) {
      showUndoToast({ message: 'Сюда вставить нельзя', duration: 3000 })
      return
    }

    requestSelectObject(getSelectionTarget(inserted))
  }, [actions, canPasteHere, object, parentOperations, updateObject])

  /**
   * Ctrl/Cmd+C и Ctrl/Cmd+V у выделенного элемента, когда фокус не в тексте
   * и на странице не выделен текст (его копирует браузер). По коду клавиши:
   * в русской раскладке key — «с»/«м».
   */
  useEffect(() => {
    if (!active) {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        !(event.ctrlKey || event.metaKey) ||
        event.altKey ||
        event.shiftKey ||
        (event.code !== 'KeyC' && event.code !== 'KeyV')
      ) {
        return
      }

      const target = event.target

      if (target instanceof Element && target.closest(KEYS_OWNER_SELECTOR)) {
        return
      }

      if (event.code === 'KeyC') {
        if (!copyTarget || window.getSelection()?.toString()) {
          return
        }

        event.preventDefault()
        copyObject()
        return
      }

      if (canPasteHere) {
        event.preventDefault()
        pasteObject()
      }
    }

    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [active, canPasteHere, copyObject, copyTarget, pasteObject])

  /**
   * «Раскладка» относится только к выбранной секции
   */
  const layoutColumns = actions?.canChangeLayout
    ? getSectionColumnCount(object)
    : null

  const changeLayout = useCallback(
    (count: SectionColumnCount) => {
      if (!actions?.canChangeLayout || !actions.target || count === layoutColumns) return
      const patch = changeSectionColumns(object, count)
      if (patch.component === 'Section') {
        // Converting a legacy div grid remounts the block. Select its exact replacement.
        const { operations, index } = actions.target
        const components = [...operations.getObject().components]
        const converted = { ...object, ...patch }
        components[index] = converted
        operations.setComponents(components)
        requestSelectObject(converted)
      } else {
        updateObject(object, patch)
      }
    },
    [actions, layoutColumns, object, updateObject]
  )

  const openSettingsHandler = useCallback(
    (event: MouseEvent) => {
      event.preventDefault()
      event.stopPropagation()

      requestOpenSettings(element)
    },
    [element]
  )

  /**
   * «Добавить секцию ниже»: каталог раскладок после секции страницы,
   * где стоит компонент
   */
  const openAddSection = useCallback((event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()

    if (sectionTarget) requestOpenCatalog(getSelectionTarget(sectionTarget), 'after', 'layouts')
  }, [sectionTarget])

  /**
   * Esc выделяет родителя, у корня страницы снимает выделение. Правка
   * текста забирает Esc раньше (useContentEditable2), поля ввода и окна — тоже.
   */
  useEffect(() => {
    if (!active) {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) {
        return
      }

      const target = event.target

      if (
        target instanceof Element &&
        target.closest(KEYS_OWNER_SELECTOR)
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
  }, [active, object, parentOperations])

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
        {active && actions
          ? ReactDOM.createPortal(
              <RedactorComponentWrapperToolbar
                actions={actions}
                addPosition={addPosition}
                addLayout={!!sectionTarget}
                object={object}
                canEditHTML={canEditHTML && !actions.pageRoot && !(
                  actions.accordion && (!actions.isQuestion || actions.target?.object === object)
                )}
                updateObject={updateObject}
                openHtmlEditor={openHtmlEditor}
                removeObjectHandler={removeObjectHandler}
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
                copyHandler={copyTarget ? copyObject : undefined}
                canCopy={canCopy}
                pasteHandler={canPasteHere ? pasteObject : undefined}
                layoutColumns={layoutColumns}
                changeLayout={changeLayout}
              />,
              wrapper
            )
          : null}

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
    actions,
    copyTarget,
    addPosition,
    sectionTarget,
    element,
    htmlEditorOpened,
    object,
    openHtmlEditor,
    parent,
    removeObjectHandler,
    updateObject,
    updateParent,
    wrapper,
    canEditHTML,
    hasSettings,
    openSettingsHandler,
    moveUpLabel,
    moveDownLabel,
    selectParentLabel,
    selectParentHandler,
    moveUpHandler,
    moveDownHandler,
    duplicateHandler,
    canDuplicate,
    copyObject,
    canCopy,
    pasteObject,
    canPasteHere,
    layoutColumns,
    changeLayout,
    openAddSection,
  ])
}
