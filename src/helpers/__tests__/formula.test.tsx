import React from 'react'
import { render } from '@testing-library/react'
import { RawHtmlTag } from '../../components/HtmlTag/RawHtmlTag'
import { NodeToHtml } from '../../components/ContentEditor/HTMLEditor/MonacoEditor/helpers/NodeToHtml'
import { nodeToEditorComponentObject } from '../../components/ContentEditor/ContentProxy/hooks/useContentEditable/helpers/nodeToEditorComponentObject'
import { getComponentKind, getComponentLabel } from '../componentLabel'
import { getSelectionTarget, shouldPassSelectionToParent } from '../componentsTree'
import { createFormula, createFormulaBlock, createFormulaElement, FORMULA_PROP, serializeFormulaSvg } from '../formula'

const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="2ex" viewBox="0 0 10 10" style="max-width: 100%;"><path d="M0 0h1"></path></svg>'
const formula = { tex: 'a<b', svg }

const parse = (html: string) => {
  const host = document.createElement('div')
  host.innerHTML = html
  return nodeToEditorComponentObject(host.firstChild as ChildNode)
}

it('survives text editing and the HTML code window unchanged', () => {
  const element = createFormulaElement(formula)

  expect(nodeToEditorComponentObject(element)).toEqual(createFormula(formula))
  expect(parse(NodeToHtml(element))).toEqual(createFormula(formula))
  expect(NodeToHtml(element)).not.toContain('contenteditable')
})

it('keeps its own size when the text around is edited', () => {
  const element = createFormulaElement(formula)
  element.setAttribute('style', 'font-size: 2em')

  expect(nodeToEditorComponentObject(element)?.props.style).toEqual({ fontSize: '2em' })
})

it('keeps only the drawing of a pasted formula', () => {
  const host = document.createElement('div')
  host.innerHTML =
    '<svg onload="a()" viewBox="0 0 1 1" data-c="1"><script>b()</script><foreignObject><img src=x onerror="c()"></foreignObject>' +
    '<g fill="url(http://x)"><path d="M0 0" onclick="d()"></path></g></svg>'

  const result = serializeFormulaSvg(host.firstElementChild as Element)
  expect(result).toBe('<svg viewBox="0 0 1 1"><g><path d="M0 0"></path></g></svg>')
})

it('is drawn inside a raw HTML block', () => {
  const object = { props: { tag: 'p' }, components: [createFormula(formula)] }
  const { container } = render(<RawHtmlTag object={object} />)
  const node = container.querySelector(`[${FORMULA_PROP}]`)

  expect(node?.getAttribute(FORMULA_PROP)).toBe('a<b')
  expect(node?.querySelector('path')).toBeTruthy()
  expect(node?.hasAttribute('svg')).toBe(false)
})

it('is selected as a formula, inside text and on its own line', () => {
  const block = createFormulaBlock(formula)
  const node = getSelectionTarget(block)

  expect(getComponentLabel(node, block)).toBe('Формула')
  expect(getComponentLabel(block)).toBe('Формула')
  expect(getComponentKind(node)).toBe('widget:Formula')
  expect(shouldPassSelectionToParent(node, { ...block, props: { tag: 'p' } })).toBe(false)
})
