import type React from 'react'
import styled from 'styled-components'

/**
 * Пункт каталога: role="menuitem" в контейнере role="menu". Перебивает
 * прежние служебные role (addButton, addImage…) и у кнопок приложения.
 * Доступное имя — текст пункта (иконки без текста).
 */
export const AddWidgetModalButtonStyled = styled.button.attrs(() => ({
  role: 'menuitem' as React.AriaRole,
  type: 'button' as 'button' | 'submit' | 'reset',
}))`
  display: flex;
  align-items: center;
  cursor: pointer;
  border: none;
  padding: 8px 4px;
  font-family: 'Inter', sans-serif;
  font-style: normal;
  font-weight: 400;
  font-size: 14px;
  line-height: 100%;
  background-color: transparent;

  &:hover {
    background-color: rgba(59, 130, 246, 0.2);
  }

  & svg {
    margin-right: 8px;
  }
`

/**
 * Каталог в левой панели v2: 292 px, полезных около 260
 */
export const AddWidgetCatalogStyled = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: #0f172a;
  font-family: 'Inter', sans-serif;

  .tabs {
    display: flex;
    gap: 4px;
    padding: 2px;
    border-radius: 8px;
    background: #f1f5f9;
  }

  .tab {
    flex: 1 1 0;
    min-height: 32px;
    border: none;
    border-radius: 6px;
    background: transparent;
    color: #475569;
    font: 500 13px/1.2 'Inter', sans-serif;
    cursor: pointer;

    &.active {
      background: #ffffff;
      color: #0f172a;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.12);
    }
  }

  .vidgets {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;

    & > button {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 6px;
      min-height: 72px;
      padding: 8px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      text-align: center;
      line-height: 1.2;
      /* Перенос по словам; слово длиннее плитки — по слогам (lang="ru") */
      overflow-wrap: normal;
      word-break: normal;
      hyphens: auto;

      & svg {
        margin-right: 0;
        flex-shrink: 0;
      }
    }
  }

  .layouts {
    display: flex;
    flex-direction: column;
    gap: 8px;

    & > button {
      display: block;
      width: 100%;
      padding: 8px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      background: #ffffff;
      text-align: left;

      &:hover {
        border-color: #3b82f6;
      }

      .caption {
        max-width: none;
      }
    }
  }
`
