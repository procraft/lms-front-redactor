import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import useRedactorComponentInit from '../../hooks/useRedactorComponentInit'
import { useRedactorComponentRef } from '../../hooks/useRedactorComponentRef'
import useRedactorRenderComponents from '../../hooks/useRedactorRenderComponents'
import { RedactorComponent } from '../../RedactorComponent/interfaces'
// import { AddWidgetButton } from '../../ui/AddWidgetButton'
import { AddWidgetModal } from '../../ui/AddWidgetButton/AddWidgetModal'
import { EDITOR_ONLY_ATTRIBUTE } from '../../styles'
import { SectionEmptyPlaceholderStyled, SectionStyled } from './styles'
import { LmsFrontRedactorContext } from '../../Context'

/**
 * @deprecated
 */
export const Section: RedactorComponent = ({
  object,
  updateObject,
  inEditMode,
  wrapperContainer,
  parent,
  updateParent,
  isDirty,
  updateTemplate,
  tagsDisabled,
  ...other
}) => {
  const { ref, element, active, activeSetter } =
    useRedactorComponentRef<HTMLDivElement>()

  const editorChrome = useContext(LmsFrontRedactorContext)?.editorChrome

  const {
    wrapperContent,
    // hovered: _hovered,
    ...otherInitProps
  } = useRedactorComponentInit({
    object,
    updateObject,
    wrapperContainer,
    parent,
    updateParent,
    element,
    active,
    activeSetter,
    hoverable: true,
    canEditHTML: true,
    isDirty,
    updateTemplate,
    allowChildComponents: true,
  })

  const childrenContent = useRedactorRenderComponents({
    object,
    updateObject,
    inEditMode,
    wrapperContainer,
    tagsDisabled,
  })

  /**
   * Пустая секция или колонка в редакторе показывает кнопку «Добавить элемент»
   * во всю свою площадь. Клик слушаем на самом элементе секции: обработчик
   * выделения (useRedactorComponentInit) останавливает всплытие, и до onClick
   * React событие не доходит.
   */
  const isEmpty = inEditMode && !object.components.length

  const [catalogOpened, catalogOpenedSetter] = useState(false)

  const closeCatalog = useCallback(() => catalogOpenedSetter(false), [])

  useEffect(() => {
    if (!element || !isEmpty) {
      return
    }

    const onClick = () => catalogOpenedSetter(true)

    element.addEventListener('click', onClick)

    return () => {
      element.removeEventListener('click', onClick)
    }
  }, [element, isEmpty])

  useEffect(() => {
    if (!isEmpty) {
      catalogOpenedSetter(false)
    }
  }, [isEmpty])

  const content = useMemo(() => {
    return (
      <SectionStyled
        {...other}
        {...otherInitProps}
        ref={inEditMode ? ref : undefined}
        // className={className}
        contentEditable="false"
        suppressContentEditableWarning
        {...object.props}
      >
        {isEmpty ? (
          <SectionEmptyPlaceholderStyled
            type="button"
            {...{ [EDITOR_ONLY_ATTRIBUTE]: 'true' }}
          >
            <span aria-hidden="true">+</span> Добавить элемент
          </SectionEmptyPlaceholderStyled>
        ) : (
          childrenContent
        )}
      </SectionStyled>
    )
  }, [
    childrenContent,
    inEditMode,
    isEmpty,
    object.props,
    other,
    otherInitProps,
    ref,
  ])

  return useMemo(() => {
    // if (!inEditMode) {
    //   return content
    // }

    // TODO Сейчас все хуки срабатывают даже когда не в режиме редактирования находимся,
    // хотя они нужны именно только в режиме редактирования.
    // Это бьет по производиельности.
    // Надо все во враппер перенести, чтобы срабатывало только при редактировании.

    /**
     * Каталог из редакторского хрома; без него — прежний статический импорт
     * (запасной путь до выпуска R2)
     */
    const AddWidget = editorChrome?.SectionAddWidget ?? AddWidgetModal

    return (
      <>
        {content}

        {inEditMode ? (
          <>
            {wrapperContent}
            {catalogOpened && isEmpty ? (
              <AddWidget
                object={object}
                updateObject={updateObject}
                closeHandler={closeCatalog}
                parent={parent}
                updateParent={updateParent}
                allowChildComponents
              />
            ) : null}
            {/* Если дочерних элементов нет, то даем возможность вставлять дочерние виджеты */}
            {/* {!content.props.children && hovered === true && element ? (
              <AddWidgetButton
                hovered={hovered}
                element={element}
                object={object}
                updateObject={updateObject}
                activeSetter={activeSetter}
              />
            ) : null} */}
          </>
        ) : null}
      </>
    )
  }, [
    inEditMode,
    content,
    wrapperContent,
    catalogOpened,
    isEmpty,
    object,
    updateObject,
    closeCatalog,
    parent,
    updateParent,
    editorChrome,
  ])
}
