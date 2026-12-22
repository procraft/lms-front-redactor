import { RedactorComponentWrapper } from '../hooks/useRedactorComponentInit/RedactorComponentWrapper'
import { Style } from '../components/HtmlTag/Style'
import { Script } from '../components/HtmlTag/Script'
import { RelStylesheet } from '../components/HtmlTag/RelStylesheet'
import { HtmlTagContentEditable } from '../components/HtmlTag/ContentEditable'
import EditableContentProxy from '../components/ContentEditor/ContentProxy'
import { ImgProperties } from '../components/HtmlTag/properties/ImgProperties'
import { ButtonProperties } from '../components/HtmlTag/properties/ButtonProperties'
import { VideoProperties } from '../components/HtmlTag/properties/VideoProperties'
import { AccordionAddItem } from '../components/HtmlTag/AccordionAddItem'
import { HeadEditor } from '../components/Head/HeadEditor'
import { AddWidgetCatalog } from '../ui/AddWidgetButton/AddWidgetModal/AddWidgetCatalog'
import LmsFrontRedactorStateEditor from '../hooks/useRedactorComponentInit/RedactorComponentWrapper/StateEditor'
import { EditModeStyle } from './EditModeStyle'
import { EditorChrome } from './types'

export type { EditorChrome, EditorShell } from './types'

/**
 * Весь редакторский хром одним модулем. Приложение загружает его через
 * import('@procraft/lms-front-redactor/dist/editorChrome') только в режиме
 * правки и передаёт в LmsFrontRedactor пропом editorChrome.
 */
export const editorChrome: EditorChrome = {
  ComponentWrapper: RedactorComponentWrapper,
  HtmlTagEditors: {
    Style,
    Script,
    RelStylesheet,
  },
  HtmlTagContentEditable,
  ContentEditableProxy: EditableContentProxy,
  AccordionAddItem,
  HeadEditor,
  properties: {
    Img: ImgProperties,
    Button: ButtonProperties,
    Video: VideoProperties,
  },
  AddWidgetCatalog,
  StateEditor: LmsFrontRedactorStateEditor,
  EditModeStyle,
}
