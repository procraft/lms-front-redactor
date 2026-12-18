import styled from 'styled-components'

export const SectionStyled = styled.div`
  /**
   * Раскладка колонок хранится в style секции. На телефоне три и четыре
   * колонки не помещаются: ставим их друг под другом. Две колонки остаются.
   */
  @media (max-width: 600px) {
    &[style*='repeat(3'],
    &[style*='repeat(4'] {
      grid-template-columns: 1fr !important;
      grid-template-rows: auto !important;

      > * {
        grid-column: auto !important;
        grid-row: auto !important;
      }
    }
  }
`

/**
 * Только в режиме редактирования: посетителям пустая секция не выводит ничего
 */
export const SectionEmptyPlaceholderStyled = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  min-height: 72px;
  margin: 0;
  padding: 8px;
  border: 1px dashed #93c5fd;
  border-radius: 6px;
  background: rgba(239, 246, 255, 0.85);
  color: #1d4ed8;
  font: 500 14px/1.3 'Inter', sans-serif;
  text-transform: none;
  letter-spacing: normal;
  cursor: pointer;

  > span {
    font-size: 18px;
    line-height: 1;
  }

  &:hover,
  &:focus-visible {
    background: #dbeafe;
    border-color: #2563eb;
  }
`
