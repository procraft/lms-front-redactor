import { InsertPlace } from '../../hooks/useAddComponent/interfaces'
import { RedactorComponentObject } from '../../RedactorComponent/interfaces'
import {
  canContainBlockChildren,
  changeTag,
  shouldPassSelectionToParent,
  duplicateComponent,
  insertComponent,
  isBackgroundComponent,
  isSoleChildWrapper,
  isStructuralComponent,
  moveComponent,
  resolveInsertPlace,
  restoreComponent,
} from '../componentsTree'

const node = (
  component: string,
  props: Record<string, unknown> = {}
): RedactorComponentObject => ({
  name: component,
  component,
  props: props as RedactorComponentObject['props'],
  components: [],
})

describe('canContainBlockChildren', () => {
  it('forbids block children in headings, paragraphs, links, spans and buttons', () => {
    for (const tag of ['h1', 'H2', 'h6', 'p', 'a', 'span', 'button', 'img']) {
      expect(canContainBlockChildren(node('HtmlTag', { tag }))).toBe(false)
    }
  })

  it('forbids children in a text node', () => {
    expect(canContainBlockChildren(node('HtmlTag', { text: 'a' }))).toBe(false)
  })

  it('allows containers', () => {
    expect(canContainBlockChildren(node('HtmlTag', { tag: 'div' }))).toBe(true)
    expect(canContainBlockChildren(node('Section'))).toBe(true)
  })
})

describe('resolveInsertPlace', () => {
  const inside = { allowChildComponents: true, hasParent: true }

  it('inserts into a container', () => {
    expect(resolveInsertPlace(node('Section'), inside)).toBe(InsertPlace.Child)
    expect(resolveInsertPlace(node('HtmlTag', { tag: 'div' }), inside)).toBe(
      InsertPlace.Child
    )
  })

  it('inserts after a heading, text, image and button', () => {
    for (const tag of ['h1', 'p', 'img', 'button', 'soho-form']) {
      expect(resolveInsertPlace(node('HtmlTag', { tag }), inside)).toBe(
        InsertPlace.After
      )
    }
  })

  it('inserts after a component that does not accept children', () => {
    expect(
      resolveInsertPlace(node('CourseOrder'), {
        allowChildComponents: false,
        hasParent: true,
      })
    ).toBe(InsertPlace.After)
  })

  it('returns null when there is nowhere to insert', () => {
    expect(
      resolveInsertPlace(node('HtmlTag', { tag: 'h1' }), {
        allowChildComponents: true,
        hasParent: false,
      })
    ).toBeNull()
  })

  it('inserts into shared areas but never into the page outlet', () => {
    expect(resolveInsertPlace(node('LayoutHeader'), inside)).toBe(
      InsertPlace.Child
    )
    expect(resolveInsertPlace(node('LayoutFooter'), inside)).toBe(
      InsertPlace.Child
    )
    expect(resolveInsertPlace(node('LandingRouter'), inside)).toBe(
      InsertPlace.After
    )
    expect(resolveInsertPlace(node('LandingLayout'), inside)).toBe(
      InsertPlace.Child
    )
  })
})

describe('insertComponent', () => {
  const list = ['a', 'b', 'c']

  it('inserts right before the current element', () => {
    expect(insertComponent(list, 1, InsertPlace.Before, 'x')).toEqual([
      'a',
      'x',
      'b',
      'c',
    ])
    expect(insertComponent(list, 0, InsertPlace.Before, 'x')).toEqual([
      'x',
      'a',
      'b',
      'c',
    ])
  })

  it('inserts right after the current element', () => {
    expect(insertComponent(list, 1, InsertPlace.After, 'x')).toEqual([
      'a',
      'b',
      'x',
      'c',
    ])
  })

  it('appends a child and keeps the source intact', () => {
    expect(insertComponent(list, -1, InsertPlace.Child, 'x')).toEqual([
      'a',
      'b',
      'c',
      'x',
    ])
    expect(list).toEqual(['a', 'b', 'c'])
  })
})

describe('moveComponent', () => {
  const list = ['a', 'b', 'c']

  it('swaps with a neighbour', () => {
    expect(moveComponent(list, 1, -1)).toEqual(['b', 'a', 'c'])
    expect(moveComponent(list, 1, 1)).toEqual(['a', 'c', 'b'])
  })

  it('returns null on the edge', () => {
    expect(moveComponent(list, 0, -1)).toBeNull()
    expect(moveComponent(list, 2, 1)).toBeNull()
    expect(moveComponent(list, -1, 1)).toBeNull()
  })
})

describe('duplicateComponent', () => {
  it('puts a deep copy right after the original', () => {
    const list = [node('Section'), node('HtmlTag', { tag: 'h1' })]
    const result = duplicateComponent(list, 0)

    expect(result).toHaveLength(3)
    expect(result?.[1]).toEqual(list[0])
    expect(result?.[1]).not.toBe(list[0])
    expect(result?.[1].props).not.toBe(list[0].props)
    expect(result?.[2]).toBe(list[1])
  })

  it('returns null for a wrong index', () => {
    expect(duplicateComponent(['a'], 3)).toBeNull()
  })
})

describe('restoreComponent', () => {
  it('returns the element to its place', () => {
    expect(restoreComponent(['a', 'c'], 1, 'b')).toEqual(['a', 'b', 'c'])
  })

  it('appends when the list became shorter', () => {
    expect(restoreComponent(['a'], 5, 'b')).toEqual(['a', 'b'])
  })
})

describe('isStructuralComponent', () => {
  it('marks the site frame', () => {
    for (const name of [
      'LayoutRoot',
      'LayoutHeader',
      'LayoutBody',
      'LayoutFooter',
      'LandingRouter',
    ]) {
      expect(isStructuralComponent(node(name))).toBe(true)
    }
    expect(isStructuralComponent(node('Section'))).toBe(false)
  })
})

describe('isSoleChildWrapper', () => {
  const wrapper = (count: number): RedactorComponentObject => ({
    ...node('HtmlTag', { tag: 'div', role: 'text-block-widget' }),
    components: Array.from({ length: count }, () =>
      node('HtmlTag', { tag: 'h1' })
    ),
  })

  it('is the editor wrapper around a single element', () => {
    expect(isSoleChildWrapper(wrapper(1))).toBe(true)
    expect(isSoleChildWrapper(wrapper(2))).toBe(false)
    expect(isSoleChildWrapper(node('HtmlTag', { tag: 'div' }))).toBe(false)
  })
})

describe('isBackgroundComponent', () => {
  it('marks only the containers that span the whole page', () => {
    expect(isBackgroundComponent(node('LayoutBody'))).toBe(true)
    expect(isBackgroundComponent(node('LayoutRoot'))).toBe(true)
    expect(isBackgroundComponent(node('LayoutHeader'))).toBe(false)
    expect(isBackgroundComponent(node('Section'))).toBe(false)
  })
})

describe('changeTag', () => {
  const text = node('HtmlTag', { text: 'Привет' })

  it('keeps children and other props', () => {
    const heading: RedactorComponentObject = {
      ...node('HtmlTag', { tag: 'h1', style: { color: 'red' }, id: 'top' }),
      components: [text],
    }

    const changed = changeTag(heading, 'h2')

    expect(changed).toEqual({
      ...heading,
      props: { tag: 'h2', style: { color: 'red' }, id: 'top' },
    })
    expect(changed.components[0]).toBe(text)
    expect(heading.props.tag).toBe('h1')
  })

  it('changes the element of a text block wrapper, the wrapper stays a div', () => {
    const paragraph: RedactorComponentObject = {
      ...node('HtmlTag', { tag: 'p' }),
      components: [text],
    }
    const wrapper: RedactorComponentObject = {
      ...node('HtmlTag', { tag: 'div', role: 'text-block-widget' }),
      components: [paragraph],
    }

    const changed = changeTag(wrapper, 'h3')

    expect(changed.props).toBe(wrapper.props)
    expect(changed.components[0]).toMatchObject({
      props: { tag: 'h3' },
      components: [text],
    })
  })

  it('returns the same object for the same tag', () => {
    const paragraph = node('HtmlTag', { tag: 'P' })

    expect(changeTag(paragraph, 'p')).toBe(paragraph)
  })
})

describe('shouldPassSelectionToParent', () => {
  it('passes inline formatting inside text to the text', () => {
    expect(
      shouldPassSelectionToParent(
        node('HtmlTag', { tag: 'b' }),
        node('HtmlTag', { tag: 'p' })
      )
    ).toBe(true)
    expect(
      shouldPassSelectionToParent(
        node('HtmlTag', { tag: 'span' }),
        node('HtmlTag', { tag: 'a', role: 'contentButton' })
      )
    ).toBe(true)
  })

  it('keeps blocks, inline elements in containers and the root', () => {
    expect(
      shouldPassSelectionToParent(
        node('HtmlTag', { tag: 'span' }),
        node('Section')
      )
    ).toBe(false)
    expect(
      shouldPassSelectionToParent(
        node('HtmlTag', { tag: 'p' }),
        node('HtmlTag', { tag: 'div' })
      )
    ).toBe(false)
    expect(shouldPassSelectionToParent(node('HtmlTag', { tag: 'b' }), undefined)).toBe(
      false
    )
  })
})
