import type React from 'react'

export type LmsFrontRedactorModalProps = {
  title: string | JSX.Element
  close: () => void
  buttons?: JSX.Element | (JSX.Element | null)[]
  secondaryButtons?: JSX.Element[]
  containerRef?: (el: HTMLDivElement) => void
  style?: React.CSSProperties

  /**
   * Окно редактора: нажатие в нём не заканчивает правку текста
   */
  'data-redactor--modal'?: boolean
}
