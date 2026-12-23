import { createGlobalStyle } from 'styled-components'
import { redactor2ComponentAttributes } from '../styles'
import { CATALOG_VIDEO_PROP } from '../helpers/emptyVideo'
import { FORMULA_PROP } from '../helpers/formula'
import { HIDDEN_NODE_PROP } from '../helpers/hiddenNode'

/**
 * Стили правки. LmsFrontRedactor выводит их только при inEditMode;
 * посетитель их не получает.
 *
 * Скрытый в редакторе узел (HIDDEN_NODE_PROP): посетитель его не получает,
 * в правке он виден полупрозрачным с меткой «Скрыто». Обычный атрибут
 * hidden не трогаем: в правке узел скрыт так же, как у посетителя.
 */
export const EditModeStyle = createGlobalStyle`
  /* Рамка выделения строчного узла ниже дроби: в правке формула — блок в строке */
  [${FORMULA_PROP}] {
    display: inline-block;
  }

  /* Клик по проигрывателю выделяет блок, а не запускает ролик */
  iframe[${CATALOG_VIDEO_PROP}] {
    display: block;
    width: 100%;
    height: 100%;
    border: 0;
    background: #f1f5f9;
    pointer-events: none;
  }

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
