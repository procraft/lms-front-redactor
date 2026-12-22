import type { CanvasInsets } from '../../../ui/Modal2/shellPosition'

/**
 * Высота ярлыка и тулбара над рамкой с зазором: одна строка (ярлык слева,
 * тулбар справа) и две строки в узком режиме (тулбар над ярлыком)
 */
export const CHROME_ROW_HEIGHT = 32
export const CHROME_NARROW_HEIGHT = 56

// In a narrow column the toolbar can cover the entire heading immediately
// above the selected paragraph. Use the nearest clear gap within the column,
// keeping the toolbar on screen and no more than three toolbar heights away.
export function toolbarLift(
  element: HTMLElement,
  top: number,
  height: number,
  canvasTop: number
) {
  const host = element.closest('[role="text-block-widget"]') ?? element
  let edge = top
  for (
    let previous = host.previousElementSibling;
    previous;
    previous = previous.previousElementSibling
  ) {
    const box = previous.getBoundingClientRect()
    if (box.bottom <= edge - height - 8 || box.bottom > edge) break
    if (box.top < canvasTop + height + 8 || top - box.top > 3 * height) return 0
    edge = box.top
  }
  return top - edge
}

// A heading above the grid can extend into the first column's toolbar.
// Measure just the letters, since the heading box fills the entire row.
export function columnToolbarShift(
  element: HTMLElement,
  left: number,
  right: number,
  top: number,
  canvasRight: number
) {
  const grid = element.parentElement
  if (!grid?.style.gridTemplateColumns || element.previousElementSibling) return 0
  const previous = grid.previousElementSibling
  const tags = 'h1,h2,h3,h4,h5,h6'
  const heading = previous?.matches(tags) ? previous : previous?.querySelector(tags)
  if (!heading) return 0
  const range = document.createRange()
  range.selectNodeContents(heading)
  const text = range.getBoundingClientRect?.()
  if (!text || text.bottom <= top || text.left >= right) return 0
  const shift = text.right + 8 - left
  const limit = Math.min(canvasRight, grid.getBoundingClientRect().right)
  return shift > 0 && shift <= right - left && right + shift <= limit ? shift : 0
}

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
  toolbarHeight,
  viewportHeight,
  insets,
}: {
  top: number
  bottom: number
  narrow: boolean
  toolbarHeight?: number
  viewportHeight: number
  insets: CanvasInsets
}): ChromePlacement {
  const needed = toolbarHeight
    ? toolbarHeight + 8
    : narrow
    ? CHROME_NARROW_HEIGHT
    : CHROME_ROW_HEIGHT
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
    insideOffset: Math.max(
      0,
      Math.min(visibleTop - top, bottom - top - needed)
    ),
  }
}
