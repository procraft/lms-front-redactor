import React from 'react'
import { Modal2 } from '../../ui/Modal2'
import { ContentEditorHTMLEditorMonacoEditor } from '../ContentEditor/HTMLEditor/MonacoEditor'
import { ContentEditorHTMLEditorMonacoEditorProps } from '../ContentEditor/HTMLEditor/MonacoEditor/interfaces'

export type HeadEditorProps = Pick<
  ContentEditorHTMLEditorMonacoEditorProps,
  'element' | 'object' | 'updateObject' | 'parent' | 'updateParent'
> & {
  closeHandler: () => void
}

/**
 * Окно кода служебных тегов (Head). Приходит с редакторским хромом.
 */
export const HeadEditor: React.FC<HeadEditorProps> = ({
  element,
  object,
  updateObject,
  parent,
  updateParent,
  closeHandler,
}) => {
  return (
    <Modal2
      title=" "
      modal
      moveable={false}
      preventClickEvent
      fullScreen
      closeHandler={closeHandler}
      role="monaco-modal"
    >
      <ContentEditorHTMLEditorMonacoEditor
        active
        element={element}
        object={object}
        updateObject={updateObject}
        parent={parent}
        updateParent={updateParent}
        onApplied={closeHandler}
      />
    </Modal2>
  )
}
