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
  padding: 4px 0;
  border-radius: 6px;
  background: #ffffff;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.16);
  pointer-events: all;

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
    white-space: nowrap;
    cursor: pointer;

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

  && > .menu-group {
    padding: 8px 12px 2px;
    color: #64748b;
    font: 500 12px/1.3 'Inter', sans-serif;
    border-top: 1px solid #e2e8f0;
    margin-top: 4px;
  }
`
