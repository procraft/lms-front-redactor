import React, {
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { LmsFrontRedactorContext } from '../../../Context'
import { consumeCatalogEdit, requestSelectObject } from '../../../FrontEditor/Context'
import { isEmptyPlaceholderNode } from '../../../helpers/placeholderNode'
import { isTouchInteraction } from '../../../helpers/touch'
import {
  takeTextClick,
  REDACTOR_START_INLINE_EDIT_EVENT,
  RedactorStartInlineEditEventDetail,
} from '../../../selection/inlineEdit'
import { ContentEditorTextToolbar } from '../../../components/ContentEditor/ContentProxy/ContentEditorTextToolbar'
import { nodeChildsToEditorComponentObjectComponents } from '../../../components/ContentEditor/ContentProxy/hooks/useContentEditable/helpers/nodeToEditorComponentObject'
import { getReactFiber } from '../../../helpers/ReactFiber'
import { isPlaceholderText } from '../../../helpers/componentLabel'
import { splitParagraphByBlocks } from '../../../helpers/paragraphBlocks'
import { findComponentInParent } from '../../../helpers/findComponentInParent'
import { RedactorParentContext } from '../../useRedactorRenderComponents/ParentContext'
import { RedactorComponentObject } from '../../../RedactorComponent/interfaces'
import { useContentEditable2Props } from './interfaces'

/**
 * Рекурсивное клонирование ноды с пользовательскими свойствами
 */
function nodeDeepClone(node: ChildNode) {
  /**
   * Делаем клон узла
   */
  const clone = node.cloneNode()

  /**
   * Копируем все пользовательские свойства
   */
  Object.assign(clone, { ...node })

  /**
   * Если есть дочерние элементы, клонируем и их
   */
  if (node.childNodes.length) {
    node.childNodes.forEach((child) => {
      const childClone = nodeDeepClone(child)

      clone.appendChild(childClone)
    })
  }

  return clone
}

function restoreReactChildren(element: HTMLElement, clone: HTMLElement) {
  element.textContent = ''
  while (clone.firstChild) element.appendChild(clone.firstChild)
}

/**
 * Где нажатие не заканчивает правку текста: тулбар блока, окна редактора и
 * всплывающие окна MUI
 */
const EDITING_CHROME_SELECTOR =
  '[data-redactor--wrapper], [data-redactor--modal], .MuiPopover-root, .MuiModal-root'

/** Count the paragraphs up to the caret using the same rules as the actual
 * split. An unfocused editor (e.g. after Tab) inserts after the last line. */
function lineAtCaret(element: HTMLElement, host: RedactorComponentObject, lines: RedactorComponentObject[]) {
  const selection = window.getSelection()
  const focus = selection?.focusNode
  if (!selection || !focus || !element.contains(focus)) return lines[lines.length - 1]

  const prefix = document.createRange()
  prefix.selectNodeContents(element)
  if (focus === element) prefix.setEnd(element, selection.focusOffset)
  else prefix.setEndAfter(focus)
  const { components = [] } = nodeChildsToEditorComponentObjectComponents(prefix.cloneContents())
  const count = splitParagraphByBlocks(host, components)?.length ?? 1
  return lines[Math.max(0, Math.min(count, lines.length) - 1)]
}

/**
 * Редактирование компонентов в режиме инлайн
 */
export const useContentEditable2 = ({
  element,
  active,
  canContentEditable,
  activeSetter,
  object,
  updateObject,
}: useContentEditable2Props) => {
  /**
   * Актуальные пропсы компонента к моменту сохранения текста
   */
  const propsRef = useRef({ object, updateObject })

  propsRef.current = { object, updateObject }

  /**
   * Родитель абзаца: список из тулбара разбивает абзац на несколько узлов
   */
  const parentOperations = useContext(RedactorParentContext)
  const parentOperationsRef = useRef(parentOperations)

  parentOperationsRef.current = parentOperations

  /**
   * Запись набранного текста в модель; есть, пока текст правится и изменён
   */
  const commitRef = useRef<((keepSelection?: boolean) => void) | null>(null)

  /**
   * Узел, в котором идёт правка. Правка привязана к узлу, а не флагом: после
   * записи тег может смениться (абзац стал списком), React создаёт новый узел,
   * и эффекты ниже не должны принять его за начатую правку — иначе они
   * переносят детей нового узла в клон, и список выходит пустым.
   */
  const [editingElement, editingElementSetter] = useState<HTMLElement | null>(
    null
  )
  const contentEditable = !!element && editingElement === element

  const v2 = useContext(LmsFrontRedactorContext)?.shell === 'v2'

  /**
   * Копия ноды нужна, чтобы перед редактированием склонировать исходный объект,
   * чтобы перед сохранением его можно было заменить
   */
  const [elementClone, elementCloneSetter] = useState<
    NonNullable<typeof element> | undefined
  >(undefined)

  /**
   * Узел, с которого снят клон. Если запись сменила тег (абзац стал списком),
   * у компонента уже другой узел: восстанавливать в него детей старого нельзя,
   * иначе новый список останется пустым
   */
  const cloneOwnerRef = useRef<HTMLElement | null>(null)

  /**
   * Флаг того, что контент был изменен и надо обновить стейт редактора
   */
  const [contentEdited, contentEditedSetter] = useState<boolean>(false)
  const observerRef = useRef<MutationObserver | null>(null)

  const pointer = useRef<ReturnType<typeof takeTextClick>>()
  const focusNewParagraph = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!v2 || !active || !canContentEditable || !element || !object) {
      return
    }

    const click = takeTextClick(element)
    if (click || (isEmptyPlaceholderNode(object) && consumeCatalogEdit(object))) {
      pointer.current = click
      focusNewParagraph.current = element
      editingElementSetter(element)
    }
  }, [active, canContentEditable, element, object, v2])

  /**
   * Если элемент активен, то по клику переключаем в режим редактирования
   */
  useEffect(() => {
    if (!element || !active || !canContentEditable) {
      return
    }

    const onClick = (event: MouseEvent) => {
      /**
       * В v2 касание пальцем правку на месте не открывает: текст правится в
       * листе приложения, «Править на месте» вызывает startInlineEdit
       */
      if (v2 && (event.altKey || isTouchInteraction(event))) {
        return
      }

      if (v2 && !element.isContentEditable) {
        pointer.current = { x: event.clientX, y: event.clientY }
        focusNewParagraph.current = element
      }
      editingElementSetter(element)
    }

    const onStartInlineEdit = (event: Event) => {
      const { detail } = event as CustomEvent<RedactorStartInlineEditEventDetail>

      if (detail.element !== element) {
        return
      }

      editingElementSetter(element)

      /**
       * Фокус — когда атрибут contentEditable уже выставлен
       */
      setTimeout(() => element.focus(), 0)
    }

    element.addEventListener('click', onClick)
    document.addEventListener(REDACTOR_START_INLINE_EDIT_EVENT, onStartInlineEdit)

    return () => {
      element.removeEventListener('click', onClick)
      document.removeEventListener(
        REDACTOR_START_INLINE_EDIT_EVENT,
        onStartInlineEdit
      )

      /**
       * Выключаем режим редактирования
       */
      editingElementSetter(null)
    }
  }, [active, canContentEditable, element, v2])

  /**
   * v2: Esc заканчивает правку текста, выделение остаётся на элементе.
   * Следующий Esc (обёртка компонента) выделяет родителя.
   */
  useEffect(() => {
    if (!element || !contentEditable || !v2) {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return
      }

      event.preventDefault()
      event.stopPropagation()

      commitRef.current?.()
      editingElementSetter(null)
      element.blur()
    }

    element.addEventListener('keydown', onKeyDown)

    return () => {
      element.removeEventListener('keydown', onKeyDown)
    }
  }, [contentEditable, element, v2])

  /**
   * Клонируем элемент в начале редактирования
   */
  useEffect(() => {
    if (!element || !contentEditable) {
      return
    }

    /**
     * Делаем клон текущего элемента.
     */
    const clone = element.cloneNode()

    if (clone instanceof HTMLElement) {
      /**
       * Делаем клоны всех дочерних элементов и заменяем ими оригинальные.
       * А оригинальные перекидываем в клон
       */
      element.childNodes.forEach((child) => {
        const childClone = nodeDeepClone(child)

        /**
         * Заменяем оригинальный узел клоном.
         * В результат попадает оригинальный узел.
         */
        element.replaceChild(childClone, child)

        /**
         * Закидываем оригинальный узел в клон
         */
        clone.appendChild(child)
      })

      /**
       * Устанавливаем наш клон в стейт
       */
      cloneOwnerRef.current = element
      elementCloneSetter(clone)

      return () => {
        // A dirty edit restores React's nodes in commit before updating the
        // model. A clean exit must return them too, or the next edit updates
        // detached nodes and leaves a stale copy of the text on screen.
        if (!commitRef.current && clone.hasChildNodes()) {
          restoreReactChildren(element, clone)
        }
      }
    }
  }, [contentEditable, element])

  /**
   * Навешиваем обсервер на изменение контента
   */
  useEffect(() => {
    /**
     * Если изменения появились, обсервер нам больше не нужен
     */
    if (!element || !contentEditable) {
      return
    }

    const config: MutationObserverInit = {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
    }

    /**
     * Навешиваем обсервер, который следит за изменениями,
     * и если они возникли, то устанавливается флаг.
     */
    const observer = new MutationObserver((event) => {
      /**
       * Не реагируем на изменение атрибута редактирования,
       * иначе мы только переключились в редактирование, у нас еще ничего
       * не изменилось, но уже есть флаг того, что что-то поменялось.
       */
      // Only the children are serialized. Focus, selection and layout may
      // change multiple editor attributes of the editable host at once.
      if (event.every(record => record.type === 'attributes' && record.target === element)) {
        return
      }

      contentEditedSetter(true)
    })

    observer.observe(element, config)
    observerRef.current = observer

    return () => {
      observer.disconnect()
    }
  }, [active, contentEditable, element])

  /**
   * Если вышли из режима редактирования,
   * то сохраняем контент, если он был измен.
   */
  useEffect(() => {
    if (!element || !contentEditable) {
      return
    }

    element.setAttribute('contentEditable', 'true')

    if (focusNewParagraph.current === element) {
      focusNewParagraph.current = null
      element.focus({ preventScroll: true })
      const selection = window.getSelection()
      const click = pointer.current
      pointer.current = undefined
      // Resolve against the editable clone, never against detached React nodes.
      const doc = document as Document & {
        caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null
      }
      const caret = click && doc.caretPositionFromPoint?.(click.x, click.y)
      const range = click && !caret && document.caretRangeFromPoint?.(click.x, click.y)
      if (caret && element.contains(caret.offsetNode)) {
        selection?.collapse(caret.offsetNode, caret.offset)
      } else if (range && element.contains(range.startContainer)) {
        selection?.collapse(range.startContainer, range.startOffset)
      } else {
        selection?.collapse(element, 0)
      }
    }

    /**
     * Текст-заготовку из каталога выделяем целиком, чтобы его не стирать руками.
     * После текущего клика: браузер ставит курсор по клику позже этого эффекта.
     */
    const timer = isPlaceholderText(element.textContent)
      ? setTimeout(() => {
          const selection = window.getSelection()

          if (!selection || !isPlaceholderText(element.textContent)) {
            return
          }

          const range = document.createRange()

          range.selectNodeContents(element)
          selection.removeAllRanges()
          selection.addRange(range)
        }, 0)
      : undefined

    return () => {
      clearTimeout(timer)
      element.removeAttribute('contentEditable')
    }
  }, [contentEditable, element])

  /**
   * Нажатие мимо текста на странице или в панели редактора («Сохранить»,
   * «Страницы») заканчивает правку: иначе набранный текст остаётся только в DOM
   * и в сохранение не попадает. Тулбар блока и окна редактора (форматирование,
   * каталог, ссылка) правку не прерывают.
   */
  useEffect(() => {
    if (!element || !contentEditable) {
      return
    }

    const finishEditing = (event: Event) => {
      const target = event.target

      if (!(target instanceof Element) || element.contains(target)) {
        return
      }

      // Keep the selection that owns the inspector. Clearing it on mousedown
      // unmounts its controls before click and loses the catalog insertion point.
      if (v2 && target.closest('[data-redactor-properties]')) {
        commitRef.current?.(true)
        editingElementSetter(null)
        return
      }

      if (event.type === 'focusin' || target.closest(EDITING_CHROME_SELECTOR)) {
        return
      }

      /**
       * Сразу, а не в отложенной очистке эффекта: обработчик «Сохранить»
       * сработает на этом же нажатии и должен увидеть уже дописанный текст.
       */
      commitRef.current?.()
      activeSetter(false)
    }

    document.addEventListener('mousedown', finishEditing, true)
    if (v2) document.addEventListener('focusin', finishEditing, true)

    return () => {
      document.removeEventListener('mousedown', finishEditing, true)
      document.removeEventListener('focusin', finishEditing, true)
    }
  }, [activeSetter, contentEditable, element, v2])

  /**
   * С первой правкой текста помечаем страницу изменённой, не дожидаясь конца
   * правки: кнопка «Сохранить» включается сразу, а нажатие на неё (обработчик
   * выше) дописывает набранный текст в модель.
   */
  useEffect(() => {
    if (!contentEdited) {
      return
    }

    const { object: currentObject, updateObject: currentUpdateObject } =
      propsRef.current

    if (currentObject && currentUpdateObject) {
      currentUpdateObject(currentObject, {})
    }
  }, [contentEdited])

  /**
   * Сохранение измененного контента
   */
  useEffect(() => {
    if (!element || !contentEdited || !active || !elementClone) {
      return
    }

    if (cloneOwnerRef.current !== element) {
      return
    }

    const commit = (keepSelection = false) => {
      commitRef.current = null
      // Every commit ends the edit. Restoring React's nodes below is not a new
      // edit: otherwise the flag stays set and the next edit does not mark the
      // page as changed until it is finished.
      observerRef.current?.disconnect()

      const reactFiber = getReactFiber(element)

      const currentObject =
        propsRef.current.object ?? reactFiber?.return?.pendingProps?.object
      const currentUpdateObject =
        propsRef.current.updateObject ??
        reactFiber?.return?.pendingProps?.updateObject

      {
        if (currentObject && currentUpdateObject) {
          /**
           * Формируем конечную JSON-модель дочерних элементов
           */
          const { components } =
            nodeChildsToEditorComponentObjectComponents(element)
          const split = splitParagraphByBlocks(currentObject, components ?? [])
          const selectedLine = keepSelection && split && split.length > 1
            ? lineAtCaret(element, currentObject, split)
            : null

          /**
           * Восстанавливаем изначальное состояние узла из клона.
           * Это обязательно надо делать, так как после передачи
           * нового состояния в реакт, тот пытается перерисовать свои узлы,
           * и если не находт какой-либо, то разваливается с ошибкой.
           * А новые узлы, созданные не им, игнорирует.
           * Поэтому мы восстанавливаем полностью исходный узел, чтобы реакт его перерисовал
           * полностью в соответствии с новым состоянием.
           */

          restoreReactChildren(element, elementClone)

          if (!split) {
            currentUpdateObject(currentObject, {
              components,
            })
          } else if (split.length <= 1) {
            currentUpdateObject(
              currentObject,
              split[0] ?? { components: [] }
            )
          } else {
            const operations = parentOperationsRef.current
            const siblings = operations?.getObject().components
            const index = siblings
              ? findComponentInParent([...siblings], currentObject, {
                  silent: true,
                })
              : undefined

            if (operations && siblings && index !== undefined) {
              const next = [...siblings]

              next.splice(index, 1, ...split)
              if (selectedLine && selectedLine !== split[0]) requestSelectObject(selectedLine)
              operations.setComponents(next)
            } else {
              /**
               * Без родителя абзац становится div с теми же строками
               */
              currentUpdateObject(currentObject, {
                props: { ...currentObject.props, tag: 'div' },
                components,
              })
            }
          }
        }
      }

      elementCloneSetter(undefined)
      contentEditedSetter(false)
    }

    commitRef.current = commit

    return () => {
      if (commitRef.current === commit) {
        commit()
      }
    }
  }, [contentEdited, element, active, elementClone])

  const toolbar = useMemo(() => {
    return (
      <>
        {contentEditable && element ? (
          <ContentEditorTextToolbar
            activeSetter={activeSetter}
            // TODO Fix types
            contentEditableContainer={element}
          />
        ) : null}
      </>
    )
  }, [activeSetter, contentEditable, element])

  return toolbar
}
