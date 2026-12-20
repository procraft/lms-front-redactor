import { RedactorComponentObject } from '../RedactorComponent/interfaces'

type TreeObject = Readonly<RedactorComponentObject>

export type SectionColumnCount = 1 | 2 | 3 | 4

export const SECTION_COLUMN_COUNTS: SectionColumnCount[] = [1, 2, 3, 4]

/**
 * Ширина колонок как в каталоге раскладок: repeat(2, 6fr), repeat(3, 4fr), repeat(4, 3fr)
 */
const COLUMN_TEMPLATES: Record<Exclude<SectionColumnCount, 1>, string> = {
  2: 'repeat(2, 6fr)',
  3: 'repeat(3, 4fr)',
  4: 'repeat(4, 3fr)',
}

/**
 * Ручное размещение колонки в сетке («высокий блок», «широкий снизу»).
 * В равных колонках оно лишнее: создало бы неявные строки и столбцы.
 */
const PLACEMENT_STYLE_KEYS = [
  'gridRowStart',
  'gridRowEnd',
  'gridColumnStart',
  'gridColumnEnd',
  'gridRow',
  'gridColumn',
  'gridArea',
]

type Style = Record<string, unknown>

function getStyle(object: TreeObject): Style {
  const style = object.props?.style

  return style && typeof style === 'object' && !Array.isArray(style)
    ? (style as Style)
    : {}
}

export function isSectionNode(object: TreeObject): boolean {
  return object.component === 'Section'
}

/**
 * Секция-сетка, у которой все дети — колонки (Section)
 */
export function hasSectionColumns(object: TreeObject): boolean {
  const style = getStyle(object)
  const components = object.components ?? []

  return (
    isSectionNode(object) &&
    typeof style.gridTemplateColumns === 'string' &&
    components.length > 0 &&
    components.every(isSectionNode)
  )
}

/**
 * Сколько колонок у секции сейчас: число колонок сетки, у обычной секции — 1
 */
export function getSectionColumnCount(object: TreeObject): number {
  if (!hasSectionColumns(object)) {
    return 1
  }

  const template = String(getStyle(object).gridTemplateColumns)
  const repeat = /repeat\(\s*(\d+)\s*,/.exec(template)

  if (repeat) {
    return Number(repeat[1])
  }

  return template.trim().split(/\s+/).filter(Boolean).length || 1
}

function withoutPlacement(column: TreeObject): RedactorComponentObject {
  const style = { ...getStyle(column) }

  PLACEMENT_STYLE_KEYS.forEach((key) => delete style[key])

  const props = { ...column.props }

  if (Object.keys(style).length) {
    props.style = style
  } else {
    delete props.style
  }

  return { ...column, props, components: [...(column.components ?? [])] }
}

function flattenColumns(
  columns: RedactorComponentObject[]
): RedactorComponentObject[] {
  return columns.reduce<RedactorComponentObject[]>(
    (result, column) => result.concat(column.components),
    []
  )
}

function emptyColumn(): RedactorComponentObject {
  return { name: 'Section', component: 'Section', props: {}, components: [] }
}

/**
 * Новые props и дети секции с раскладкой в `count` равных колонок.
 * Содержимое колонок сохраняется по порядку; лишние колонки сливаются в
 * последнюю оставшуюся. Одна колонка — обычная секция без сетки, все
 * элементы прямо в ней (как «1 колонка» каталога). Остальное оформление
 * секции (фон, отступы, промежуток) не трогается.
 */
export function changeSectionColumns(
  section: TreeObject,
  count: SectionColumnCount
): Pick<RedactorComponentObject, 'props' | 'components'> {
  const columns: RedactorComponentObject[] = hasSectionColumns(section)
    ? (section.components ?? []).map(withoutPlacement)
    : [
        {
          ...emptyColumn(),
          components: [...(section.components ?? [])],
        },
      ]

  const style = { ...getStyle(section) }

  if (count === 1) {
    delete style.display
    delete style.gridTemplateColumns
    delete style.gridTemplateRows
    delete style.gridGap

    const props = { ...section.props }

    if (Object.keys(style).length) {
      props.style = style
    } else {
      delete props.style
    }

    return {
      props,
      components: flattenColumns(columns),
    }
  }

  const next = columns.slice(0, count)

  if (columns.length > count) {
    const last = next[count - 1]

    next[count - 1] = {
      ...last,
      components: [
        ...last.components,
        ...flattenColumns(columns.slice(count)),
      ],
    }
  }

  while (next.length < count) {
    next.push(emptyColumn())
  }

  delete style.gridTemplateRows

  return {
    props: {
      ...section.props,
      style: {
        ...(style as RedactorComponentObject['props']['style']),
        display: 'grid',
        gridTemplateColumns: COLUMN_TEMPLATES[count],
        ...(style.gap === undefined
          ? { gridGap: String(style.gridGap ?? '10px') }
          : {}),
      },
    },
    components: next,
  }
}
