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
   * Редакторский хром, загруженный приложением отдельным чанком
   * (`dist/editorChrome`). Пока его нет, компоненты выводят только
   * содержимое: без рамок, тулбаров, окон настроек и правки текста.
   */
  editorChrome?: EditorChrome

  /**
   * Оболочка редактора в приложении. По умолчанию 'v1'.
   */
  shell?: EditorShell
}

export const LmsFrontRedactorContext =
  React.createContext<LmsFrontRedactorContextValue | null>(null)
