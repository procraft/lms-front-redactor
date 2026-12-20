/**
 * Та же проверка, что делает React перед document.createElement:
 * на невалидном имени React бросает ошибку и роняет всю страницу (в том числе SSR).
 */
const VALID_TAG_REGEX = /^[a-zA-Z][a-zA-Z:_.\-\d]*$/

export function isValidTagName(tag: unknown): tag is string {
  return typeof tag === 'string' && VALID_TAG_REGEX.test(tag)
}

function kebabToCamelCase(value: string): string {
  return value.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())
}

/**
 * React принимает style только объектом, на строке бросает ошибку.
 * Строку из HTML переводим в объект; прочие значения не объекты отбрасываем.
 */
export function normalizeStyleProp(
  style: unknown
): Record<string, string> | object | undefined {
  if (style == null) {
    return undefined
  }

  if (typeof style === 'string') {
    const result: Record<string, string> = {}

    for (const declaration of style.split(';')) {
      const separator = declaration.indexOf(':')

      if (separator === -1) {
        continue
      }

      const property = declaration.slice(0, separator).trim()
      const value = declaration.slice(separator + 1).trim()

      if (!property || !value) {
        continue
      }

      const key = property.startsWith('--')
        ? property
        : kebabToCamelCase(property.toLowerCase().replace(/^-ms-/, 'ms-'))

      result[key] = value
    }

    return result
  }

  if (typeof style === 'object' && style !== null && !Array.isArray(style)) {
    return style
  }

  return undefined
}

/**
 * className узла вместе с HTML-атрибутом `class` из старых данных
 */
export function mergeClassNames(
  className: unknown,
  classAttribute: unknown
): string | undefined {
  const parts = [className, classAttribute].filter(
    (value): value is string => typeof value === 'string' && !!value.trim()
  )

  return parts.length ? parts.join(' ') : undefined
}
