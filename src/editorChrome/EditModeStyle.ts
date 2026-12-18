import { createGlobalStyle } from 'styled-components'
import { redactor2ComponentAttributes } from '../styles'
import { HIDDEN_NODE_PROP } from '../helpers/hiddenNode'

/**
 * Стили правки в оболочке v2. LmsFrontRedactor выводит их только при
 * inEditMode и shell === 'v2'; посетитель их не получает.
 *
 * Скрытый в редакторе узел (HIDDEN_NODE_PROP): посетитель его не получает,
 * в правке он виден полупрозрачным с меткой «Скрыто». Обычный атрибут
 * hidden не трогаем: в правке узел скрыт так же, как у посетителя.
 */
export const EditModeStyle = createGlobalStyle`
  [${redactor2ComponentAttributes.component}][${HIDDEN_NODE_PROP}] {
    position: relative;
    opacity: 0.45;

    &::before {
      content: 'Скрыто';
      position: absolute;
      top: 4px;
      right: 4px;
      z-index: 1;
      padding: 2px 8px;
      border-radius: 4px;
      background: #0f172a;
      color: #ffffff;
      font: 500 12px/16px 'Inter', sans-serif;
      pointer-events: none;
    }
  }
`
