import { RedactorPickFile } from '../../../Context'
import {
  RedactorComponentObject,
  RedactorComponentProps,
} from '../../../RedactorComponent/interfaces'
import { RedactorParentContextValue } from '../../../hooks/useRedactorRenderComponents/ParentContext'

/**
 * Пропсы формы свойств картинки, кнопки и видео. Форма — только поля, без
 * окна, заголовка и крестика: её выводит панель свойств приложения.
 */
export type HtmlTagPropertiesProps = {
  object: Readonly<RedactorComponentObject>
  updateObject: RedactorComponentProps['updateObject']

  /**
   * Операции родителя: нужны форме вне дерева страницы (панель свойств).
   * Внутри дерева берутся из RedactorParentContext.
   */
  parentOps?: RedactorParentContextValue | null

  /**
   * Медиатека приложения. Если не передана, берётся из контекста редактора.
   */
  pickFile?: RedactorPickFile

  /**
   * Файл выбран и записан в узел (загрузка с компьютера или из файлов сайта)
   */
  onSourcePicked?: () => void
}
