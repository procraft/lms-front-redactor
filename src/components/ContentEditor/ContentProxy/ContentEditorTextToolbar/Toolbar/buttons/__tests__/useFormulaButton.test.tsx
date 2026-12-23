import React from 'react'
import { render } from '@testing-library/react'
import { LmsFrontRedactorContext, LmsFrontRedactorContextValue } from '../../../../../../../Context'
import { createFormula, createFormulaElement, FORMULA_PROP } from '../../../../../../../helpers/formula'
import { resolvePastePlace } from '../../../../../../../clipboard/paste'
import type { RedactorComponentObject } from '../../../../../../../RedactorComponent/interfaces'
import type { RedactorParentContextValue } from '../../../../../../../hooks/useRedactorRenderComponents/ParentContext'
import { useFormulaButton } from '../useFormulaButton'

const svg = '<svg><path d="M0 0"></path><text>см</text></svg>'
const next = { tex: 'NEW', svg: '<svg><path d="N"></path></svg>' }

type Select = (range: Range, container: HTMLElement) => void

async function press(select: Select, result: typeof next | null = next) {
  const container = document.createElement('p')
  document.body.appendChild(container)
  Object.defineProperty(container, 'isContentEditable', { value: true })
  container.append('до ', createFormulaElement({ tex: 'OLD', svg }), ' после')

  const pickFormula = jest.fn().mockResolvedValue(result)
  let click: (() => unknown) | undefined
  const Button = () => {
    click = useFormulaButton(container, true)?.onClick as typeof click
    return null
  }
  const context = { inEditMode: true, pickFormula } as unknown as LmsFrontRedactorContextValue
  render(
    <LmsFrontRedactorContext.Provider value={context}>
      <Button />
    </LmsFrontRedactorContext.Provider>
  )

  const range = document.createRange()
  select(range, container)
  document.getSelection()?.removeAllRanges()
  document.getSelection()?.addRange(range)
  await click?.()

  return {
    source: pickFormula.mock.calls[0][0],
    text: Array.from(container.childNodes).map((node) =>
      node instanceof HTMLElement ? `[${node.getAttribute(FORMULA_PROP)}]` : node.textContent
    ).join(''),
  }
}

const drawnText = (container: HTMLElement) => container.querySelector('text')?.firstChild as Text

const selections: Record<string, Select> = {
  'the whole paragraph': (range, container) => range.selectNodeContents(container),
  'text inside the drawing': (range, container) => range.selectNodeContents(drawnText(container)),
  'text and a part of the drawing': (range, container) => {
    range.setStart(container.firstChild as Text, 0)
    range.setEnd(drawnText(container), 1)
  },
}

it.each(Object.keys(selections))('edits only the formula when %s is selected', async (name) => {
  expect(await press(selections[name])).toEqual({ source: { tex: 'OLD' }, text: 'до [NEW] после' })
})

it('turns the selected text into a formula and keeps a neighbouring one', async () => {
  const select: Select = (range, container) => range.selectNodeContents(container.firstChild as Text)

  expect(await press(select)).toEqual({ source: { text: 'до' }, text: '[NEW][OLD] после' })
  expect((await press(select, null)).text).toBe('до [OLD] после')
})

it('pastes a block after the paragraph, not into it', () => {
  const node = (tag: 'div' | 'p', components: RedactorComponentObject[]): RedactorComponentObject => ({
    name: 'HtmlTag', component: 'HtmlTag', props: { tag }, components,
  })
  const formula = createFormula(next)
  const paragraph = node('p', [formula])
  const root = node('div', [paragraph])
  const operations = (object: RedactorComponentObject, parent: RedactorParentContextValue | null) =>
    ({ getObject: () => object, parent, isMounted: () => true }) as unknown as RedactorParentContextValue
  const page = operations(root, null)

  expect(resolvePastePlace(formula, operations(paragraph, page))).toEqual({ kind: 'after', operations: page, index: 0 })
})
