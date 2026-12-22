export type TextColorKind = 'foreColor' | 'hiliteColor'

/** Цвет, которого нет в палитре: по нему находим ровно выделенные фрагменты */
const MARKER = '#010203'
const MARKER_RGB = 'rgb(1, 2, 3)'

/**
 * Красит выделенный текст. null снимает цвет: у браузера такой команды нет,
 * поэтому выделение сначала получает цвет-метку, затем метка убирается вместе
 * с цветом вложенных фрагментов.
 */
export function applyTextColor(
  kind: TextColorKind,
  color: string | null,
  container: HTMLElement | null
) {
  // Цвет — в style, а не в теге font. Остальные кнопки ждут прежний режим.
  document.execCommand('styleWithCSS', false, 'true')
  document.execCommand(kind, false, color ?? MARKER)
  document.execCommand('styleWithCSS', false, 'false')

  if (color !== null || !container) return

  const property = kind === 'foreColor' ? 'color' : 'background-color'
  Array.from(container.querySelectorAll<HTMLElement>('[style]'))
    .filter((node) => node.style.getPropertyValue(property) === MARKER_RGB)
    .forEach((node) =>
      [node, ...Array.from(node.querySelectorAll<HTMLElement>('[style]'))].forEach((item) => {
        item.style.removeProperty(property)
        if (!item.getAttribute('style')) item.removeAttribute('style')
      })
    )
}
