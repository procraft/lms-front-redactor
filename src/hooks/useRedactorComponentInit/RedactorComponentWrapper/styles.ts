import styled, { createGlobalStyle } from 'styled-components'

export const RedactorComponentWrapperButtonsStyled = styled.div`
  > * {
    margin: 0 2px;
  }

  /* Подсказка появляется сразу по наведению и фокусу, без задержки title */
  [data-tooltip] {
    position: relative;
    overflow: visible;

    &:hover::after,
    &:focus-visible::after {
      content: attr(data-tooltip);
      position: absolute;
      top: calc(100% + 6px);
      right: 0;
      z-index: 1;
      padding: 4px 8px;
      border-radius: 4px;
      background: #252424;
      color: #ffffff;
      font: 500 12px/1.3 'Inter', sans-serif;
      text-transform: none;
      letter-spacing: normal;
      white-space: nowrap;
      pointer-events: none;
    }
  }
`

export const WRAPPER_ATTRIBUTE = 'data-redactor--wrapper'
export const WRAPPER_STATE_ATTRIBUTE = 'data-redactor--wrapper-state'
export const WRAPPER_TITLE_INSIDE_ATTRIBUTE =
  'data-redactor--wrapper-title-inside'
export const WRAPPER_TITLE_BELOW_ATTRIBUTE = 'data-redactor--wrapper-title-below'

export const RedactorComponentWrapperStyled = styled.div`
  height: 100%;
  white-space: nowrap;

  /*
   * Тулбар снаружи рамки с зазором 4 px: над ней (по умолчанию), под ней
   * (сверху нет места) или внутри у видимого края (элемент во весь экран).
   * Место выбирает getChromePlacement.
   */
  ${RedactorComponentWrapperButtonsStyled} {
    position: absolute;
    bottom: calc(100% + 4px);
    right: var(--redactor-toolbar-right, 14px);
    display: flex;
  }

  [${WRAPPER_TITLE_BELOW_ATTRIBUTE}] & ${RedactorComponentWrapperButtonsStyled} {
    bottom: auto;
    top: calc(100% + 4px);
  }

  [${WRAPPER_TITLE_INSIDE_ATTRIBUTE}] & ${RedactorComponentWrapperButtonsStyled} {
    bottom: auto;
    top: calc(var(--redactor-inside-offset, 0px) + 4px);
  }

  && .studio-toolbar {
    align-items: center;
    width: max-content;
    padding: 3px;
    gap: 2px;
    border-radius: 10px;
    border: 1px solid #d5dce7;
    background: #fff;
    box-shadow: 0 2px 8px rgba(20, 40, 80, 0.14);
    pointer-events: auto;
    > * { margin: 0; }
  }

  && .studio-insert, && .studio-duplicate, && .studio-more {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-width: 32px;
    height: 32px;
    padding: 0 8px;
    margin: 0;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: #1d46b8;
    font: 600 13px/1 'Inter', sans-serif;
    letter-spacing: normal;
    text-transform: none;
    box-shadow: none;
    white-space: nowrap;

    &:hover, &:focus-visible, &[aria-expanded='true'] {
      background: #eaf0ff;
    }
  }

  && .studio-insert {
    background: #edf2ff;
    color: #234add;
    font-weight: 500;
    &:hover, &:focus-visible { background: #dce6ff; }
  }

  && .studio-duplicate, && .studio-more {
    padding: 0;
    color: #334155;
    font-size: 20px;
  }

  && .studio-duplicate[data-tooltip]::after {
    right: -36px;
    width: 166px;
    white-space: normal;
    text-align: left;
    padding: 8px;
    line-height: 1.35;
  }

  && .studio-toolbar > button + div {
    padding-left: 3px;
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 7px;
      height: 18px;
      border-left: 1px solid #dce3ee;
    }
  }

  button {
    pointer-events: all;
    cursor: pointer;
  }
`

export const RedactorComponentWrapperGlobalStyled = createGlobalStyle`
  /*
   * Рамка компонента. Наведение — тонкая рамка с лёгкой заливкой, выделение —
   * толстая рамка без заливки. Белый контур снаружи и внутри оставляет рамку
   * видимой на тёмном фоне. Рамка рисуется внутрь границ элемента (inset),
   * поэтому не налезает на соседей.
   */
  [${WRAPPER_ATTRIBUTE}] {
    box-sizing: border-box;

    &::before {
      content: '';
      position: absolute;
      inset: 0;
      box-sizing: border-box;
      pointer-events: none;
    }

    > [data-redactor--wrapper-title] {
      position: absolute;
      left: 0;
      bottom: 100%;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      padding: 2px 6px;
      font: 500 12px/1.4 'Inter', sans-serif;
      color: #ffffff;
      border-radius: 3px 3px 0 0;
      display: none;
    }

    &[${WRAPPER_TITLE_INSIDE_ATTRIBUTE}] > [data-redactor--wrapper-title] {
      bottom: auto;
      top: var(--redactor-inside-offset, 0px);
      border-radius: 0 0 3px 0;
    }

    &[${WRAPPER_TITLE_BELOW_ATTRIBUTE}] > [data-redactor--wrapper-title] {
      bottom: auto;
      top: 100%;
      border-radius: 0 0 3px 3px;
    }

    &[${WRAPPER_STATE_ATTRIBUTE}='hovered'] {
      z-index: 999 !important;

      &::before {
        border: 1px solid #3b82f6;
        background: rgba(59, 130, 246, 0.08);
        box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.85),
          inset 0 0 0 1px rgba(255, 255, 255, 0.5);
      }

      > [data-redactor--wrapper-title] {
        display: block;
        background: #3b82f6;
      }
    }

    &[${WRAPPER_STATE_ATTRIBUTE}='active'] {
      &::before {
        border: 2px solid #335cdc;
        inset: -2px;
        border-radius: 3px;
        box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.9),
          inset 0 0 0 1px rgba(255, 255, 255, 0.6);
      }
    }
  }
`
