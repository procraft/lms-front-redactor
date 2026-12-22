import React, { useCallback } from 'react'
import { TextField } from '@procraft/ui/dist/form/TextField'
import { useUploader } from '../../../hooks/useUploader'
import { useApplyFile } from '../../../hooks/useApplyFile'
import { useOnChangeStyles } from '../../../hooks/useOnChangeStyles'
import { PickSiteFileButton } from '../../../ui/PickSiteFileButton'
import { HtmlTagPropertiesProps } from './interfaces'
import { PropertiesLayout } from './styles'

/**
 * Свойства картинки: файл, описание и размеры
 */
export const ImgProperties: React.FC<HtmlTagPropertiesProps> = ({
  object,
  updateObject,
  parentOps,
  pickFile,
  onSourcePicked,
  layout = 'panel',
}) => {
  const applyFile = useApplyFile({
    object,
    updateObject,
    parentOps,
    toSiteFiles: true,
    onApplied: onSourcePicked,
  })

  const setSrc = useCallback(
    (url: string) =>
      applyFile((node) => ({
        components: [],
        props: { ...node.props, src: url },
      })),
    [applyFile]
  )

  const { uploader } = useUploader({
    onUpload: setSrc,
    title: 'Выбрать картинку с компьютера',
    toSiteFiles: true,
    inputProps: {
      accept: 'image/*',
      className: 'upload-img',
    },
  })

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

  return (
    <PropertiesLayout layout={layout} className="img-properties">
      {object.props.src ? (
        <div className="image-block">
          <img {...object.props} />
        </div>
      ) : null}
      {uploader}
      <PickSiteFileButton
        className="pick-site-file"
        accept="image"
        current={object.props.src}
        onPick={setSrc}
        pickFile={pickFile}
      />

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
    </PropertiesLayout>
  )
}
