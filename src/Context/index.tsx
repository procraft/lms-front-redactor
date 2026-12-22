import React from 'react'
import type { EditorChrome, EditorShell } from '../editorChrome/types'
import { LmsFrontRedactorProps } from '../interfaces'
import {
  RedactorComponent,
  RedactorComponentObject,
} from '../RedactorComponent/interfaces'

// export type ComponentData = {
//   Component: RedactorComponent
//   template: RedactorComponentProps['object']
// }

/**
 * Шаблон вставляемого блока
 */
export type RedactorObjectTemplate = {
  Component: RedactorComponent
  template: RedactorComponentObject
}

/**
 * Список ссылок, которые можно использовать для вставки (в компоненте создания ссылок)
 */
export type RedactorLinkData = {
  id: string
  uri?: string | null
  name?: string | null
}

/**
 * Выбор файла из файлов сайта. Возвращает адрес файла или null, если окно закрыли.
 */
export type RedactorPickFile = (options?: {
  /**
   * image — только картинки (для картинки), any — любой файл (для ссылки и кнопки)
   */
  accept?: 'image' | 'any'
  /**
   * Адрес, который элемент использует сейчас: файл подсвечивается в списке
   */
  current?: string | null
}) => Promise<string | null>

/**
 * Загрузка файла с компьютера в файлы сайта. Возвращает адрес файла на сайте.
 * Ошибку (размер, 413, сеть) — отклонённым промисом с текстом для владельца.
 */
export type RedactorUploadSiteFile = (file: File) => Promise<string>

export type LmsFrontRedactorContextValue = {
  inEditMode: boolean

  getRedactorObjectComponent: LmsFrontRedactorProps['getRedactorObjectComponent']

  objectTemplates: RedactorObjectTemplate[]

  linksList: RedactorLinkData[] | undefined

  /**
   * Показывать скрытые теги (скрипты, стили, мета и т.п.)
   */
  showHiddenTags: boolean

  /**
   * Медиатека приложения. Если не передана, в картинке, ссылке и кнопке нет
   * кнопки «Из файлов сайта», остаётся только загрузка с компьютера.
   */
  pickFile?: RedactorPickFile

  /**
   * Загрузка «с компьютера» в файлы сайта (картинка, кнопка, видео, ссылка).
   * Если не передана, файл уходит в хранилище lms-back (s3SignUpload) и в
   * медиатеке сайта не появляется.
   */
  uploadSiteFile?: RedactorUploadSiteFile

  /**
   * Редакторский хром, загруженный приложением отдельным чанком
   * (`dist/editorChrome`). Пока его нет, компоненты выводят только
   * содержимое: без рамок, тулбаров, окон настроек и правки текста.
   */
  editorChrome?: EditorChrome

  /**
   * @deprecated Не читается: у редактора одна оболочка. Оставлено, чтобы
   * не ломать типы приложений, которые его ещё передают.
   */
  shell?: EditorShell
}

export const LmsFrontRedactorContext =
  React.createContext<LmsFrontRedactorContextValue | null>(null)
