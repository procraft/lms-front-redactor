import React, { useMemo } from 'react'
import IconButton from '@mui/material/IconButton'
import CloseIcon from '@mui/icons-material/Close'
import { LmsFrontRedactorModalProps } from './interfaces'
import {
  LmsFrontRedactorModalComponentsButtonsStyled,
  LmsFrontRedactorModalHeaderStyled,
  LmsFrontRedactorModalStyled,
} from './styles'

/**
 * @deprecated
 */
const LmsFrontRedactorModal: React.FC<LmsFrontRedactorModalProps> = ({
  title,
  close,
  buttons,
  secondaryButtons,
  children,
  containerRef,
  ...other
}) => {
  return useMemo(() => {
    return (
      <>
        <LmsFrontRedactorModalStyled
          ref={containerRef}
          role="redactor--modal"
          {...other}
        >
          <LmsFrontRedactorModalHeaderStyled>
            <h2 className="title">{title}</h2>

            <div className="buttons">
              {buttons}

              <IconButton onClick={close} role="modal-close">
                <CloseIcon />
              </IconButton>
            </div>
          </LmsFrontRedactorModalHeaderStyled>

          <LmsFrontRedactorModalComponentsButtonsStyled role="secondaryButtons">
            {secondaryButtons}
          </LmsFrontRedactorModalComponentsButtonsStyled>

          {children}
        </LmsFrontRedactorModalStyled>
      </>
    )
  }, [buttons, children, close, other, secondaryButtons, title, containerRef])
}

export default LmsFrontRedactorModal
