import type { RedactorComponentObject } from '../RedactorComponent/interfaces'
import { normalizeStyleProp } from '../components/HtmlTag/helpers'

/**
 * Формула — `span` с исходником LaTeX в этом атрибуте и готовым рисунком в
 * props.svg. Рисунок строит приложение при правке: посетителю не нужны ни
 * скрипты, ни шрифты. Цвет и размер рисунок берёт у текста вокруг.
 */
export const FORMULA_PROP = 'data-lms-formula'

export type Formula = { tex: string; svg: string }

type Node = Readonly<Pick<RedactorComponentObject, 'component' | 'props'>>

export function isFormulaNode(object: Node | null | undefined): boolean {
  return (
    object?.component === 'HtmlTag' &&
    typeof object.props?.[FORMULA_PROP] === 'string'
  )
}

export function getFormula({ props }: Node): Formula {
  return { tex: String(props[FORMULA_PROP] ?? ''), svg: String(props.svg ?? '') }
}

/** Атрибуты `span` формулы на странице и в HTML-коде */
export function getFormulaAttributes(tex: string) {
  return { role: 'img', 'aria-label': tex, [FORMULA_PROP]: tex }
}

export function createFormula({ tex, svg }: Formula): RedactorComponentObject {
  return {
    name: 'HtmlTag',
    component: 'HtmlTag',
    props: { tag: 'span', [FORMULA_PROP]: tex, svg },
    components: [],
  }
}

/** Формула отдельной строкой: из каталога «Добавить» */
export function createFormulaBlock(formula: Formula): RedactorComponentObject {
  return {
    name: 'HtmlTag',
    component: 'HtmlTag',
    props: {
      tag: 'div',
      role: 'text-block-widget',
      style: { textAlign: 'center', fontSize: '20px', margin: '16px 0' },
    },
    components: [createFormula(formula)],
  }
}

const SVG_TAGS = new Set(['svg', 'g', 'path', 'rect', 'line', 'ellipse', 'polygon', 'text'])
const SVG_ATTRIBUTES = new Set([
  'xmlns', 'viewbox', 'width', 'height', 'style', 'transform', 'd', 'x', 'y', 'x1', 'x2', 'y1', 'y2',
  'cx', 'cy', 'rx', 'ry', 'points', 'fill', 'stroke', 'stroke-width', 'stroke-dasharray',
  'stroke-linecap', 'preserveaspectratio', 'font-size', 'font-family', 'font-style', 'font-weight',
])

/**
 * Рисунок формулы строкой. HTML страницы приходит и из чужих вставок, а строка
 * попадает в страницу как есть, поэтому остаются только фигуры и их вид.
 */
export function serializeFormulaSvg(svg: Element): string {
  const clone = svg.cloneNode(true) as Element

  for (const element of [clone, ...Array.from(clone.querySelectorAll('*'))]) {
    if (!SVG_TAGS.has(element.tagName.toLowerCase())) {
      element.remove()
      continue
    }

    for (const { name, value } of Array.from(element.attributes)) {
      if (!SVG_ATTRIBUTES.has(name.toLowerCase()) || /url\s*\(/i.test(value)) {
        element.removeAttribute(name)
      }
    }
  }

  return clone.outerHTML
}

/**
 * Формула из разметки: правка текста работает с копиями узлов, окно кода —
 * с разобранным HTML. undefined — это не формула.
 */
export function formulaFromElement(node: ChildNode): RedactorComponentObject | undefined {
  if (!(node instanceof HTMLElement)) return undefined

  const tex = node.getAttribute(FORMULA_PROP)
  const svg = node.querySelector('svg')
  if (tex === null || !svg) return undefined

  const formula = createFormula({ tex, svg: serializeFormulaSvg(svg) })
  const style = normalizeStyleProp(node.getAttribute('style') || undefined)
  if (style) Object.assign(formula.props, { style })

  return formula
}

/** Узел формулы для вставки в текст, который сейчас правят */
export function createFormulaElement({ tex, svg }: Formula): HTMLElement {
  const element = document.createElement('span')

  Object.entries(getFormulaAttributes(tex)).forEach(([name, value]) => element.setAttribute(name, value))
  element.setAttribute('contenteditable', 'false')
  element.innerHTML = svg

  return element
}
