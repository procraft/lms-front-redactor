import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { TextField } from '@procraft/ui/dist/form/TextField'
import { ImgProps } from './interfaces'
import { useUploader } from '../../../hooks/useUploader'
import { ImgWrapperModalStyled } from './styles'
import { useOnChangeStyles } from '../../../hooks/useOnChangeStyles'
import { useOpenSettingsRequest } from '../../../hooks/useOpenSettingsRequest'
import { PickSiteFileButton } from '../../../ui/PickSiteFileButton'

export const ImgWrapper: React.FC<ImgProps> = (props) => {
  const {
    // src,
    children,
    object,
    // forwardedRef,
    updateObject,
    active,
    closeHandler,
    element,
  } = props

  const [opened, openedSetter] = useState(false)

  const openModal = useCallback(() => {
    openedSetter(true)
  }, [])

  /**
   * Кнопка «Настройки» в тулбаре компонента
   */
  useOpenSettingsRequest(element, openModal)

  const closeModal = useCallback(() => {
    openedSetter(false)
    closeHandler()
  }, [closeHandler])

  useEffect(() => {
    if (!element || !active) {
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
  }, [element, active])

  const onUpload = useCallback(
    (url: string) => {
      updateObject(object, {
        components: [],
        props: {
          ...object.props,
          src: url,
        },
      })
      closeModal()
    },
    [object, updateObject, closeModal]
  )

  const { uploader } = useUploader({
    onUpload,
    title: 'Выбрать картинку с компьютера',
    inputProps: {
      accept: 'image/*',
      className: 'upload-img',
    },
  })

  const image = useMemo(() => {
    if (!object.props.src) {
      return null
    }

    return (
      <div className="image-block">
        <img {...object.props} />
      </div>
    )
  }, [object.props])

  // const onChangeStyles = useCallback(
  //   (event: React.ChangeEvent<HTMLInputElement>) => {
  //     const name = event.target.name
  //     const value = event.target.value

  //     name &&
  //       updateObject(object, {
  //         props: {
  //           ...object.props,
  //           style: {
  //             ...object.props.style,
  //             [name]: value,
  //           },
  //         },
  //       })
  //   },
  //   [object, updateObject]
  // )

  const { onChangeStyles } = useOnChangeStyles({
    object,
    updateObject,
  })

  const onChangeAlt = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      updateObject(object, {
        props: {
          ...object.props,
          alt: event.target.value,
        },
      })
    },
    [object, updateObject]
  )

  const uploaderModal = useMemo(() => {
    if (!opened) {
      return null
    }

    return (
      <ImgWrapperModalStyled
        title="Изображение"
        modal={true}
        preventClickEvent={true}
        closeHandler={closeModal}
        moveable
      >
        {image}
        {active ? uploader : null}
        {active ? (
          <PickSiteFileButton
            className="pick-site-file"
            accept="image"
            current={object.props.src}
            onPick={onUpload}
          />
        ) : null}

        <div className="controls">
          <div className="image-inputs">
            <TextField
              className="img-input img-input--wide"
              value={object.props.alt || ''}
              title="Описание картинки"
              name="alt"
              onChange={onChangeAlt}
              placeholder="Что на картинке: для поиска и незрячих"
            />
          </div>
          <div className="image-inputs">
            <TextField
              className="img-input"
              value={object.props.style?.width || ''}
              title="Ширина"
              name="width"
              onChange={onChangeStyles}
              placeholder="300px или 50%"
            />

            <TextField
              className="img-input"
              value={object.props.style?.maxWidth || ''}
              title="Макс. ширина"
              name="maxWidth"
              onChange={onChangeStyles}
              placeholder="300px или 50%"
            />
          </div>
          <div className="image-inputs">
            <TextField
              className="img-input"
              value={object.props.style?.height || ''}
              title="Высота"
              name="height"
              onChange={onChangeStyles}
              placeholder="300px или 50%"
            />

            <TextField
              className="img-input"
              value={object.props.style?.maxHeight || ''}
              title="Макс. высота"
              name="maxHeight"
              onChange={onChangeStyles}
              placeholder="300px или 50%"
            />
          </div>
        </div>
      </ImgWrapperModalStyled>
    )
  }, [
    opened,
    onUpload,
    closeModal,
    image,
    active,
    uploader,
    object,
    onChangeStyles,
    onChangeAlt,
  ])

  return (
    <>
      {children}
      {uploaderModal}
    </>
  )
}
