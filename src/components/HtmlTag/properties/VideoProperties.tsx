import React, { useCallback } from 'react'
import { TextField } from '@procraft/ui/dist/form/TextField'
import { useUploader } from '../../../hooks/useUploader'
import { useOnChangeStyles } from '../../../hooks/useOnChangeStyles'
import { HtmlTagPropertiesProps } from './interfaces'
import { PropertiesLayout } from './styles'

/**
 * Свойства видео: файл и размеры
 */
export const VideoProperties: React.FC<HtmlTagPropertiesProps> = ({
  object,
  updateObject,
  onSourcePicked,
  layout = 'panel',
}) => {
  const setSrc = useCallback(
    (url: string) => {
      updateObject(object, {
        components: [
          {
            name: 'HtmlTag',
            component: 'HtmlTag',
            props: {
              tag: 'source',
              src: url,
            },
            components: [],
          },
        ],
      })
      onSourcePicked?.()
    },
    [object, updateObject, onSourcePicked]
  )

  const { uploader } = useUploader({
    onUpload: setSrc,
    title: 'Выбрать видео с компьютера',
    toSiteFiles: true,
    inputProps: {
      accept: 'video/*',
    },
  })

  const { onChangeStyles } = useOnChangeStyles({
    object,
    updateObject,
  })

  return (
    <PropertiesLayout layout={layout} className="video-properties">
      {uploader}

      <div className="controls">
        <div className="video-inputs">
          <TextField
            className="video-input"
            value={object.props.style?.width || ''}
            title="Ширина"
            name="width"
            onChange={onChangeStyles}
            placeholder="(50px, 10%)"
          />

          <TextField
            className="video-input"
            value={object.props.style?.maxWidth || ''}
            title="Макс. ширина"
            name="maxWidth"
            onChange={onChangeStyles}
            placeholder="(50px, 10%)"
          />
        </div>
        <div className="video-inputs">
          <TextField
            className="video-input"
            value={object.props.style?.height || ''}
            title="Высота"
            name="height"
            onChange={onChangeStyles}
            placeholder="(50px, 10%)"
          />

          <TextField
            className="video-input"
            value={object.props.style?.maxHeight || ''}
            title="Макс. высота"
            name="maxHeight"
            onChange={onChangeStyles}
            placeholder="(50px, 10%)"
          />
        </div>
      </div>
    </PropertiesLayout>
  )
}
