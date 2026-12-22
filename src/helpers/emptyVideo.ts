import type { RedactorComponentObject } from '../RedactorComponent/interfaces'

type Block = Readonly<RedactorComponentObject>

/** Причина в атрибуте data-lms-unconfigured: по нему приложение предупреждает перед публикацией. */
export const EMPTY_VIDEO_REASON = 'noVideo'

const EMPTY_VIDEO_LINES = ['Видео не выбрано', 'Посетители не увидят этот блок']

/**
 * Пустое видео на холсте — тот же `video`: другой элемент на его месте сбросил бы
 * выделение, когда файл выбран. Вид задаёт GlobalStyle. Это не данные блока:
 * из HTML-кода их убирает NodeToHtml.
 */
export const EMPTY_VIDEO_PROPS = {
  'aria-label': EMPTY_VIDEO_LINES.join('. '),
  'data-lms-unconfigured': EMPTY_VIDEO_REASON,
}

export const isEmptyVideoElement = (element: Element) =>
  element.getAttribute('data-lms-unconfigured') === EMPTY_VIDEO_REASON

export const EMPTY_VIDEO_IMAGE =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" font-family="Inter, sans-serif" text-anchor="middle" fill="#475569">' +
      `<text x="160" y="86" font-size="16" font-weight="600">${EMPTY_VIDEO_LINES[0]}</text>` +
      `<text x="160" y="110" font-size="14">${EMPTY_VIDEO_LINES[1]}</text></svg>`
  )

/** Метка видео из каталога. Без неё видео могло прийти из HTML сайта, и файл ему ставит скрипт */
export const CATALOG_VIDEO_PROP = 'data-lms-video'

const hasFile = (object: Block | null) => !!(object?.props?.src || object?.props?.['data-src'])

/**
 * Видео из каталога, для которого не выбран файл: посетителю был бы виден
 * пустой чёрный прямоугольник
 */
export function isEmptyVideoNode(object: Block | null | undefined): boolean {
  return (
    !!object?.props?.[CATALOG_VIDEO_PROP] &&
    !object.id &&
    String(object.props.tag).toLowerCase() === 'video' &&
    !hasFile(object) &&
    !(object.components ?? []).some(hasFile)
  )
}

const targets = new WeakMap<Element, Block>()

/** Блок, которому принадлежит заглушка на холсте. */
export function setEmptyVideoTarget(element: Element, object: Block) {
  targets.set(element, object)
}

export function getEmptyVideoTarget(element: Element): Block | undefined {
  return targets.get(element)
}
