/**
 * Прокрутить к элементу, если он не виден целиком: вставленный блок,
 * выделенный по объекту. Видимая область учитывает отступы `html`, которыми
 * оболочка v2 сдвигает сайт под свою верхнюю панель.
 */
export function scrollIntoViewIfNeeded(element: HTMLElement): void {
  if (typeof window === 'undefined' || !element.isConnected) {
    return
  }

  const rect = element.getBoundingClientRect()
  const html = document.documentElement
  const style = window.getComputedStyle(html)
  const top = parseFloat(style.paddingTop) || 0
  const bottom = window.innerHeight - (parseFloat(style.paddingBottom) || 0)

  if (rect.top >= top && rect.bottom <= bottom) {
    return
  }

  const area = bottom - top

  /**
   * Высокий блок, который уже виден частично (родитель по Esc), не дёргаем
   */
  if (rect.height > area && rect.bottom > top && rect.top < bottom) {
    return
  }

  /**
   * Не помещается — к началу видимой области (под панелью оболочки),
   * иначе — по центру
   */
  const offset =
    rect.height > area ? top + 16 : top + (area - rect.height) / 2

  window.scrollTo({
    top: Math.max(window.scrollY + rect.top - offset, 0),
    behavior: 'smooth',
  })
}
