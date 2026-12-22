/**
 * @jest-environment jsdom
 */
import React from 'react'
import { renderToString } from 'react-dom/server'
import { ServerStyleSheet } from 'styled-components'
import { MobileStackStyle, SectionStyled } from '../styles'

/**
 * Правило «На телефоне» в CSS секции: какие объявления достаются секции и её
 * детям. Медиазапрос не вычисляется: считаются правила внутри @media (max-width: 600px).
 */
function splitSelectors(text: string) {
  const out: string[] = []
  let depth = 0
  let quote = ''
  let current = ''

  for (const ch of text) {
    if (quote) {
      if (ch === quote) quote = ''
    } else if (ch === "'" || ch === '"') quote = ch
    else if (ch === '(' || ch === '[') depth++
    else if (ch === ')' || ch === ']') depth--
    else if (ch === ',' && depth === 0) {
      out.push(current.trim())
      current = ''
      continue
    }
    current += ch
  }

  out.push(current.trim())
  return out
}

const sheet = new ServerStyleSheet()
const html = renderToString(sheet.collectStyles(<SectionStyled />))
const css = sheet.getStyleTags().replace(/<style[^>]*>|<\/style>/g, '')
sheet.seal()
const className = /class="([^"]+)"/.exec(html)?.[1] ?? ''

function mobileDeclarations(styleAttr: string, mobile?: string) {
  document.head.innerHTML = `<style>${css}</style>`
  document.body.innerHTML = ''

  const section = document.createElement('div')
  section.className = className
  section.setAttribute('style', styleAttr)
  if (mobile) section.setAttribute('data-lms-mobile', mobile)
  const child = section.appendChild(document.createElement('div'))
  document.body.appendChild(section)

  const found = { section: [] as string[], child: [] as string[] }
  const rules: CSSStyleRule[] = []
  Array.from(document.styleSheets[0].cssRules).forEach((media) => {
    if (!(media instanceof CSSMediaRule)) return
    Array.from(media.cssRules).forEach((rule) => {
      if (rule instanceof CSSStyleRule) rules.push(rule)
    })
  })

  rules.forEach((rule) => {
    const selectors = splitSelectors(rule.selectorText)
    if (selectors.some((s) => section.matches(s))) found.section.push(rule.style.cssText)
    if (selectors.some((s) => child.matches(s))) found.child.push(rule.style.cssText)
  })

  return found
}

const STACKED = {
  section: ['grid-template-columns: 1fr !important; grid-template-rows: auto !important;'],
  child: ['grid-column: auto !important; grid-row: auto !important;'],
}
const SIDE_BY_SIDE = { section: [], child: [] }

describe('SectionStyled on a phone', () => {
  it.each([
    ['repeat(2, 6fr)', SIDE_BY_SIDE],
    ['repeat(3, 4fr)', STACKED],
    ['repeat(4, 3fr)', STACKED],
    ['2fr 8fr 2fr', SIDE_BY_SIDE],
    ['repeat(30, 1fr)', SIDE_BY_SIDE],
  ])('without the attribute keeps the column-count rule: %s', (template, expected) => {
    expect(mobileDeclarations(`display:grid;grid-template-columns:${template}`)).toEqual(expected)
    expect(mobileDeclarations(`display: grid; grid-template-columns: ${template};`)).toEqual(expected)
  })

  it('lets the attribute override the column count', () => {
    expect(mobileDeclarations('display:grid;grid-template-columns:repeat(2, 6fr)', 'stack')).toEqual(STACKED)
    expect(mobileDeclarations('display:grid;grid-template-columns:repeat(4, 3fr)', 'row')).toEqual(SIDE_BY_SIDE)
  })
})

/**
 * Старая сетка конструктора — HtmlTag div, не Section. Её «На телефоне» работает
 * через MobileStackStyle (HtmlTag выводит его при data-lms-mobile="stack").
 */
const globalSheet = new ServerStyleSheet()
renderToString(globalSheet.collectStyles(<MobileStackStyle />))
const globalCss = globalSheet.getStyleTags().replace(/<style[^>]*>|<\/style>/g, '')
globalSheet.seal()

function divDeclarations(mobile: string | undefined, where: 'media' | 'phone-canvas') {
  document.head.innerHTML = `<style>${css}</style><style>${globalCss}</style>`
  document.body.innerHTML = ''
  if (where === 'phone-canvas') document.documentElement.setAttribute('data-lms-phone-canvas', '')
  else document.documentElement.removeAttribute('data-lms-phone-canvas')

  const grid = document.createElement('div')
  grid.setAttribute('style', 'display:grid;grid-template-columns:repeat(3, 4fr)')
  if (mobile) grid.setAttribute('data-lms-mobile', mobile)
  const child = grid.appendChild(document.createElement('div'))
  document.body.appendChild(grid)

  const found = { section: [] as string[], child: [] as string[] }
  Array.from(document.styleSheets).forEach((sheet) => {
    Array.from(sheet.cssRules).forEach((rule) => {
      const inner =
        rule instanceof CSSMediaRule
          ? where === 'media'
            ? Array.from(rule.cssRules)
            : []
          : where === 'phone-canvas'
          ? [rule]
          : []
      inner.forEach((item) => {
        if (!(item instanceof CSSStyleRule)) return
        const selectors = splitSelectors(item.selectorText)
        if (selectors.some((s) => grid.matches(s))) found.section.push(item.style.cssText)
        if (selectors.some((s) => child.matches(s))) found.child.push(item.style.cssText)
      })
    })
  })

  document.documentElement.removeAttribute('data-lms-phone-canvas')
  return found
}

describe('legacy div grid on a phone', () => {
  it.each(['media', 'phone-canvas'] as const)('keeps columns side by side without the attribute (%s)', (where) => {
    expect(divDeclarations(undefined, where)).toEqual(SIDE_BY_SIDE)
    expect(divDeclarations('row', where)).toEqual(SIDE_BY_SIDE)
  })

  it.each(['media', 'phone-canvas'] as const)('stacks columns with data-lms-mobile="stack" (%s)', (where) => {
    expect(divDeclarations('stack', where)).toEqual(STACKED)
  })
})
