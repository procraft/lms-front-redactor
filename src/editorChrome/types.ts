import type React from 'react'
import type { RedactorComponentWrapperProps } from '../hooks/useRedactorComponentInit/RedactorComponentWrapper/interfaces'
import type { ImgProps } from '../components/HtmlTag/ImgWrapper/interfaces'
import type { ButtonProps } from '../components/HtmlTag/ButtonWrapper/interfaces'
import type { VideoWrapperProps } from '../components/HtmlTag/VideoWrapper/interfaces'
import type { StyleProps } from '../components/HtmlTag/Style/interfaces'
import type { ScriptProps } from '../components/HtmlTag/Script/interfaces'
import type { RelStylesheetProps } from '../components/HtmlTag/RelStylesheet/interfaces'
import type { HtmlTagContentEditableProps } from '../components/HtmlTag/ContentEditable/interfaces'
import type { EditableContentProxyProps } from '../components/ContentEditor/ContentProxy/interfaces'
import type { AddWidgetModalProps } from '../ui/AddWidgetButton/AddWidgetModal/interfaces'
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
   * Окна настроек и редакторы тегов HtmlTag
   */
  HtmlTagEditors: {
    Img: React.FC<ImgProps>
    Button: React.FC<ButtonProps>
    Video: React.FC<VideoWrapperProps>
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
   * Каталог «Добавить элемент» пустой секции
   */
  SectionAddWidget: React.FC<AddWidgetModalProps>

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
   * Формы свойств без окна: для правой панели оболочки v2
   * (окна v1 выводят те же формы)
   */
  properties: {
    Img: React.FC<HtmlTagPropertiesProps>
    Button: React.FC<HtmlTagPropertiesProps>
    Video: React.FC<HtmlTagPropertiesProps>
  }

  /**
   * Тело каталога «Добавить» без окна: левая панель v2. Вставка —
   * insertFromCatalog(resolveCatalogInsertPlace(…)) из dist/catalog/insertPlace
   */
  AddWidgetCatalog: React.FC<AddWidgetCatalogProps>

  /**
   * «Для верстальщика»: окно JSON выделенного узла
   */
  StateEditor: React.FC<LmsFrontRedactorStateEditorProps>

  /**
   * Глобальные стили правки v2 (скрытые узлы). Выводит LmsFrontRedactor
   * при inEditMode и shell === 'v2'
   */
  EditModeStyle: React.ComponentType
}

/**
 * Оболочка редактора в приложении: v1 — прежняя, v2 — новая
 */
export type EditorShell = 'v1' | 'v2'
