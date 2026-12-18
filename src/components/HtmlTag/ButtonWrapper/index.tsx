import React, { useCallback, useContext, useEffect, useState } from 'react'
import { ButtonProps } from './interfaces'
import { ButtonWrapperModalStyled } from './styles'
import { useOpenSettingsRequest } from '../../../hooks/useOpenSettingsRequest'
import { LmsFrontRedactorContext } from '../../../Context'
import { ButtonProperties } from '../properties/ButtonProperties'

export const ButtonWrapper: React.FC<ButtonProps> = (props) => {
  const { children, object, updateObject, active, closeHandler, element } =
    props

  /**
   * В оболочке v2 свойства открывает правая панель приложения, своё окно не нужно
   */
  const isV2 = useContext(LmsFrontRedactorContext)?.shell === 'v2'

  const [opened, openedSetter] = useState(false)

  const openModal = useCallback(() => {
    openedSetter(true)
  }, [])

  /**
   * Кнопка «Настройки» в тулбаре компонента
   */
  useOpenSettingsRequest(isV2 ? null : element, openModal)

  const closeModal = useCallback(() => {
    openedSetter(false)
    closeHandler()
  }, [closeHandler])

  useEffect(() => {
    if (!element || !active || isV2) {
      return
    }

    const onClick = () => {
      openedSetter(true)
    }

    element.addEventListener('click', onClick)

    return () => {
      element.removeEventListener('click', onClick)
    }
  }, [element, active, isV2])

  return (
    <>
      {children}
      {opened && !isV2 ? (
        <ButtonWrapperModalStyled
          title="Кнопка"
          modal={true}
          preventClickEvent={true}
          closeHandler={closeModal}
          moveable
        >
          <ButtonProperties
            object={object}
            updateObject={updateObject}
            layout="modal"
          />
        </ButtonWrapperModalStyled>
      ) : null}
    </>
  )
}
