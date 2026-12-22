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

// The legacy builder serialized the statistics grid and its columns as divs
// with a shared generated class. Never treat an arbitrary CSS grid as a Section.
export function isLegacyGrid(object: TreeObject): boolean {
  const style = getStyle(object)
  const className = object.props?.className
  const columns = object.components ?? []
  return object.component === 'HtmlTag' && object.props?.tag === 'div' &&
    !object.props.role && !object.id && style.display === 'grid' &&
    /^repeat\(\s*[234]\s*,\s*\d+fr\s*\)$/.test(String(style.gridTemplateColumns)) &&
    typeof className === 'string' && /(^|\s)sc-[a-zA-Z]+\s+\w+/.test(className) &&
    columns.every(column => column.component === 'HtmlTag' && column.props?.tag === 'div' &&
      !column.props.role && !column.id && column.props.className === className) &&
    columns.some(column => column.components?.some(child => child.props?.role === 'text-block-widget'))
}

function asSection(object: TreeObject): RedactorComponentObject {
  const props = { ...object.props }
  delete props.tag
  return { ...object, component: 'Section', props, name: object.name === 'HtmlTag' ? 'Section' : object.name }
}

// Keep the destination grid recognizable when pasting a column copied from
// a different template. Only the new column adopts the destination format.
export function columnForGrid(
  grid: TreeObject,
  column: RedactorComponentObject
): RedactorComponentObject {
  if (isLegacyGrid(grid)) {
    return {
      ...column,
      component: 'HtmlTag',
      name: column.name === 'Section' ? 'HtmlTag' : column.name,
      props: { ...column.props, tag: 'div', className: grid.props.className },
    }
  }
  return isSectionNode(column) ? column : asSection(column)
}

/**
 * Секция-сетка, у которой все дети — колонки (Section)
 */
export function hasSectionColumns(object: TreeObject): boolean {
  const style = getStyle(object)
  const components = object.components ?? []

  return isLegacyGrid(object) || (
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
): Pick<RedactorComponentObject, 'props' | 'components'> & Partial<RedactorComponentObject> {
  if (isLegacyGrid(section)) {
    const converted = { ...asSection(section), components: section.components.map(asSection) }
    return { ...converted, ...changeSectionColumns(converted, count) }
  }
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

/**
 * «На телефоне» (до 600 px и холст телефона редактора): колонки секции в
 * столбик или рядом. Хранится атрибутом секции, его же читает CSS SectionStyled.
 */
export const SECTION_MOBILE_PROP = 'data-lms-mobile'

export type SectionMobileLayout = 'stack' | 'row'

/**
 * Поведение без атрибута, как у правила SectionStyled: в столбик встают только
 * repeat(3, …) и repeat(4, …), остальные сетки (2 колонки, 2fr 8fr 2fr) остаются рядом.
 * Правило SectionStyled действует только на Section: старая div-сетка (isLegacyGrid)
 * без атрибута у посетителя стоит рядом при любом числе колонок.
 */
export function getDefaultSectionMobileLayout(object: TreeObject): SectionMobileLayout {
  return isSectionNode(object) && /^repeat\([34],/.test(String(getStyle(object).gridTemplateColumns ?? ''))
    ? 'stack'
    : 'row'
}

export function getSectionMobileLayout(object: TreeObject): SectionMobileLayout {
  const value = object.props?.[SECTION_MOBILE_PROP]

  return value === 'stack' || value === 'row'
    ? value
    : getDefaultSectionMobileLayout(object)
}

export function withSectionMobileLayout(
  props: RedactorComponentObject['props'],
  value: SectionMobileLayout
): RedactorComponentObject['props'] {
  return { ...props, [SECTION_MOBILE_PROP]: value }
}

/**
 * Новая секция из каталога раскладок: колонки на телефоне в столбик при любом
 * их числе. Секция без сетки возвращается как есть.
 */
export function withNewSectionMobileLayout<T extends TreeObject>(object: T): T {
  if (typeof getStyle(object).gridTemplateColumns !== 'string') {
    return object
  }

  return { ...object, props: withSectionMobileLayout(object.props, 'stack') }
}
