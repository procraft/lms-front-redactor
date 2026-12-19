import React, { useCallback, useContext, useMemo, useState } from 'react'
import ReactDOM from 'react-dom'
import IconButton from '@mui/material/IconButton'
import SaveIcon from '@mui/icons-material/Save'
import { LmsFrontRedactorStateEditorProps } from './interfaces'
import useErrorBar from '../../../../ui/ErrorBar/hooks/useErrorBar'
import { RedactorComponentObject } from '../../../../RedactorComponent/interfaces'
import { LmsFrontRedactorModalStyled } from '../../../../ui/Modal/styles'
import LmsFrontRedactorModal from '../../../../ui/Modal'
import { LmsFrontRedactorStateEditorStyled } from './styles'
import { LmsFrontRedactorContext } from '../../../../Context'
import {
  getV2CanvasFrame,
  readCanvasInsets,
} from '../../../../ui/Modal2/shellPosition'

/**
 * Редактор JSON-стейта компонента
 */
const LmsFrontRedactorStateEditor: React.FC<
  LmsFrontRedactorStateEditorProps
> = ({ object, close, updateObject }) => {
  const { errorBar, addError } = useErrorBar()

  const initState = useMemo(
    () => JSON.stringify(object, undefined, 2),
    [object]
  )

  // const [state, setState] = useState(initState);

  const [container, setContainer] = useState<HTMLPreElement | null>(null)

  const contanerRef = useCallback((el) => {
    setContainer(el)
  }, [])

  /**
   * Хендлер на изменение контента
   */
  // const onInput = useCallback((event: React.FormEvent<HTMLPreElement>) => {

  //   // setState(event.currentTarget.textContent || "");

  // }, []);

  const saveState = useCallback(() => {
    try {
      const json = JSON.parse(container?.textContent || '')

      const data: Partial<RedactorComponentObject> = {}

      const {
        id,
        __typename,
        name,
        component,
        components,
        props,
        ...otherData
      } = json || {}

      id
      __typename

      if (typeof name === 'string') {
        data.name = name
      }

      if (typeof component === 'string') {
        data.component = component
      }

      if (Array.isArray(components)) {
        data.components = components
      }

      if (typeof props === 'object') {
        data.props = props
      }

      Object.assign(data, {
        ...otherData,
      })

      updateObject(object, data)

      close()
    } catch (error) {
      addError(error as Error)
    }
  }, [addError, close, container?.textContent, object, updateObject])

  const saveButton = useMemo(() => {
    return (
      <IconButton color="secondary" onClick={saveState} key="save">
        <SaveIcon />
      </IconButton>
    )
  }, [saveState])

  const wrapper = document.body

  /**
   * v2: окно во весь экран уходило под верхнюю панель и рейку оболочки
   * (крестик закрытия не виден). Ставим его внутрь холста и над панелями.
   */
  const isV2 = useContext(LmsFrontRedactorContext)?.shell === 'v2'

  const v2Style = useMemo<React.CSSProperties | undefined>(() => {
    if (!isV2) {
      return undefined
    }

    return getV2CanvasFrame(readCanvasInsets())
  }, [isV2])

  const modal = (
    <LmsFrontRedactorModal
      close={close}
      title={object.name}
      buttons={saveButton}
      style={v2Style}
      data-redactor--modal
    >
      <LmsFrontRedactorStateEditorStyled>
        <pre
          // onInput={onInput}
          ref={contanerRef}
          contentEditable
          suppressContentEditableWarning
        >
          {initState}
        </pre>
      </LmsFrontRedactorStateEditorStyled>
    </LmsFrontRedactorModal>
  )

  return ReactDOM.createPortal(
    <>
      {errorBar}
      {isV2 ? (
        modal
      ) : (
        <LmsFrontRedactorModalStyled>{modal}</LmsFrontRedactorModalStyled>
      )}
    </>,
    wrapper
  )
}

export default LmsFrontRedactorStateEditor
