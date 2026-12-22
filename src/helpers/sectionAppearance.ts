import { normalizeStyleProp } from '../components/HtmlTag/helpers'
import { RedactorComponentObject } from '../RedactorComponent/interfaces'

type Props = RedactorComponentObject['props']
type Style = Record<string, unknown>

/**
 * Секция с внутренними отступами: у первого и последнего элемента убираются
 * внешние отступы темы, чтобы поля плашки были ровными (SectionStyled)
 */
export const SECTION_BOX_PROP = 'data-lms-box'

export type SectionFrame = 'none' | 'border' | 'stripe'
export type SectionPadding = 'none' | 'small' | 'medium' | 'large'

/**
 * Готовые фоны: accent — цвет рамки и полосы к этому фону
 */
export const SECTION_BACKGROUNDS = [
  { title: 'Голубой', color: '#eff6ff', accent: '#2563eb' },
  { title: 'Зелёный', color: '#ecfdf5', accent: '#059669' },
  { title: 'Жёлтый', color: '#fefce8', accent: '#d97706' },
  { title: 'Красный', color: '#fef2f2', accent: '#dc2626' },
  { title: 'Серый', color: '#f1f5f9', accent: '#64748b' },
  { title: 'Тёмный', color: '#1e293b', accent: '#60a5fa' },
] as const

const DEFAULT_ACCENT = '#2563eb'
const PADDINGS: Record<Exclude<SectionPadding, 'none'>, string> = {
  small: '16px',
  medium: 'clamp(16px, 3vw, 28px)',
  large: 'clamp(24px, 6vw, 64px)',
}
const RADIUS = '12px'
const OUTER_MARGIN = '16px'
const LIGHT_TEXT = '#ffffff'
const DARK_TEXT = '#1e293b'

const FRAME_KEYS = ['border', 'borderTop', 'borderRight', 'borderBottom', 'borderLeft', 'borderWidth', 'borderStyle', 'borderColor']
const PADDING_KEYS = ['padding', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft']

function getStyle(props: Props): Style {
  // У блоков из HTML стиль бывает строкой
  return { ...(normalizeStyleProp(props?.style) as Style | undefined) }
}

function withStyle(props: Props, style: Style): Props {
  const next = { ...props }
  delete next.style
  return Object.keys(style).length ? { ...next, style } : next
}

const drop = (style: Style, keys: string[]) => keys.forEach((key) => delete style[key])

export function isDarkColor(color: string): boolean {
  const hex = /^#([0-9a-f]{6})$/i.exec(color)?.[1]
  if (!hex) return false
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return (r * 299 + g * 587 + b * 114) / 1000 < 140
}

const isSet = (value: unknown) => !/^(0(px)?|none)?(\s|$)/.test(String(value ?? '').trim())

/** Пустая строка — фона нет; фон, заданный не здесь (градиент, картинка), возвращается как есть */
export function getSectionBackground(props: Props): string {
  const { backgroundImage, backgroundColor, background } = getStyle(props)
  return String([backgroundImage, backgroundColor, background].find(
    (value) => value && value !== 'none' && value !== 'transparent'
  ) ?? '')
}

const FRAME_WIDTHS = { border: '1px', stripe: '4px' }

/** null — рамка задана вручную: при смене фона её не трогаем */
export function getSectionFrame(props: Props): SectionFrame | null {
  const style = getStyle(props)
  const keys = FRAME_KEYS.filter((key) => isSet(style[key]))
  if (!keys.length) return 'none'
  const own = (key: string, width: string) =>
    keys.length === 1 && SECTION_BACKGROUNDS.some(({ accent }) => style[key] === `${width} solid ${accent}`)
  if (own('border', FRAME_WIDTHS.border)) return 'border'
  return own('borderLeft', FRAME_WIDTHS.stripe) ? 'stripe' : null
}

/** null — отступы заданы вручную и не совпадают ни с одним вариантом */
export function getSectionPadding(props: Props): SectionPadding | null {
  const style = getStyle(props)
  const found = (Object.keys(PADDINGS) as (keyof typeof PADDINGS)[]).find(
    (key) => PADDINGS[key] === style.padding
  )
  return found ?? (PADDING_KEYS.some((key) => style[key]) ? null : 'none')
}

function frameStyle(frame: SectionFrame, background: string): Style {
  const accent =
    SECTION_BACKGROUNDS.find((item) => item.color === background)?.accent ?? DEFAULT_ACCENT
  if (frame === 'border') return { border: `${FRAME_WIDTHS.border} solid ${accent}` }
  return frame === 'stripe' ? { borderLeft: `${FRAME_WIDTHS.stripe} solid ${accent}` } : {}
}

/**
 * Плашке нужны поля и скругление, а секции страницы ещё и просвет до соседних.
 * Без фона и рамки убираем только то, что поставили сами.
 */
function decorate(props: Props, style: Style, outer: boolean): Props {
  const background = getSectionBackground({ style })
  const frame = getSectionFrame({ style })
  const boxed = !!background || frame !== 'none'
  // Одной полосе без фона скругление загнуло бы концы
  const rounded = !!background || frame === 'border'
  const setOwn = (key: string, value: string, on: boolean) => {
    if (on && style[key] === undefined) style[key] = value
    else if (!on && style[key] === value) delete style[key]
  }
  setOwn('borderRadius', RADIUS, rounded)
  if (outer && style.margin === undefined) {
    setOwn('marginTop', OUTER_MARGIN, boxed)
    setOwn('marginBottom', OUTER_MARGIN, boxed)
  }
  const next = withStyle(props, style)
  return boxed && getSectionPadding(next) === 'none'
    ? withSectionPadding(next, 'medium')
    : next
}

/** outer — секция страницы, а не колонка */
export function withSectionBackground(props: Props, color: string, outer = true): Props {
  // «Без фона» у секции без фона: менять нечего
  if (color === getSectionBackground(props)) return props
  const style = getStyle(props)
  const frame = getSectionFrame(props)
  // Цвет текста, заданный вручную, остаётся
  if (getSectionBackground(props) && (style.color === LIGHT_TEXT || style.color === DARK_TEXT)) delete style.color
  drop(style, ['background', 'backgroundColor', 'backgroundImage'])
  if (color) {
    style.backgroundColor = color
    // И на светлом фоне явно: карточка в тёмной секции унаследовала бы белый текст
    style.color ??= isDarkColor(color) ? LIGHT_TEXT : DARK_TEXT
  }
  if (frame && frame !== 'none') {
    drop(style, FRAME_KEYS)
    Object.assign(style, frameStyle(frame, color))
  }
  return decorate(props, style, outer)
}

export function withSectionFrame(props: Props, frame: SectionFrame, outer = true): Props {
  const style = getStyle(props)
  drop(style, FRAME_KEYS)
  Object.assign(style, frameStyle(frame, getSectionBackground(props)))
  return decorate(props, style, outer)
}

export function withSectionPadding(props: Props, padding: SectionPadding): Props {
  const style = getStyle(props)
  const other = { ...props }
  drop(style, PADDING_KEYS)
  delete other[SECTION_BOX_PROP]
  if (padding === 'none') return withStyle(other, style)
  return withStyle({ ...other, [SECTION_BOX_PROP]: 'true' }, { ...style, padding: PADDINGS[padding] })
}
