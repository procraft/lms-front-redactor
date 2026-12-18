import { createGlobalStyle } from 'styled-components'
import { redactor2ComponentAttributes } from '../styles'

/**
 * Стили правки в оболочке v2. LmsFrontRedactor выводит их только при
 * inEditMode и shell === 'v2'; посетитель их не получает.
 *
 * Скрытый узел (атрибут hidden): у посетителя его нет (display: none
 * браузера), в правке он виден полупрозрачным с меткой «Скрыто».
 * :where — нулевая специфичность: display из стилей самого узла и из style
 * важнее, правило только отменяет display: none браузера.
 */
export const EditModeStyle = createGlobalStyle`
  :where([${redactor2ComponentAttributes.component}][hidden]) {
    display: block;
  }

  [${redactor2ComponentAttributes.component}][hidden] {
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
