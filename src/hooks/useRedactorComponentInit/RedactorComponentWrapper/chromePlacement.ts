import type { CanvasInsets } from '../../../ui/Modal2/shellPosition'

/**
 * Высота ярлыка и тулбара над рамкой с зазором: одна строка (ярлык слева,
 * тулбар справа) и две строки в узком режиме (тулбар над ярлыком)
 */
export const CHROME_ROW_HEIGHT = 32
export const CHROME_NARROW_HEIGHT = 56

export type ChromePlacement = {
  /**
   * above — над рамкой, below — под ней, inside — внутри у видимого края
   */
  side: 'above' | 'below' | 'inside'

  /**
   * Для inside: насколько опустить ярлык и тулбар от верха рамки, чтобы они
   * были у верхнего края видимой части холста
   */
  insideOffset: number
}

/**
 * Где показать ярлык и тулбар выделенного элемента. Над рамкой, если сверху
 * хватает места до края холста (верхняя панель оболочки v2 — отступ html),
 * иначе под рамкой, а у элемента во весь экран — внутри.
 */
export function getChromePlacement({
  top,
  bottom,
  narrow,
  viewportHeight,
  insets,
}: {
  top: number
  bottom: number
  narrow: boolean
  viewportHeight: number
  insets: CanvasInsets
}): ChromePlacement {
  const needed = narrow ? CHROME_NARROW_HEIGHT : CHROME_ROW_HEIGHT
  const visibleTop = insets.top
  const visibleBottom = viewportHeight - insets.bottom

  if (top - needed >= visibleTop) {
    return { side: 'above', insideOffset: 0 }
  }

  if (bottom + needed <= visibleBottom) {
    return { side: 'below', insideOffset: 0 }
  }

  return {
    side: 'inside',
    insideOffset: Math.max(0, Math.min(visibleTop - top, bottom - top - needed)),
  }
}
