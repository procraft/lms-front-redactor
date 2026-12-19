import React from 'react'
import styled from 'styled-components'
import { RedactorComponentObject } from '../../../../RedactorComponent/interfaces'

/**
 * Схема раскладки: серые прямоугольники колонок в той же сетке, что у
 * секции. Не рендерит Section: в панели каталога v2 нет контекста редактора,
 * без него вложенные колонки не выводятся и схема становится одной полосой.
 */
const LayoutPreviewStyled = styled.div`
  .cell {
    min-height: 20px;
    background: #ddd;
  }

  > .cell {
    width: 60%;
  }
`

function renderNode(
  node: RedactorComponentObject,
  key: number | string
): JSX.Element {
  const children = node.components ?? []
  const style = (node.props?.style ?? undefined) as
    | React.CSSProperties
    | undefined

  return (
    <div key={key} className={children.length ? 'grid' : 'cell'} style={style}>
      {children.map((child, index) => renderNode(child, index))}
    </div>
  )
}

export const LayoutPreview: React.FC<{ component: RedactorComponentObject }> =
  ({ component }) => (
    <LayoutPreviewStyled aria-hidden="true">
      {renderNode(component, 'root')}
    </LayoutPreviewStyled>
  )
