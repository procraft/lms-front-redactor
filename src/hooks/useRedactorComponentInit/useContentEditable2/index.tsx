import React, {
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { LmsFrontRedactorContext } from '../../../Context'
import { isTouchInteraction } from '../../../helpers/touch'
import {
  REDACTOR_START_INLINE_EDIT_EVENT,
  RedactorStartInlineEditEventDetail,
} from '../../../selection/inlineEdit'
import { ContentEditorTextToolbar } from '../../../components/ContentEditor/ContentProxy/ContentEditorTextToolbar'
import { nodeChildsToEditorComponentObjectComponents } from '../../../components/ContentEditor/ContentProxy/hooks/useContentEditable/helpers/nodeToEditorComponentObject'
import { getReactFiber } from '../../../helpers/ReactFiber'
import { isPlaceholderText } from '../../../helpers/componentLabel'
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

/**
 * Где нажатие не заканчивает правку текста: тулбар блока, окна редактора и
 * всплывающие окна MUI
 */
const EDITING_CHROME_SELECTOR =
  '[data-redactor--wrapper], [data-redactor--modal], .MuiPopover-root, .MuiModal-root'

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
   * Запись набранного текста в модель; есть, пока текст правится и изменён
   */
  const commitRef = useRef<(() => void) | null>(null)

  const [contentEditable, contentEditableSetter] = useState<boolean>(false)

  const v2 = useContext(LmsFrontRedactorContext)?.shell === 'v2'

  /**
   * Копия ноды нужна, чтобы перед редактированием склонировать исходный объект,
   * чтобы перед сохранением его можно было заменить
   */
  const [elementClone, elementCloneSetter] = useState<
    NonNullable<typeof element> | undefined
  >(undefined)

  /**
   * Флаг того, что контент был изменен и надо обновить стейт редактора
   */
  const [contentEdited, contentEditedSetter] = useState<boolean>(false)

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
      if (v2 && isTouchInteraction(event)) {
        return
      }

      contentEditableSetter(true)
    }

    const onStartInlineEdit = (event: Event) => {
      const { detail } = event as CustomEvent<RedactorStartInlineEditEventDetail>

      if (detail.element !== element) {
        return
      }

      contentEditableSetter(true)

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
      contentEditableSetter(false)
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
      contentEditableSetter(false)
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
      elementCloneSetter(clone)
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
      if (
        event.length === 1 &&
        event[0].type === 'attributes' &&
        event[0].attributeName === 'contenteditable'
      ) {
        return
      }

      contentEditedSetter(true)
    })

    observer.observe(element, config)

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

    const onMouseDown = (event: MouseEvent) => {
      const target = event.target

      if (!(target instanceof Element) || element.contains(target)) {
        return
      }

      if (target.closest(EDITING_CHROME_SELECTOR)) {
        return
      }

      /**
       * Сразу, а не в отложенной очистке эффекта: обработчик «Сохранить»
       * сработает на этом же нажатии и должен увидеть уже дописанный текст.
       */
      commitRef.current?.()
      activeSetter(false)
    }

    document.addEventListener('mousedown', onMouseDown, true)

    return () => {
      document.removeEventListener('mousedown', onMouseDown, true)
    }
  }, [activeSetter, contentEditable, element])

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

    const commit = () => {
      commitRef.current = null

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

          /**
           * Восстанавливаем изначальное состояние узла из клона.
           * Это обязательно надо делать, так как после передачи
           * нового состояния в реакт, тот пытается перерисовать свои узлы,
           * и если не находт какой-либо, то разваливается с ошибкой.
           * А новые узлы, созданные не им, игнорирует.
           * Поэтому мы восстанавливаем полностью исходный узел, чтобы реакт его перерисовал
           * полностью в соответствии с новым состоянием.
           */

          /**
           * Удаляем весь внутренний контент
           */
          element.innerHTML = ''

          while (elementClone.childNodes.length > 0) {
            const node = elementClone.firstChild

            if (node === null) {
              break
            }

            element.appendChild(node)
          }

          /**
           * Обновляем контент объекта
           */
          currentUpdateObject(currentObject, {
            components,
          })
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
