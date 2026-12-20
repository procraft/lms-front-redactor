/**
 * Начальное положение окон Modal2 в оболочке редактора v2.
 *
 * Оболочка v2 сдвигает сайт отступами `html` (верхняя панель, слева рейка и
 * дерево, справа панель свойств), а сами панели стоят `position: fixed` с
 * z-index 1250. Окно с позицией по умолчанию (top 20, left 150) уходит под них,
 * поэтому в v2 оно открывается внутри холста и над сайтом.
 */

/**
 * Выше панелей оболочки (1250), чтобы окно было над сайтом
 */
export const V2_MODAL_Z_INDEX = 1260

/**
 * Позиция по умолчанию из стилей Modal2Styled
 */
export const MODAL_DEFAULT_POSITION = { left: 150, top: 20 }

const GAP = 8

const MIN_SIZE = 200

export type CanvasInsets = {
  top: number
  right: number
  bottom: number
  left: number
}

export type ModalInitialPosition = {
  left: number
  top: number
  maxWidth: number
  maxHeight: number
}

/**
 * Позиция окна внутри холста: не левее и не выше отступов html, с запасом
 * 8 px, и не шире и не выше видимой части холста
 */
export function getV2InitialModalPosition(
  insets: CanvasInsets,
  viewport: { width: number; height: number },
  requested: { left?: number; top?: number } = {},
  avoid?: { rect: Pick<DOMRect, 'top' | 'bottom'>; height: number }
): ModalInitialPosition {
  const left = Math.max(
    requested.left ?? MODAL_DEFAULT_POSITION.left,
    insets.left + GAP
  )
  let top = Math.max(
    requested.top ?? MODAL_DEFAULT_POSITION.top,
    insets.top + GAP
  )

  if (avoid && top + avoid.height + GAP > avoid.rect.top) {
    // Над абзацем тесно. Для длинного блока оставляем окно в пределах холста.
    const lastTop = viewport.height - insets.bottom - GAP - avoid.height
    top = Math.max(top, Math.min(avoid.rect.bottom + GAP, lastTop))
  }

  return {
    left,
    top,
    maxWidth: Math.max(viewport.width - left - insets.right - GAP, MIN_SIZE),
    maxHeight: Math.max(viewport.height - top - insets.bottom - GAP, MIN_SIZE),
  }
}

const px = (value: string | undefined) => {
  const number = parseFloat(value ?? '')

  return Number.isFinite(number) ? number : 0
}

/**
 * Отступы холста: computed padding у document.documentElement
 */
export function readCanvasInsets(): CanvasInsets {
  if (typeof window === 'undefined') {
    return { top: 0, right: 0, bottom: 0, left: 0 }
  }

  const style = window.getComputedStyle(document.documentElement)

  return {
    top: px(style.paddingTop),
    right: px(style.paddingRight),
    bottom: px(style.paddingBottom),
    left: px(style.paddingLeft),
  }
}

/**
 * Окно во весь холст (fixed): от отступов html с запасом 8 px и над панелями
 * оболочки. Для окон, которые в v1 занимают весь экран («Для верстальщика»).
 */
export function getV2CanvasFrame(insets: CanvasInsets): {
  top: number
  right: number
  bottom: number
  left: number
  zIndex: number
} {
  return {
    top: insets.top + GAP,
    right: insets.right + GAP,
    bottom: insets.bottom + GAP,
    left: insets.left + GAP,
    zIndex: V2_MODAL_Z_INDEX,
  }
}
