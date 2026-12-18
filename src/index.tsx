import React, { useEffect, useMemo } from 'react'
// import dynamic from 'next/dynamic'
import {
  LmsFrontRedactorContext,
  LmsFrontRedactorContextValue,
} from './Context'
import useRedactorComponentInit from './hooks/useRedactorComponentInit'
import useRedactorRenderComponents from './hooks/useRedactorRenderComponents'
// import getRedactorObjectComponent from './hooks/RedactorObjectRender'
import { LmsFrontRedactorProps } from './interfaces'
// import { LmsFrontRedactorStyled } from './styles'
import { LmsFrontRedactorGlobalStyle } from './styles/GlobalStyle'
import { redactor2ComponentAttributes } from './styles'

// const FrontEditor = dynamic(() => import('./FrontEditor'))

export * from './interfaces'
export * from './RedactorComponent/interfaces'

export { useRedactorComponentInit, useRedactorRenderComponents }

const LmsFrontRedactor: React.FC<LmsFrontRedactorProps> = ({
  object,
  inEditMode,
  updateObject,
  getRedactorObjectComponent,
  objectTemplates,
  linksList,
  showHiddenTags,
  tagsDisabled,
  pickFile,
  editorChrome,
  shell = 'v1',
}) => {
  const context = useMemo<LmsFrontRedactorContextValue>(() => {
    return {
      inEditMode,
      getRedactorObjectComponent,
      objectTemplates,
      linksList,
      showHiddenTags,
      pickFile,
      editorChrome,
      shell,
    }
  }, [
    editorChrome,
    getRedactorObjectComponent,
    inEditMode,
    linksList,
    objectTemplates,
    pickFile,
    shell,
    showHiddenTags,
  ])

  /**
   * В режиме правки ссылки внутри сайта не уводят со страницы: иначе клик по
   * пункту меню или ссылке в тексте выходит из редактора без предупреждения.
   * Ссылки интерфейса редактора (панель страниц, окна) лежат вне компонентов.
   */
  useEffect(() => {
    if (!inEditMode) {
      return
    }

    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) {
        return
      }

      const anchor = event.target.closest('a[href]')

      if (anchor?.closest(`[${redactor2ComponentAttributes.component}]`)) {
        event.preventDefault()
      }
    }

    document.addEventListener('click', onClick, true)

    return () => {
      document.removeEventListener('click', onClick, true)
    }
  }, [inEditMode])

  const content = useMemo(() => {
    if (!object) {
      return null
    }

    const Component = getRedactorObjectComponent({
      object,
    })

    if (!Component) {
      return null
    }

    return (
      <Component
        object={object}
        updateObject={updateObject}
        inEditMode={inEditMode}
        wrapperContainer={undefined}
        isDirty={undefined}
        updateTemplate={undefined}
        tagsDisabled={tagsDisabled}
      />
    )
  }, [object, getRedactorObjectComponent, updateObject, inEditMode, tagsDisabled])

  const redactorContent = useMemo(() => {
    return (
      <LmsFrontRedactorContext.Provider value={context}>
        {content}
      </LmsFrontRedactorContext.Provider>
    )
  }, [content, context])

  return useMemo(() => {
    // if (!inEditMode) {
    //   return redactorContent
    // } else {
    return (
      <>
        {inEditMode ? (
          <>
            <LmsFrontRedactorGlobalStyle />
            {shell === 'v2' && editorChrome ? (
              <editorChrome.EditModeStyle />
            ) : null}
            {/* <FrontEditor /> */}
          </>
        ) : null}
        {/* <LmsFrontRedactorStyled
        // className={inEditMode ? 'inEditMode' : undefined}
        > */}
        {redactorContent}
        {/* </LmsFrontRedactorStyled> */}
      </>
    )
    // }
  }, [editorChrome, inEditMode, redactorContent, shell])
}

export default LmsFrontRedactor

export type { EditorChrome, EditorShell } from './editorChrome/types'
export type { EditorSelection, EditorSelectionStore } from './selection/store'
export { editorSelectionStore } from './selection/store'
export { useEditorSelection } from './selection/useEditorSelection'
