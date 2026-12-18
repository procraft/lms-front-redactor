/**
 * Ведёт ли ссылка на страницу этого же сайта (или это якорь, телефон, почта).
 * Такие ссылки открываются в той же вкладке.
 */
export function isSameTabLink(
  href: string | null | undefined,
  origin?: string
): boolean {
  const value = (href ?? '').trim()

  if (!value) {
    return true
  }

  if (value.startsWith('//')) {
    return false
  }

  if (value.startsWith('/') || value.startsWith('#')) {
    return true
  }

  if (/^(mailto|tel):/i.test(value)) {
    return true
  }

  /**
   * Без протокола — относительный адрес
   */
  if (!/^[a-z][a-z0-9+.-]*:/i.test(value)) {
    return true
  }

  if (!origin) {
    return false
  }

  try {
    return new URL(value).origin === origin
  } catch (_error) {
    return false
  }
}

export type LinkTargetAttributes = {
  target: '_blank' | null
  rel: 'noopener' | null
}

/**
 * Внешняя ссылка открывается в новой вкладке с rel="noopener",
 * внутренняя — в той же, без этих атрибутов
 */
export function getLinkTargetAttributes(
  href: string | null | undefined,
  origin?: string
): LinkTargetAttributes {
  return isSameTabLink(href, origin)
    ? { target: null, rel: null }
    : { target: '_blank', rel: 'noopener' }
}

/**
 * Проставляет ссылке target и rel по её адресу
 */
export function applyLinkTarget(anchor: HTMLAnchorElement, origin?: string) {
  const { target, rel } = getLinkTargetAttributes(
    anchor.getAttribute('href'),
    origin
  )

  if (target) {
    anchor.setAttribute('target', target)
  } else {
    anchor.removeAttribute('target')
  }

  if (rel) {
    anchor.setAttribute('rel', rel)
  } else {
    anchor.removeAttribute('rel')
  }
}
