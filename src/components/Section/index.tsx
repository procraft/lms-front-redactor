import React, { useEffect, useMemo } from 'react'
import useRedactorComponentInit from '../../hooks/useRedactorComponentInit'
import { useRedactorComponentRef } from '../../hooks/useRedactorComponentRef'
import useRedactorRenderComponents from '../../hooks/useRedactorRenderComponents'
import { RedactorComponent } from '../../RedactorComponent/interfaces'
// import { AddWidgetButton } from '../../ui/AddWidgetButton'
import { EDITOR_ONLY_ATTRIBUTE } from '../../styles'
import { SectionEmptyPlaceholderStyled, SectionStyled } from './styles'
import { requestOpenCatalog } from '../../selection/actions'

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
  isDirty: _isDirty,
  updateTemplate: _updateTemplate,
  tagsDisabled,
  ...other
}) => {
  const { ref, element, active, activeSetter } =
    useRedactorComponentRef<HTMLDivElement>()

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
   * во всю свою площадь, клик открывает каталог приложения. Клик слушаем на
   * самом элементе секции: обработчик выделения (useRedactorComponentInit)
   * останавливает всплытие, и до onClick React событие не доходит.
   */
  const isEmpty = inEditMode && !object.components?.length

  useEffect(() => {
    if (!element || !isEmpty) {
      return
    }

    const onClick = () => {
      requestOpenCatalog(object, 'inside')
    }

    element.addEventListener('click', onClick)

    return () => {
      element.removeEventListener('click', onClick)
    }
  }, [element, isEmpty, object])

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

    return (
      <>
        {content}
        {inEditMode ? wrapperContent : null}
      </>
    )
  }, [inEditMode, content, wrapperContent])
}
