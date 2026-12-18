import React, { useCallback, useContext, useEffect, useState } from 'react'
import { VideoWrapperProps } from './interfaces'
import { VideoWrapperModalStyled } from './styles'
import { useOpenSettingsRequest } from '../../../hooks/useOpenSettingsRequest'
import { LmsFrontRedactorContext } from '../../../Context'
import { VideoProperties } from '../properties/VideoProperties'

export const VideoWrapper: React.FC<VideoWrapperProps> = (props) => {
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
    if (!element) {
      return
    }

    if (object.props.muted !== undefined) {
      element.setAttribute('muted', object.props.muted)
    } else {
      element.removeAttribute('muted')
    }
  }, [element, object.props])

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
        <VideoWrapperModalStyled
          title="Видео"
          modal={true}
          preventClickEvent={true}
          closeHandler={closeModal}
          moveable
        >
          <VideoProperties
            object={object}
            updateObject={updateObject}
            onSourcePicked={closeModal}
            layout="modal"
          />
        </VideoWrapperModalStyled>
      ) : null}
    </>
  )
}
