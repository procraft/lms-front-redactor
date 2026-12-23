import React, { useCallback, useContext, useRef } from 'react'
import { LmsFrontRedactorContext } from '../../../../Context'
import { createFormulaBlock } from '../../../../helpers/formula'
import { AddWidgetModalButtonStyled } from '../styles'
import { IconFormula } from './buttonIcons'
import { AddWidgetButtonButtonProps } from './interfaces'

/**
 * Сначала окно с формулой, потом блок: пустая формула на страницу не попадает
 */
export const EditorBlockFormula: React.FC<AddWidgetButtonButtonProps> = ({
  addComponent,
  closeHandler,
  object: _object,
  ...other
}) => {
  const pickFormula = useContext(LmsFrontRedactorContext)?.pickFormula

  /** Место вставки могло обновиться, пока окно открыто */
  const latest = useRef({ addComponent, closeHandler })
  latest.current = { addComponent, closeHandler }

  const onClick = useCallback(async () => {
    const formula = await pickFormula?.()

    if (formula) {
      latest.current.addComponent(createFormulaBlock(formula))
      latest.current.closeHandler()
    }
  }, [pickFormula])

  return pickFormula ? (
    <AddWidgetModalButtonStyled {...other} onClick={onClick}>
      <IconFormula /> Формула
    </AddWidgetModalButtonStyled>
  ) : null
}
