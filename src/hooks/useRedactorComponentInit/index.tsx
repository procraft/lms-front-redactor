import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { LmsFrontRedactorContext } from '../../Context'
import {
  RedactorComponentActiveEvent,
  RedactorComponentActiveEventDetail,
  RedactorComponentHoveredEvent,
  RedactorComponentHoveredEventDetail,
  RedactorComponentSelectObjectEvent,
  REDACTOR_SELECT_OBJECT_EVENT,
  consumePendingSelectObject,
  consumeCatalogEdit,
  requestSelectObject,
  // RedactorComponentClickEvent,
  // RedactorComponentClickEventDetail,
} from '../../FrontEditor/Context'
import {
  REDACTOR_INDEX_ATTRIBUTE,
  redactor2ComponentAttributes,
  // redactor2ComponentClasses,
} from '../../styles'
import {
  ComponentWrapperProps,
  useRedactorComponentInitProps,
  RedactorHtmlElement,
} from './interfaces'
import {
  getSelectionTarget,
  isBackgroundComponent,
  isSoleChildWrapper,
  shouldPassSelectionToParent,
} from '../../helpers/componentsTree'
import { markTextClick } from '../../selection/inlineEdit'
import { isTouchInteraction } from '../../helpers/touch'
import { scrollIntoViewIfNeeded } from '../../helpers/scrollIntoView'
import { useParentOperationsValue } from '../useRedactorRenderComponents/ParentContext'
import { editorSelectionStore } from '../../selection/store'
import {
  getComponentKind,
  getComponentLabel,
} from '../../helpers/componentLabel'

/**
 * Выделенный сейчас элемент. Нужен обработчикам клика предков: клик внутри
 * выделенного элемента не должен переводить выделение на его родителя.
 */
let currentActiveElement: HTMLElement | null = null

/**
 * Инициализируем редактор-компонент
 */
// const useRedactorComponentInit = <El extends HTMLElement = HTMLElement>({
const useRedactorComponentInit = ({
  object,
  updateObject,
  wrapperContainer,
  parent,
  updateParent,
  element,
  active,
  activeSetter,
  hoverable,
  canEditHTML,
  wrapperTitle,
  isDirty,
  updateTemplate,
  allowChildComponents,
  hasSettings,
}: useRedactorComponentInitProps): ComponentWrapperProps => {
  const context = useContext(LmsFrontRedactorContext)

  const background = isBackgroundComponent(object)

  const v2 = context?.shell === 'v2'

  /**
   * Наведена мышка
   */
  const [hovered, hoveredSetter] = useState(false)

  useEffect(() => {
    if (!element || !context?.inEditMode) {
      return
    }

    const hoveredEvent = new CustomEvent<RedactorComponentHoveredEventDetail>(
      'redactorComponentHovered',
      {
        detail: {
          element,
          hovered,
        },
      }
    )

    global.document.dispatchEvent(hoveredEvent)
  }, [context?.inEditMode, element, hovered])

  useEffect(() => {
    if (!element || !context?.inEditMode) {
      return
    }

    /**
     * Коллбэк на смену указанного элемента
     */

    const onHovered = (event: RedactorComponentHoveredEvent) => {
      if (event.detail.element === element) {
        //
        // if (event.detail.hovered) {
        //   // const el = event.currentTarget as El
        //   // el.classList.add(redactor2ComponentClasses.hovered)
        //   const attr = document.createAttribute(
        //     redactor2ComponentAttributes.hovered
        //   )
        //   attr.value = 'true'
        //   element.attributes.setNamedItem(attr)
        // } else {
        //   element.removeAttribute(redactor2ComponentAttributes.hovered)
        // }
      } else {
        if (event.detail.hovered) {
          hoveredSetter(false)
        }
      }
      // else if(active) {
      //   activeSetter(false)
      // }
    }

    global.document.addEventListener('redactorComponentHovered', onHovered)

    return () => {
      global.document.removeEventListener('redactorComponentHovered', onHovered)
    }
  }, [context?.inEditMode, element])

  /**
   * Подпись наведения не залипает: снимаем её, когда курсор ушёл с элемента
   * (кроме перехода на его же кнопки в обёртке) и когда выделен другой элемент
   */
  useEffect(() => {
    if (!element || !context?.inEditMode || !hovered) {
      return
    }

    const wrapper = (element as RedactorHtmlElement).redactorComponentWrapper

    const isOwnChrome = (target: EventTarget | null) =>
      target instanceof Node &&
      (element.contains(target) || !!wrapper?.contains(target))

    const onLeave = (event: MouseEvent) => {
      if (!isOwnChrome(event.relatedTarget)) {
        hoveredSetter(false)
      }
    }

    const onActive = (event: Event) => {
      const { detail } = event as CustomEvent<RedactorComponentActiveEventDetail>

      if (detail?.element !== element) {
        hoveredSetter(false)
      }
    }

    element.addEventListener('mouseleave', onLeave)
    wrapper?.addEventListener('mouseout', onLeave)
    global.document.addEventListener('redactorComponentActive', onActive)

    return () => {
      element.removeEventListener('mouseleave', onLeave)
      wrapper?.removeEventListener('mouseout', onLeave)
      global.document.removeEventListener('redactorComponentActive', onActive)
    }
  }, [context?.inEditMode, element, hovered])

  /**
   * Здесь сбрасываем все возможные артифакты,
   * которые могут остаться после работы компонента.
   */
  useEffect(() => {
    if (!element || !context?.inEditMode) {
      return
    }

    /**
     * Если стал активным, выкидваем событие
     */
    if (active) {
      currentActiveElement = element

      // create and dispatch the event
      const activeEvent = new CustomEvent<RedactorComponentActiveEventDetail>(
        'redactorComponentActive',
        {
          detail: {
            element,
          },
        }
      )

      global.document.dispatchEvent(activeEvent)
    }

    return () => {
      if (active && currentActiveElement === element) {
        currentActiveElement = null
      }

      /**
       * active устанавливается только по клику на элемент и пока никак не сбрасывается,
       * поэтому если не сбросить, останутся элементы управления в документе.
       */
      if (active) {
        activeSetter(false)
      }
    }
  }, [active, activeSetter, context?.inEditMode, element])

  const parentOps = useParentOperationsValue(parent, updateParent)

  /**
   * Снимок выделения для оболочки v2. Снимаем только свой снимок: компонент,
   * потерявший активность после соседа, не стирает его выделение.
   */
  useEffect(() => {
    if (!element || !context?.inEditMode || !active) {
      return
    }

    return () => {
      editorSelectionStore.clear(element)
    }
  }, [active, context?.inEditMode, element])

  /**
   * Публикуем выделение и обновляем его, когда приходит новый object
   * (после updateObject) или меняется родитель
   */
  useEffect(() => {
    if (!element || !context?.inEditMode || !active) {
      return
    }

    editorSelectionStore.set({
      element,
      object,
      updateObject,
      parentOps,
      kind: getComponentKind(object),
      /**
       * Как заголовок обёртки (RedactorComponentWrapper)
       */
      label:
        wrapperTitle ||
        getComponentLabel(object, parent ?? parentOps?.getObject(), {
          parentIsRoot: !!parentOps && !parentOps.parent,
        }),
    })
  }, [
    active,
    context?.inEditMode,
    element,
    object,
    parent,
    parentOps,
    updateObject,
    wrapperTitle,
  ])

  const objectRef = useRef(object)

  objectRef.current = object
  const updateRef = useRef(updateObject)
  updateRef.current = updateObject

  // A loaded, moved or duplicated image should never open the file picker.
  useEffect(() => {
    if (!v2 || !context?.inEditMode || !context.pickFile || !active || !element ||
        object.props?.tag !== 'img' || object.props.src || !consumeCatalogEdit(object)) {
      return
    }

    context.pickFile({ accept: 'image', current: object.props.src }).then((src) => {
      if (src && element.isConnected && objectRef.current === object) {
        updateRef.current(object, { props: { ...object.props, src } })
      }
    })
  }, [active, context, element, object, v2])

  /**
   * Выделение по объекту: после перестановки, дублирования и вставки.
   * Просьбу забирает компонент, который выведен с этим объектом: сразу после
   * рендера (эффект ниже) или по событию, если объект у него уже был.
   */
  const selectByRequest = useCallback(() => {
    if (!element) {
      return
    }

    activeSetter(true)

    scrollIntoViewIfNeeded(element)
  }, [activeSetter, element])

  useEffect(() => {
    if (!element || !context?.inEditMode) {
      return
    }

    if (consumePendingSelectObject(object)) {
      selectByRequest()
    }
  }, [context?.inEditMode, element, object, selectByRequest])

  useEffect(() => {
    if (!element || !context?.inEditMode) {
      return
    }

    const onSelectObject = (event: Event) => {
      const { object } = (event as RedactorComponentSelectObjectEvent).detail

      if (object !== objectRef.current && (!object.id || object.id !== objectRef.current.id)) {
        return
      }

      if (consumePendingSelectObject(object)) {
        selectByRequest()
      }
    }

    global.document.addEventListener(
      REDACTOR_SELECT_OBJECT_EVENT,
      onSelectObject
    )

    return () => {
      global.document.removeEventListener(
        REDACTOR_SELECT_OBJECT_EVENT,
        onSelectObject
      )
    }
  }, [context?.inEditMode, element, selectByRequest])

  /**
   * По клику делаем компонент активным.
   * Слушаем клик всегда, а не только пока компонент под курсором: событие
   * mouseover приходит не всегда (элемент пересоздан под неподвижным курсором
   * после правки текста), и тогда клик уходил к предку, который остался
   * «наведённым», — выделялась вся общая часть сайта. Клик всплывает от самого
   * внутреннего компонента, он его и забирает.
   */
  useEffect(() => {
    if (!element || !context?.inEditMode || active) {
      return
    }

    const onClick = (event: MouseEvent) => {
      /**
       * Клик внутри уже выделенного потомка (правка текста, кнопки внутри него)
       * не трогаем: выделение остаётся на потомке
       */
      if (
        currentActiveElement &&
        currentActiveElement !== element &&
        event.target instanceof Node &&
        element.contains(currentActiveElement) &&
        currentActiveElement.contains(event.target)
      ) {
        return
      }

      /**
       * v2: первый клик выбирает смысловой элемент. Строчное оформление внутри
       * текста отдаёт клик родителю, обёртка текстового блока — своему
       * элементу. С Alt выделяется самый глубокий узел, как раньше.
       */
      if (v2 && !event.altKey) {
        if (
          shouldPassSelectionToParent(
            objectRef.current,
            parent ?? parentOps?.getObject()
          )
        ) {
          return
        }

        if (isSoleChildWrapper(objectRef.current)) {
          event.stopPropagation()
          event.preventDefault()

          requestSelectObject(getSelectionTarget(objectRef.current))
          return
        }
      }

      event.stopPropagation()
      event.preventDefault()

      /**
       * Клик по фону сайта (промежуток между блоками) снимает выделение
       */
      if (background && !event.altKey) {
        global.document.dispatchEvent(
          new CustomEvent<RedactorComponentActiveEventDetail>(
            'redactorComponentActive',
            { detail: { element: global.document.body } }
          )
        )
        return
      }

      /**
       * v2 на касании: без рамки наведения, сразу выделение
       */
      if (!(v2 && isTouchInteraction(event))) {
        hoveredSetter(true)
        if (
          v2 && !event.altKey && objectRef.current.component === 'HtmlTag' &&
          (getComponentKind(objectRef.current) === 'text' || objectRef.current.props.tag === 'li') &&
          objectRef.current.props.role !== 'text-block-widget'
        ) {
          markTextClick(element, event)
        }
      }

      activeSetter(true)
    }

    element.addEventListener('click', onClick)

    return () => {
      element.removeEventListener('click', onClick)
    }
  }, [
    active,
    activeSetter,
    background,
    context?.inEditMode,
    element,
    parent,
    parentOps,
    v2,
  ])

  /**
   * Глобальные обработчики, когда компонент активный
   */
  useEffect(() => {
    if (!element || !context?.inEditMode || !active) {
      return
    }

    /**
     * Коллбэк на смену активного элемента
     */

    const onActive = (event: RedactorComponentActiveEvent) => {
      /**
       * Если это не текущий элемент, снимаем активность
       */
      if (event.detail.element !== element) {
        activeSetter(false)
      }
      // else if(active) {
      //   activeSetter(false)
      // }
    }

    global.document.addEventListener('redactorComponentActive', onActive)

    return () => {
      global.document.removeEventListener('redactorComponentActive', onActive)
    }
  }, [active, activeSetter, context?.inEditMode, element])
  // useEffect(() => {
  //   if (!element || !context?.inEditMode) {
  //     return
  //   }

  //   /**
  //    * Коллбэк на смену активного элемента
  //    */

  //   const onCat = (event: RedactorComponentClickEvent) => {
  //     console.log(
  //       'onCat event',
  //       // event,
  //       // event.defaultPrevented,
  //       event.detail.element
  //     )
  //     // console.log('onCat this', this)

  //     /**
  //      * Если это текущий элемент, выставляем активность
  //      */
  //     if (event.detail.element === element) {
  //       activeSetter(true)
  //     }
  //     else if(active) {
  //       activeSetter(false)
  //     }
  //   }

  //   global.document.addEventListener('redactorComponentClick', onCat)

  //   return () => {
  //     global.document.removeEventListener('redactorComponentClick', onCat)
  //   }
  // }, [active, context?.inEditMode, element])

  /**
   * Здесь навешиваем различные ивенты
   */
  useEffect(() => {
    if (!element || !context?.inEditMode) {
      return
    }

    const onMouseOver = (event: MouseEvent) => {
      // console.log('onMouseOver event', event);
      // console.log('onMouseOver event.target', event.target);
      // console.log('onMouseOver event.currentTarget', event.currentTarget);

      /**
       * Нельзя проверять на соответствие наведенному элементу,
       * так как важно улавливать на любой вложенности вглубь.
       */
      // if (
      //   event.target === event.currentTarget &&
      //   event.currentTarget instanceof HTMLElement
      // ) {

      /**
       * Если элементу задан hoverable,
       * то ему в любом случае можно перехватывать это событие.
       * Так же с зажатой клавишей Alt подсвечиваются все элементы.
       * Если элемент уже active, то тоже перехватываем событие,
       * потому что иначе у нас возникает проблема, когда нашел и выделил элемент
       * с использованием клавиши Alt, потом отпустил Alt
       * и затем кликнул в любой внутренний элемент, а так как элемент
       * не hoverable, то событие уходит дальше и активность уходит в родительский элемент.
       */
      if (background && !event.altKey && !active) {
        /**
         * Фон сайта без Alt не подсвечиваем, но наведение с прежнего блока снимаем
         */
        event.stopPropagation()
        hoveredSetter(false)
        global.document.dispatchEvent(
          new CustomEvent<RedactorComponentHoveredEventDetail>(
            'redactorComponentHovered',
            { detail: { element: global.document.body, hovered: true } }
          )
        )
        return
      }

      if (hoverable || event.altKey || active) {
        event.stopPropagation()

        /**
         * v2 на устройстве без наведения рамку наведения не показываем:
         * браузер шлёт mouseover и на касание
         */
        if (v2 && isTouchInteraction(event)) {
          return
        }

        hoveredSetter(true)
      }

      // }
    }

    // TODO Сейчас не получается использователь это событие,
    // так как снимается активность при наведении на вспомогающие кнопки
    // const onMouseLeave = (event: MouseEvent) => {

    //   console.log('onMouseLeave', event)

    //   // if (
    //   //   event.target === event.currentTarget &&
    //   //   event.currentTarget instanceof HTMLElement
    //   // ) {
    //   event.stopPropagation()
    //   hoveredSetter(false)
    //   // }
    // }

    /**
     * Add events
     */
    element.addEventListener('mouseover', onMouseOver)
    // element.addEventListener('mouseenter', onMouseOver)
    // element.addEventListener('mouseleave', onMouseLeave)

    return () => {
      /**
       * Remove events
       */
      element.removeEventListener('mouseover', onMouseOver)
      // element.removeEventListener('mouseleave', onMouseLeave)
    }
  }, [context?.inEditMode, element, hoverable, active, background, v2])

  /**
   * Обновление текущуего объекта компонента.
   * При этом мы должны учитывать, что обновленный объект мы должны передать в обновление родителя.
   * Мы сейчас не будем учитывать черновики. Все изменения идут в родителя, если он есть.
   * Надо решить как лучше: передавать сюда родителя, или просто функцию типа updateParent.
   * По идее, updateParent нужен, так как по сути обновление будет в родителе.
   * Но и сам parent тоже нужен, чтобы всякие свойства его читать. Хотя это можно и через DOM сделать.
   * Еще раз: сдесь мы отслеживаем текущий объект. Получив обновленные данные, мы должны их как-то зафиксировать.
   * Так как свойство object приходит к нам извне, то и апдейтер тоже, по идее, должен приходить извне.
   * То есть кто дает данные, тот и дает апдейтер.
   * С другой стороны, логика апдейта нужна в каждом прототипе компонента. То есть компонентов много,
   * а логика у них должна быть единая. Значит правильно все-таки вынести метод апдейтера в компоненты-вызыватели.
   */
  // const updateCurrentObject: useRedactorComponentInitProps["updateObject"] = useCallback((current, data) => {

  //   console.log('useRedactorComponentInit updateCurrentObject current', current);
  //   console.log('useRedactorComponentInit updateCurrentObject data', data);

  // }, []);

  const closeEditor = useCallback(
    (event: MouseEvent) => {
      event.stopPropagation()
      activeSetter(false)
    },
    [activeSetter]
  )

  /**
   * Выводит обертку управления компонентом
   */
  const wrapperContent = useMemo(() => {
    if (!element) {
      return
    }

    if (isDirty) {
      // Show anyway if isDirty
    } else if (!active && !hovered) {
      return
    }

    /**
     * Обёртка приходит с редакторским хромом; пока его нет, управления нет
     */
    const ComponentWrapper = context?.editorChrome?.ComponentWrapper

    if (!ComponentWrapper) {
      return
    }

    return (
      <ComponentWrapper
        element={element}
        updateObject={updateObject}
        object={object}
        closeEditor={closeEditor}
        container={wrapperContainer}
        parent={parent}
        updateParent={updateParent}
        active={active}
        hovered={hovered}
        canEditHTML={canEditHTML}
        wrapperTitle={wrapperTitle}
        isDirty={isDirty}
        updateTemplate={updateTemplate}
        allowChildComponents={allowChildComponents}
        hasSettings={hasSettings}
      />
    )
  }, [
    element,
    active,
    hovered,
    updateObject,
    object,
    closeEditor,
    wrapperContainer,
    parent,
    updateParent,
    canEditHTML,
    wrapperTitle,
    isDirty,
    updateTemplate,
    allowChildComponents,
    hasSettings,
    context?.editorChrome,
  ])

  /**
   * Индекс в родителе — только в правке: разметка посетителя не меняется.
   * Сохранённый блок приходит другим объектом, его ищем по id.
   */
  const indexInParent = useMemo(() => {
    if (!context?.inEditMode || !parent) {
      return undefined
    }

    let index = parent.components.indexOf(object)

    if (index === -1 && object.id) {
      index = parent.components.findIndex((n) => n.id === object.id)
    }

    return index === -1 ? undefined : String(index)
  }, [context?.inEditMode, object, parent])

  return useMemo(() => {
    // const className = []

    // if (context?.inEditMode) {
    //   className.push(redactor2ComponentClasses.component)
    // }

    // if (active) {
    //   className.push('active')
    // }

    // if (active) {
    //   className.push(redactor2ComponentClasses.active)
    // }

    const props: ComponentWrapperProps = {
      // ref,
      // className: className.length ? className.join(' ') : undefined,
      // active,
      wrapperContent,
      // [redactor2ComponentAttributes.component]: "true",
      [redactor2ComponentAttributes.component]: context?.inEditMode
        ? 'true'
        : undefined,
      [redactor2ComponentAttributes.active]: active ? 'true' : undefined,
      // [redactor2ComponentAttributes.hovered]: context?.inEditMode ? "true" : undefined,
      // "data-redactor--redactor-component": "true",
      hovered,

      showHiddenTags: context?.showHiddenTags ?? false,

      [REDACTOR_INDEX_ATTRIBUTE]: indexInParent,
    }

    // if (context?.inEditMode) {
    //   props[redactor2ComponentAttributes.component] = 'true';
    // }

    return props
  }, [
    wrapperContent,
    context?.inEditMode,
    context?.showHiddenTags,
    active,
    hovered,
    indexInParent,
  ])
}

export default useRedactorComponentInit
