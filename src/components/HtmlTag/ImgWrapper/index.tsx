import React, { useCallback, useContext, useEffect, useState } from 'react'
import { ImgProps } from './interfaces'
import { ImgWrapperModalStyled } from './styles'
import { useOpenSettingsRequest } from '../../../hooks/useOpenSettingsRequest'
import { LmsFrontRedactorContext } from '../../../Context'
import { ImgProperties } from '../properties/ImgProperties'

export const ImgWrapper: React.FC<ImgProps> = (props) => {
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

    /**
     * Навешиваем событие, чтобы по клику открывался интерфейс выбор медиа
     */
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
        <ImgWrapperModalStyled
          title="Изображение"
          modal={true}
          preventClickEvent={true}
          closeHandler={closeModal}
          moveable
        >
          <ImgProperties
            object={object}
            updateObject={updateObject}
            onSourcePicked={closeModal}
            layout="modal"
          />
        </ImgWrapperModalStyled>
      ) : null}
    </>
  )
}
