import { RedactorComponentProps } from './RedactorComponent/interfaces'
import getRedactorObjectComponent from './hooks/RedactorObjectRender'
import { LmsFrontRedactorContextValue } from './Context'

export type LmsFrontRedactorProps = {
  inEditMode: boolean
  // object: EditorComponentProps['object'] | undefined
  object: RedactorComponentProps['object'] | undefined
  updateObject: RedactorComponentProps['updateObject']
  // onChangeState: Function

  getRedactorObjectComponent: typeof getRedactorObjectComponent

  objectTemplates: LmsFrontRedactorContextValue['objectTemplates']

  /**
   * Список возможных ссылок
   */
  linksList: LmsFrontRedactorContextValue['linksList']

  showHiddenTags: boolean

  tagsDisabled?: Set<string>

  /**
   * Выбор файла из файлов сайта для картинки, ссылки и кнопки
   */
  pickFile?: LmsFrontRedactorContextValue['pickFile']

  /**
   * Загрузка с компьютера в файлы сайта
   */
  uploadSiteFile?: LmsFrontRedactorContextValue['uploadSiteFile']

  /**
   * Редакторский хром из `@procraft/lms-front-redactor/dist/editorChrome`
   */
  editorChrome?: LmsFrontRedactorContextValue['editorChrome']

  /**
   * @deprecated Не читается: у редактора одна оболочка (см. Context)
   */
  shell?: LmsFrontRedactorContextValue['shell']
}
