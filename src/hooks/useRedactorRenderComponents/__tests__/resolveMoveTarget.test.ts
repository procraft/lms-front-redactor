import { RedactorComponentObject } from '../../../RedactorComponent/interfaces'
import {
  getAncestorsChain,
  RedactorParentContextValue,
  resolveMoveTarget,
  resolveTopLevelTarget,
} from '../ParentContext'

const node = (
  component: string,
  components: RedactorComponentObject[] = [],
  props: Record<string, unknown> = {}
): RedactorComponentObject => ({
  name: component,
  component,
  props: props as RedactorComponentObject['props'],
  components,
})

const operationsOf = (
  object: RedactorComponentObject,
  parent: RedactorParentContextValue | null
): RedactorParentContextValue => ({
  getObject: () => object,
  setComponents: () => undefined,
  parent,
  subscribe: () => () => undefined,
  isMounted: () => true,
})

describe('resolveMoveTarget', () => {
  const text = node('HtmlTag', [], { tag: 'p' })
  const wrapper = node('HtmlTag', [text], {
    tag: 'div',
    role: 'text-block-widget',
  })
  const first = node('Section', [wrapper])
  const second = node('Section')
  const page = node('Section', [first, second])

  const pageOps = operationsOf(page, null)
  const firstOps = operationsOf(first, pageOps)
  const wrapperOps = operationsOf(wrapper, firstOps)

  it('moves the nearest ancestor that has a neighbour', () => {
    const target = resolveMoveTarget(text, wrapperOps, 1)

    expect(target?.object).toBe(first)
    expect(target?.lifted).toBe(true)
    expect(target?.parentIsRoot).toBe(true)
    expect(target?.index).toBe(0)
  })

  it('returns null when nothing can move that way', () => {
    expect(resolveMoveTarget(text, wrapperOps, -1)).toBeNull()
  })

  it('moves the component itself when it has a neighbour', () => {
    const target = resolveMoveTarget(second, pageOps, -1)

    expect(target?.object).toBe(second)
    expect(target?.lifted).toBe(false)
  })

  it('does not lift through the site frame', () => {
    const section = node('Section')
    const body = node('LayoutBody', [section])
    const root = node('LayoutRoot', [node('LayoutHeader'), body])
    const rootOps = operationsOf(root, null)
    const bodyOps = operationsOf(body, rootOps)

    expect(resolveMoveTarget(section, bodyOps, -1)).toBeNull()
  })

  it('lists the component and its ancestors', () => {
    expect(getAncestorsChain(text, wrapperOps)).toEqual([
      text,
      wrapper,
      first,
      page,
    ])
  })
})

describe('resolveTopLevelTarget', () => {
  it('finds the page section that holds the component', () => {
    const text = node('HtmlTag', [], { tag: 'p' })
    const column = node('Section', [text])
    const section = node('Section', [column])
    const page = node('Section', [section])
    const pageOps = operationsOf(page, null)
    const sectionOps = operationsOf(section, pageOps)
    const columnOps = operationsOf(column, sectionOps)

    expect(resolveTopLevelTarget(text, columnOps)?.object).toBe(section)
    expect(resolveTopLevelTarget(section, pageOps)?.object).toBe(section)
  })

  it('stops under the site frame', () => {
    const text = node('HtmlTag', [], { tag: 'p' })
    const section = node('Section', [text])
    const body = node('LayoutBody', [section])
    const root = node('LayoutRoot', [body])
    const bodyOps = operationsOf(body, operationsOf(root, null))

    expect(
      resolveTopLevelTarget(text, operationsOf(section, bodyOps))?.object
    ).toBe(section)
  })
})
