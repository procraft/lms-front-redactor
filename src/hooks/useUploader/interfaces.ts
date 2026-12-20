import { IconButtonProps } from '@procraft/ui/dist/IconButton'
import { InputHTMLAttributes } from 'react'

// export type UploaderInputProps = AllHTMLAttributes<HTMLInputElement>
export type UploaderInputProps = InputHTMLAttributes<HTMLInputElement>

export type useUploaderProps = Omit<IconButtonProps, 'callback'> & {
  /**
   * Колбэк на загрузку
   */
  onUpload: (url: string) => void
  title?: string
  /**
   * Загружать в файлы сайта, если приложение дало `uploadSiteFile`
   * (картинка, кнопка, видео, ссылка). Служебные файлы (скрипты, стили)
   * по-прежнему уходят в хранилище lms-back.
   */
  toSiteFiles?: boolean
  inputProps?: UploaderInputProps
}
