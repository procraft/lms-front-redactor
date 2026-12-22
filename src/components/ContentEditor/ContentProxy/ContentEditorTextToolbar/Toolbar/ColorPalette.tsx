import React, { useCallback } from 'react'
import styled from 'styled-components'
import { applyTextColor, TextColorKind } from './textColor'

export type { TextColorKind }

const COLORS: Record<TextColorKind, { title: string; color: string }[]> = {
  foreColor: [
    { title: 'Красный', color: '#dc2626' },
    { title: 'Оранжевый', color: '#c2410c' },
    { title: 'Зелёный', color: '#047857' },
    { title: 'Синий', color: '#1d4ed8' },
    { title: 'Фиолетовый', color: '#7c3aed' },
    { title: 'Серый', color: '#64748b' },
  ],
  hiliteColor: [
    { title: 'Жёлтый', color: '#fef08a' },
    { title: 'Зелёный', color: '#bbf7d0' },
    { title: 'Голубой', color: '#bfdbfe' },
    { title: 'Розовый', color: '#fecdd3' },
    { title: 'Сиреневый', color: '#ddd6fe' },
    { title: 'Серый', color: '#e2e8f0' },
  ],
}

type ColorPaletteProps = { kind: TextColorKind; container: HTMLElement | null }

/**
 * Ряд цветов под кнопками. Нажатие не снимает выделение текста: mousedown
 * гасит тулбар
 */
export const ColorPalette: React.FC<ColorPaletteProps> = ({ kind, container }) => {
  const onClick = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) =>
      applyTextColor(kind, event.currentTarget.value || null, container),
    [container, kind]
  )

  return (
    <PaletteStyled role="group" aria-label={kind === 'foreColor' ? 'Цвет текста' : 'Цвет выделения'}>
      {COLORS[kind].map(({ title, color }) => (
        <button
          key={color}
          type="button"
          value={color}
          title={title}
          aria-label={title}
          style={{ backgroundColor: color }}
          onClick={onClick}
        />
      ))}
      <button type="button" className="reset" value="" onClick={onClick}>
        {kind === 'foreColor' ? 'Обычный цвет' : 'Без выделения'}
      </button>
    </PaletteStyled>
  )
}

const PaletteStyled = styled.div`
  display: flex;
  flex-basis: 100%;
  align-items: center;
  gap: 8px;
  padding: 8px 4px 4px;

  && button {
    all: revert;
    box-sizing: border-box;
    width: 28px;
    min-width: 28px;
    height: 28px;
    min-height: 28px;
    padding: 0;
    border: 1px solid rgba(30, 41, 59, 0.2);
    border-radius: 6px;
    cursor: pointer;

    &:hover,
    &:focus-visible {
      outline: 2px solid #2563eb;
      outline-offset: 1px;
    }

    &.reset {
      width: auto;
      padding: 0 10px;
      background: #ffffff;
      color: #1e293b;
      font: 13px/1 'Inter', sans-serif;
    }
  }
`
