import React, { useCallback, useContext, useMemo } from 'react'
import useRedactorComponentInit from '../../hooks/useRedactorComponentInit'
import { useRedactorComponentRef } from '../../hooks/useRedactorComponentRef'
import useRedactorRenderComponents from '../../hooks/useRedactorRenderComponents'
import {
  RedactorComponent,
  RedactorComponentObject,
} from '../../RedactorComponent/interfaces'
import { redactor2ComponentAttributes } from '../../styles'
import { EditableContentProxyStyled } from './ContentProxy/styles'
import { LmsFrontRedactorContext } from '../../Context'

/**
 * @deprecated
 */
export const ContentEditor: RedactorComponent = ({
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

  // console.log('element', element);

  // useEffect(() => {
  //   if (!element || !active) {
  //     return
  //   }

  //   const onClick = (event: MouseEvent) => {
  //     // console.log('ContentEditor onClick event', event)

  //     // Внешний объект
  //     // console.log(
  //     //   'ContentEditor onClick event.currentTarget',
  //     //   event.currentTarget
  //     // )

  //     // Внутренний объект
  //     // console.log('ContentEditor onClick event.target', event.target)

  //     // if (
  //     //   event.target === event.currentTarget &&
  //     //   event.currentTarget instanceof HTMLElement
  //     // ) {
  //     event.stopPropagation()
  //     //   event.preventDefault()
  //     //   // const el: HTMLDivElement = event.currentTarget as El;
  //     //   // el.classList.toggle("active")
  //     //   // event.target
  //     //   // event.currentTarget

  //     //   // create and dispatch the event
  //     //   // const event2 = new CustomEvent<RedactorComponentClickEventDetail>(
  //     //   //   'redactorComponentActive',
  //     //   //   {
  //     //   //     // detail: {
  //     //   //     //   hazcheeseburger: true,
  //     //   //     // },
  //     //   //     // target: element,
  //     //   //     // currentTarget: element,
  //     //   //     detail: {
  //     //   //       element,
  //     //   //     },
  //     //   //   }
  //     //   // )

  //     //   // event2.preventDefault()

  //     //   // global.document.dispatchEvent(event2)

  //     //   activeSetter(true)
  //     // }
  //   }

  //   element.addEventListener('click', onClick, true)

  //   return () => {
  //     element.removeEventListener('click', onClick, true)
  //   }
  // }, [active, element])

  const {
    // ref,
    // element,
    // props,
    // active,
    // className,
    wrapperContent,
    hovered: _hovered,
    showHiddenTags: _showHiddenTags,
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
    canEditHTML: false,
    isDirty,
    updateTemplate,
    allowChildComponents: false,
  })

  _hovered
  _showHiddenTags

  const childrenContent = useRedactorRenderComponents({
    object,
    updateObject,
    inEditMode,
    wrapperContainer,
    tagsDisabled,
  })

  const content = useMemo(() => {
    return <>{childrenContent}</>
  }, [childrenContent])

  const updateObjectCustom = useCallback(
    (
      current: Readonly<RedactorComponentObject<{}>>,
      data: Partial<RedactorComponentObject<{}>>
    ) => {
      return updateObject(current, data)
    },
    [updateObject]
  )

  return useMemo(() => {
    // if (!inEditMode) {
    //   return content
    // }

    /**
     * Правка на месте приходит с редакторским хромом. Без него выводим тот же
     * контейнер, что EditableContentProxy вне правки текста.
     */
    const ContentProxy = editorChrome?.ContentEditableProxy

    return (
      <>
        {wrapperContent}
        <div
          {...other}
          {...object.props}
          {...otherInitProps}
          {...{ [redactor2ComponentAttributes.component]: 'content-editor' }}
          ref={ref}
          // className={[className, 'content-editor'].join(' ')}
        >
          {ContentProxy ? (
            <ContentProxy
              // key={active.toString()}
              active={active}
              object={object}
              // updateObject={updateObject}
              updateObject={updateObjectCustom}
              activeSetter={activeSetter}
              inEditMode={inEditMode}
            >
              {content}
            </ContentProxy>
          ) : (
            <EditableContentProxyStyled
              key="false"
              contentEditable={false}
              suppressContentEditableWarning
              inEditMode={inEditMode}
            >
              {content}
            </EditableContentProxyStyled>
          )}
        </div>
      </>
    )
  }, [
    // inEditMode,
    wrapperContent,
    other,
    object,
    otherInitProps,
    ref,
    active,
    updateObjectCustom,
    content,
    activeSetter,
    inEditMode,
    editorChrome,
  ])
}
