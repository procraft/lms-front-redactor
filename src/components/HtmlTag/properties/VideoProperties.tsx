import React, { useCallback } from 'react'
import { TextField } from '@procraft/ui/dist/form/TextField'
import { useUploader } from '../../../hooks/useUploader'
import { useApplyFile } from '../../../hooks/useApplyFile'
import { useOnChangeStyles } from '../../../hooks/useOnChangeStyles'
import { getVideoLink, setVideoFile } from '../../../helpers/videoLink'
import { updateKeepingSelection } from '../../../selection/keepSelection'
import { editorSelectionStore } from '../../../selection/store'
import { VideoLinkField } from './VideoLinkField'
import { HtmlTagPropertiesProps } from './interfaces'
import { PropertiesLayout } from './styles'

/**
 * Свойства видео: ссылка или файл и размеры
 */
export const VideoProperties: React.FC<HtmlTagPropertiesProps> = ({
  object,
  updateObject,
  parentOps,
  onSourcePicked,
}) => {
  const applyFile = useApplyFile({
    object,
    updateObject,
    parentOps,
    toSiteFiles: true,
    onApplied: onSourcePicked,
  })

  /** Файл и проигрыватель — разные теги: после замены блок остаётся выделенным */
  const applyVideo = useCallback(
    (patch: ReturnType<typeof setVideoFile>) => {
      const apply = () => applyFile(patch)

      if (parentOps && editorSelectionStore.getSnapshot()?.object === object) {
        updateKeepingSelection({ object, parentOps }, apply)
      } else {
        apply()
      }
    },
    [applyFile, object, parentOps]
  )

  const setSrc = useCallback((url: string) => applyVideo(setVideoFile(url)), [applyVideo])

  const { uploader } = useUploader({
    onUpload: setSrc,
    title: 'Выбрать видео с компьютера',
    toSiteFiles: true,
    inputProps: {
      accept: 'video/*',
    },
  })

  const link = getVideoLink(object)

  const { onChangeStyles } = useOnChangeStyles({
    object,
    updateObject,
  })

  return (
    <PropertiesLayout className="video-properties">
      <VideoLinkField key={link} link={link} onChange={applyVideo} />

      {uploader}

      <div className="controls">
        <div className="video-inputs">
          <TextField
            className="video-input"
            value={object.props.style?.width || ''}
            title="Ширина"
            name="width"
            onChange={onChangeStyles}
            placeholder="300px или 50%"
          />

          <TextField
            className="video-input"
            value={object.props.style?.maxWidth || ''}
            title="Макс. ширина"
            name="maxWidth"
            onChange={onChangeStyles}
            placeholder="300px или 50%"
          />
        </div>
        <div className="video-inputs">
          <TextField
            className="video-input"
            value={object.props.style?.height || ''}
            title="Высота"
            name="height"
            onChange={onChangeStyles}
            placeholder="300px или 50%"
          />

          <TextField
            className="video-input"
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
