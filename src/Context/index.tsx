import React from 'react'
import type { Formula } from '../helpers/formula'
import type { EditorChrome } from '../editorChrome/types'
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

/**
 * Окно «Формула»: пустое, с готовой формулой (tex) или с обычным текстом, из
 * которого её делают (text: «1/2», «x^2»). Возвращает формулу с готовым
 * рисунком или null, если окно закрыли.
 */
export type RedactorPickFormula = (
  source?: { tex: string } | { text: string }
) => Promise<Formula | null>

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
   * Набор формул приложения. Если не передан, кнопок «Формула» нет.
   */
  pickFormula?: RedactorPickFormula

  /**
   * Редакторский хром, загруженный приложением отдельным чанком
   * (`dist/editorChrome`). Пока его нет, компоненты выводят только
   * содержимое: без рамок, тулбаров, окон настроек и правки текста.
   */
  editorChrome?: EditorChrome
}

export const LmsFrontRedactorContext =
  React.createContext<LmsFrontRedactorContextValue | null>(null)
