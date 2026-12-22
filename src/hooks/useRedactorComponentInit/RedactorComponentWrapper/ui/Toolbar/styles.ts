import styled from 'styled-components'

/**
 * Кнопка «⋯» тулбара v2 и её меню
 */
export const ToolbarMoreStyled = styled.div`
  position: relative;
  display: inline-flex;
`

export const ToolbarMoreMenuStyled = styled.div`
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  z-index: 2;
  min-width: 220px;
  box-sizing: border-box;
  overflow-y: auto;
  padding: 4px 0;
  border-radius: 6px;
  background: #ffffff;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.16);
  pointer-events: all;

  .studio-toolbar & {
    width: min(276px, calc(100vw - 16px));
    min-width: 0;
    border: 1px solid #d5dce7;
    border-radius: 10px;
    overscroll-behavior: contain;
    padding: 4px;
    box-shadow: 0 10px 24px rgba(15, 23, 42, 0.12),
      0 2px 6px rgba(15, 23, 42, 0.06);

    > hr {
      height: 1px;
      border: 0;
      margin: 4px;
      background: #e4e9f1;
    }
  }

  && > button {
    display: block;
    width: 100%;
    height: auto;
    min-height: 32px;
    padding: 6px 12px;
    border: none;
    border-radius: 0;
    background: transparent;
    color: #0f172a;
    font: 400 14px/1.3 'Inter', sans-serif;
    text-align: left;
    white-space: normal;
    overflow-wrap: anywhere;
    text-transform: none;
    letter-spacing: normal;
    box-shadow: none;
    cursor: pointer;

    .studio-toolbar & {
      display: flex;
      align-items: center;
      gap: 10px;
      font: 500 13px/1.35 'Inter', sans-serif;
      color: #23324a;
      padding: 8px 10px;
      border-radius: 6px;
      min-height: 34px;

      > svg {
        flex: 0 0 16px;
      }
      > kbd {
        margin-left: auto;
        font-size: 12px;
        white-space: nowrap;
      }
      &[data-command='remove']:enabled {
        color: #b42318;
      }
      &[data-command='remove']:enabled:hover,
      &[data-command='remove']:enabled:focus-visible {
        background: #fef2f2;
      }
      &[role='menuitemradio'] {
        padding-left: 36px;
        position: relative;
      }
      &[aria-checked='true']::before {
        position: absolute;
        left: 13px;
        color: #2450cc;
      }
    }

    &:hover,
    &:focus-visible {
      background: rgba(37, 99, 235, 0.08);
    }

    &:disabled {
      color: #94a3b8;
      cursor: default;
      background: transparent;
    }

    &[aria-checked='true']::before {
      content: '✓ ';
    }

    > kbd {
      float: right;
      margin-left: 16px;
      color: #94a3b8;
      font: inherit;
      font-size: 12px;
    }
  }

  && > .html-hint {
    max-width: 100%;
    padding-bottom: 6px;
  }

  && > .menu-group {
    white-space: normal;
    padding: 8px 12px 2px;
    color: #64748b;
    font: 500 12px/1.3 'Inter', sans-serif;
    border-top: 1px solid #e2e8f0;
    margin-top: 4px;
  }
`
