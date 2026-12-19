/**
 * Кнопка-ссылка. Новая кнопка из каталога несёт LINK_BUTTON_PROP и с заданным
 * адресом (`data-href`) выводится тегом `<a href>`: переход работает без JS,
 * ссылку видят поисковики. Сохранённые раньше кнопки признака не имеют и
 * выводятся `<button>` с переходом по клику, как прежде.
 *
 * В модели тег остаётся `button`: форма свойств, тулбар и подписи не меняются.
 */
export const LINK_BUTTON_PROP = 'data-lms-link-button'

/**
 * «Открывать в новой вкладке»
 */
export const NEW_TAB_PROP = 'data-lms-new-tab'

type Props = Record<string, unknown> | null | undefined

export type LinkButtonAttributes = {
  href: string
  target?: '_blank'
  rel?: 'noopener'
}

/**
 * Новая кнопка (из каталога): в правке всегда `<a>`, чтобы элемент не
 * пересоздавался, пока владелец вводит адрес (выделение бы слетело)
 */
export function isLinkButton(props: Props): boolean {
  return !!props?.[LINK_BUTTON_PROP]
}

/**
 * Атрибуты ссылки для кнопки или null, если кнопка выводится как `<button>`
 */
export function getLinkButtonAttributes(
  props: Props
): LinkButtonAttributes | null {
  if (!props?.[LINK_BUTTON_PROP]) {
    return null
  }

  const href =
    typeof props['data-href'] === 'string' ? props['data-href'].trim() : ''

  if (!href) {
    return null
  }

  return props[NEW_TAB_PROP]
    ? { href, target: '_blank', rel: 'noopener' }
    : { href }
}

/**
 * Свойства тега без служебных признаков кнопки-ссылки: в `<a>` они не нужны
 */
export function omitLinkButtonProps<T extends Record<string, unknown>>(
  props: T
): Omit<T, typeof LINK_BUTTON_PROP | typeof NEW_TAB_PROP | 'data-href'> {
  const rest = { ...props }

  delete rest[LINK_BUTTON_PROP]
  delete rest[NEW_TAB_PROP]
  delete rest['data-href']

  return rest
}
