import { RedactorPickFile } from '../../../Context'
import {
  RedactorComponentObject,
  RedactorComponentProps,
} from '../../../RedactorComponent/interfaces'
import { RedactorParentContextValue } from '../../../hooks/useRedactorRenderComponents/ParentContext'

/**
 * Пропсы формы свойств картинки, кнопки и видео. Форма — только поля, без
 * окна, заголовка и крестика: её выводят окно v1 и правая панель v2.
 */
export type HtmlTagPropertiesProps = {
  object: Readonly<RedactorComponentObject>
  updateObject: RedactorComponentProps['updateObject']

  /**
   * Операции родителя: нужны форме вне дерева страницы (правая панель v2).
   * Внутри дерева берутся из RedactorParentContext.
   */
  parentOps?: RedactorParentContextValue | null

  /**
   * Медиатека приложения. Если не передана, берётся из контекста редактора.
   */
  pickFile?: RedactorPickFile

  /**
   * Файл выбран (загрузка с компьютера или из файлов сайта). Окно v1 по нему
   * закрывается.
   */
  onSourcePicked?: () => void

  /**
   * panel (по умолчанию) — поля в одну колонку на всю ширину контейнера:
   * правая панель 316 px, лист на телефоне 390 px.
   * modal — разметка окна v1 без своих стилей: их задаёт окно.
   */
  layout?: 'panel' | 'modal'
}
