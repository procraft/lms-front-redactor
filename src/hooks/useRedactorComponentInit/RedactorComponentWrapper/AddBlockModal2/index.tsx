import React, { useMemo } from 'react'
import ReactDOM from 'react-dom'
import { AddBlockModal2Button } from './Button'
import { AddBlockModal2Props } from './interfaces'
import { SECTION_LAYOUTS } from './layouts'
import { AddBlockModal2ContentStyled, AddBlockModal2Styled } from './styles'

/**
 * Модалка для добавления нового блока
 */
const AddBlockModal2: React.FC<AddBlockModal2Props> = ({
  closeHandler,
  direction,
  object,
  parent,
  updateParent,
  topLevel,
}) => {
  const blocks = useMemo<JSX.Element[]>(() => {
    return SECTION_LAYOUTS.map(({ title, component }, index) => (
      <AddBlockModal2Button
        key={index}
        object={object}
        newObject={component}
        direction={direction}
        parent={parent}
        updateParent={updateParent}
        closeHandler={closeHandler}
        topLevel={topLevel}
        title={title}
      />
    ))
  }, [closeHandler, direction, object, parent, updateParent, topLevel])

  return useMemo(() => {
    return ReactDOM.createPortal(
      <AddBlockModal2Styled
        title="Добавить секцию"
        preventClickEvent
        closeHandler={closeHandler}
        modal
        moveable
      >
        <AddBlockModal2ContentStyled>{blocks}</AddBlockModal2ContentStyled>
      </AddBlockModal2Styled>,
      document.body
    )
  }, [blocks, closeHandler])
}

export default AddBlockModal2
