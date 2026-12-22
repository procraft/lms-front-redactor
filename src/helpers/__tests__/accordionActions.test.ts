import { node, ops } from '../../__tests__/helpers/tree'
import { createAccordionItem, isAccordionList } from '../accordion'
import { resolveAccordionSelection } from '../accordionActions'
import { requestSelectObject } from '../../FrontEditor/Context'

jest.mock('../../FrontEditor/Context', () => ({ requestSelectObject: jest.fn() }))

function fixture(legacy = false) {
  const item = (n: number) => {
    const pair = createAccordionItem(n)
    if (legacy) {
      pair.props.class = 'spoiler'
      pair.components[0].props.class = 'spoiler-title'
      pair.components[1].props.class = 'spoiler-content'
    }
    return pair
  }

  const first = item(1)
  const last = item(2)
  const style = node('HtmlTag', { tag: 'style' })
  const script = node('HtmlTag', { tag: 'script' })
  const list = node(
    'HtmlTag',
    { tag: 'div', role: 'accordion', class: legacy ? 'accordion' : 'lms-accordion' },
    [style, first, last, script]
  )
  const listOps = ops(list)
  const firstOps = ops(first, listOps)
  return { list, listOps, first, firstOps, last, style, script }
}

describe.each([true, false])('FAQ actions, legacy = %s', (legacy) => {
  it('targets a whole pair from its wrapper, question, answer or nested text', () => {
    const { first, firstOps, listOps } = fixture(legacy)
    const expected = { object: first, index: 1, operations: listOps }
    expect(resolveAccordionSelection(first, listOps)?.item).toEqual(expected)
    for (const child of first.components) {
      expect(resolveAccordionSelection(child, firstOps)?.item).toEqual(expected)
      expect(resolveAccordionSelection(child.components[0], ops(child, firstOps))?.item)
        .toEqual(expected)
    }
  })

  it('adds a complete pair after the current one in the same style and selects its title', () => {
    const { list, first, firstOps, last, style, script } = fixture(legacy)
    const update = jest.fn()
    resolveAccordionSelection(first.components[1], firstOps)?.addQuestion(update)
    const added = list.components[2]
    expect(list.components).toEqual([style, first, added, last, script])
    expect(added.props).toEqual(first.props)
    expect(added.components.map(part => part.props)).toEqual(first.components.map(part => part.props))
    expect(added.components.map(part => part.components[0].props.text))
      .toEqual(['Вопрос 3', 'Ответ на вопрос 3'])
    expect(requestSelectObject).toHaveBeenCalledWith(added.components[0], 'catalog')
    expect(update).not.toHaveBeenCalled()
  })

  it('pastes a complete pair from the other template before trailing scripts', () => {
    const { list, first, last, style, script } = fixture(legacy)
    const source = fixture(!legacy).first
    const update = jest.fn()
    const selection = resolveAccordionSelection(list, null)
    expect(selection?.item).toBeNull()
    const pasted = selection?.pasteQuestion(source, update)
    expect(update).toHaveBeenCalledWith(list, { components: [style, first, last, pasted, script] })
    expect(pasted?.props).toEqual(last.props)
    expect(pasted?.components.map(part => part.props)).toEqual(last.components.map(part => part.props))
    expect(pasted?.components[0].components).toEqual(source.components[0].components)
    expect(pasted?.components[1].components).toEqual(source.components[1].components)
    expect(list.components).toHaveLength(4)
  })

  it('rejects a partial pair, removed source position and unmounted operations', () => {
    const { list, listOps, first, last } = fixture(legacy)
    const update = jest.fn()
    const selection = resolveAccordionSelection(first, listOps)
    expect(selection?.pasteQuestion(first.components[0], update)).toBeNull()
    expect(selection?.pasteQuestion({ ...first, components: [first.components[0]] }, update)).toBeNull()
    listOps.isMounted = () => false
    selection?.addQuestion(update)
    listOps.isMounted = () => true
    list.components = [last]
    selection?.addQuestion(update)
    expect(listOps.setComponents).not.toHaveBeenCalled()
    expect(update).not.toHaveBeenCalled()
  })
})

it('ignores service nodes, ordinary divs and unrelated spoiler markup', () => {
  const { list, listOps, first, style, script } = fixture()
  expect(resolveAccordionSelection(style, listOps)).toBeNull()
  expect(resolveAccordionSelection(script, listOps)).toBeNull()
  expect(isAccordionList({ ...list, components: [] })).toBe(false)
  const container = node('HtmlTag', { tag: 'div' }, [first])
  expect(resolveAccordionSelection(first, ops(container))).toBeNull()
})
