import type React from 'react'
import type { RedactorComponentWrapperProps } from '../hooks/useRedactorComponentInit/RedactorComponentWrapper/interfaces'
import type { StyleProps } from '../components/HtmlTag/Style/interfaces'
import type { ScriptProps } from '../components/HtmlTag/Script/interfaces'
import type { RelStylesheetProps } from '../components/HtmlTag/RelStylesheet/interfaces'
import type { HtmlTagContentEditableProps } from '../components/HtmlTag/ContentEditable/interfaces'
import type { EditableContentProxyProps } from '../components/ContentEditor/ContentProxy/interfaces'
import type { HtmlTagPropertiesProps } from '../components/HtmlTag/properties/interfaces'
import type { AccordionAddItemProps } from '../components/HtmlTag/AccordionAddItem'
import type { HeadEditorProps } from '../components/Head/HeadEditor'
import type { AddWidgetCatalogProps } from '../ui/AddWidgetButton/AddWidgetModal/AddWidgetCatalog'
import type { LmsFrontRedactorStateEditorProps } from '../hooks/useRedactorComponentInit/RedactorComponentWrapper/StateEditor/interfaces'

/**
 * Редакторские компоненты, которые компоненты рендера выводят только в режиме
 * правки. Приложение загружает их отдельным чанком
 * (`@procraft/lms-front-redactor/dist/editorChrome`) и передаёт в контекст,
 * чтобы посетитель сайта их не скачивал.
 */
export type EditorChrome = {
  /**
   * Рамка, тулбар и окна управления компонентом (useRedactorComponentInit)
   */
  ComponentWrapper: React.FC<RedactorComponentWrapperProps>

  /**
   * Редакторы служебных тегов HtmlTag (стили, скрипты, подключённые CSS)
   */
  HtmlTagEditors: {
    Style: React.FC<StyleProps>
    Script: React.FC<ScriptProps>
    RelStylesheet: React.FC<RelStylesheetProps>
  }

  /**
   * Правка текста тега на месте (contentEditable и его тулбар)
   */
  HtmlTagContentEditable: React.FC<HtmlTagContentEditableProps>

  /**
   * Обёртка текстового блока ContentEditor с правкой на месте
   */
  ContentEditableProxy: React.FC<EditableContentProxyProps>

  /**
   * «+ Добавить вопрос» в раскрывающемся блоке (isAccordionNode). Необязателен:
   * без него блок выводится без кнопки
   */
  AccordionAddItem?: React.FC<AccordionAddItemProps>

  /**
   * Окно кода служебных тегов (Head)
   */
  HeadEditor: React.FC<HeadEditorProps>

  /**
   * Формы свойств для панели свойств приложения
   */
  properties: {
    Img: React.FC<HtmlTagPropertiesProps>
    Button: React.FC<HtmlTagPropertiesProps>
    Video: React.FC<HtmlTagPropertiesProps>
  }

  /**
   * Тело каталога «Добавить» для панели приложения. Вставка —
   * insertFromCatalog(resolveCatalogInsertPlace(…)) из dist/catalog/insertPlace
   */
  AddWidgetCatalog: React.FC<AddWidgetCatalogProps>

  /**
   * «Для верстальщика»: окно JSON выделенного узла
   */
  StateEditor: React.FC<LmsFrontRedactorStateEditorProps>

  /**
   * Глобальные стили правки (скрытые узлы). Выводит LmsFrontRedactor
   * при inEditMode
   */
  EditModeStyle: React.ComponentType
}

/**
 * @deprecated У редактора одна оболочка; тип оставлен для совместимости
 * типов приложения (LmsFrontRedactorContextValue['shell'])
 */
export type EditorShell = 'v1' | 'v2'
