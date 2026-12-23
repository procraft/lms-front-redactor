import React, { useCallback, useState } from 'react'
import { parseVideoLink, setVideoLink } from '../../../helpers/videoLink'

type VideoLinkFieldProps = {
  link: string
  onChange: (patch: ReturnType<typeof setVideoLink>) => void
}

const SERVICES = 'YouTube, Rutube, VK Видео, Vimeo, Kinescope'

/**
 * Ссылка на видео. Применяется сразу после вставки, а набранная руками —
 * по Enter или когда поле покинули: недописанный адрес не ошибка.
 */
export const VideoLinkField: React.FC<VideoLinkFieldProps> = ({ link, onChange }) => {
  const [value, setValue] = useState(link)
  const [invalid, setInvalid] = useState(false)

  const apply = useCallback(
    (next: string) => {
      const text = next.trim()
      if (text === link) {
        setInvalid(false)
        return
      }

      const video = text ? parseVideoLink(text) : null
      setInvalid(!!text && !video)
      if (video || !text) onChange(setVideoLink(text, video))
    },
    [link, onChange]
  )

  const onInput = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const next = event.currentTarget.value
      setValue(next)
      setInvalid(false)
      if ((event.nativeEvent as InputEvent).inputType === 'insertFromPaste') apply(next)
    },
    [apply]
  )

  const onBlur = useCallback(() => apply(value), [apply, value])

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === 'Enter') apply(value)
    },
    [apply, value]
  )

  return (
    <label className="video-link">
      Ссылка на видео
      <input
        type="text"
        inputMode="url"
        value={value}
        placeholder="https://"
        aria-invalid={invalid}
        onChange={onInput}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
      />
      {invalid ? (
        <span role="alert">
          Не получилось открыть видео по этой ссылке. Подойдут {SERVICES} или ссылка на файл .mp4.
        </span>
      ) : (
        <span className="hint">{SERVICES} или ссылка на файл .mp4</span>
      )}
    </label>
  )
}
