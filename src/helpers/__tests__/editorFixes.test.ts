import { RedactorComponentObject } from '../../RedactorComponent/interfaces'
import {
  isEmptyPlaceholderNode,
  PLACEHOLDER_NODE_PROP,
} from '../placeholderNode'
import {
  getLinkButtonAttributes,
  LINK_BUTTON_PROP,
  NEW_TAB_PROP,
  omitLinkButtonProps,
} from '../buttonLink'
import {
  appendAccordionItem,
  createAccordionItem,
  isAccordionNode,
} from '../accordion'
import { HIDDEN_NODE_PROP } from '../hiddenNode'
import { getComponentLabel } from '../componentLabel'
import { getChromePlacement } from '../../hooks/useRedactorComponentInit/RedactorComponentWrapper/chromePlacement'
import { getV2CanvasFrame, V2_MODAL_Z_INDEX } from '../../ui/Modal2/shellPosition'

const text = (value: string) => ({
  name: 'HtmlTag',
  component: 'HtmlTag',
  props: { text: value },
  components: [],
})

describe('isEmptyPlaceholderNode', () => {
  const p = (components: unknown[]) => ({
    props: { tag: 'p', [PLACEHOLDER_NODE_PROP]: 'Напишите здесь текст…' },
    components: components as never[],
  })

  it('is true for a catalog node nobody wrote into', () => {
    expect(isEmptyPlaceholderNode(p([]))).toBe(true)
    expect(isEmptyPlaceholderNode(p([text('  ')]))).toBe(true)
    expect(isEmptyPlaceholderNode({ props: p([]).props })).toBe(true)
  })

  it('is false once there is text or markup, or without the marker', () => {
    expect(isEmptyPlaceholderNode(p([text('Привет')]))).toBe(false)
    expect(
      isEmptyPlaceholderNode(
        p([{ props: { tag: 'br' }, components: [] }])
      )
    ).toBe(false)
    expect(isEmptyPlaceholderNode({ props: { tag: 'p' }, components: [] })).toBe(
      false
    )
  })
})

describe('getLinkButtonAttributes', () => {
  it('keeps old buttons (no marker) as <button>', () => {
    expect(getLinkButtonAttributes({ 'data-href': '/about' })).toBeNull()
  })

  it('needs an address', () => {
    expect(getLinkButtonAttributes({ [LINK_BUTTON_PROP]: 'true' })).toBeNull()
    expect(
      getLinkButtonAttributes({ [LINK_BUTTON_PROP]: 'true', 'data-href': ' ' })
    ).toBeNull()
  })

  it('gives href and opens a new tab only on request', () => {
    expect(
      getLinkButtonAttributes({ [LINK_BUTTON_PROP]: 'true', 'data-href': '#zapis' })
    ).toEqual({ href: '#zapis' })
    expect(
      getLinkButtonAttributes({
        [LINK_BUTTON_PROP]: 'true',
        [NEW_TAB_PROP]: 'true',
        'data-href': 'https://t.me/x',
      })
    ).toEqual({ href: 'https://t.me/x', target: '_blank', rel: 'noopener' })
  })

  it('drops the editor markers for visitors', () => {
    expect(
      omitLinkButtonProps({
        [LINK_BUTTON_PROP]: 'true',
        [NEW_TAB_PROP]: 'true',
        'data-href': '/a',
        style: { color: 'red' },
      })
    ).toEqual({ style: { color: 'red' } })
  })
})

describe('accordion', () => {
  const accordion: RedactorComponentObject = {
    name: 'HtmlTag',
    component: 'HtmlTag',
    props: { tag: 'div', role: 'accordion', class: 'lms-accordion' },
    components: [
      {
        name: 'HtmlTag',
        component: 'HtmlTag',
        props: { tag: 'style' },
        components: [],
      } as RedactorComponentObject,
      createAccordionItem(1),
      {
        ...createAccordionItem(2),
        props: {
          ...createAccordionItem(2).props,
          id: 'q2',
          [HIDDEN_NODE_PROP]: true,
          style: { color: 'red' },
        },
      },
      {
        name: 'HtmlTag',
        component: 'HtmlTag',
        props: { tag: 'script' },
        components: [],
      } as RedactorComponentObject,
    ],
  }

  it('recognises only the new lms-accordion block', () => {
    expect(isAccordionNode(accordion)).toBe(true)
    expect(
      isAccordionNode({ ...accordion, props: { tag: 'div', role: 'accordion', class: 'accordion' } })
    ).toBe(false)
  })

  it('adds a numbered item after the last one, copying its look but not id/hidden', () => {
    const result = appendAccordionItem(accordion.components)

    expect(result).not.toBeNull()

    const { components, item } = result as NonNullable<typeof result>

    expect(components).toHaveLength(5)
    expect(components[3]).toBe(item)
    expect(components[4].props.tag).toBe('script')
    expect(item.props).toEqual({
      tag: 'div',
      role: 'spoiler',
      class: 'lms-accordion__item',
      style: { color: 'red' },
    })
    expect(item.components[0].components[0].props.text).toBe('Вопрос 3')
    expect(item.components[1].components[0].props.text).toBe('Ответ на вопрос 3')
    expect(accordion.components).toHaveLength(4)
  })

  it('does nothing without items', () => {
    expect(appendAccordionItem([])).toBeNull()
  })

  it('takes tags and roles by role when the pair has whitespace nodes', () => {
    const sample = createAccordionItem(1)
    const blank = { ...sample.components[0], props: { text: '\n' }, components: [] }
    const [title, content] = sample.components
    const added = appendAccordionItem([
      { ...sample, components: [blank, title, blank, content, blank] },
    ])?.item

    expect(added?.components.map((part) => part.props)).toEqual([
      title.props,
      content.props,
    ])
  })

  it('labels items as questions', () => {
    const item = createAccordionItem(1)

    expect(getComponentLabel(item, accordion)).toBe('Вопрос')
    expect(getComponentLabel(item.components[1], item)).toBe('Ответ')
  })
})

describe('getChromePlacement', () => {
  const insets = { top: 48, right: 316, bottom: 0, left: 68 }
  const base = { narrow: false, viewportHeight: 800, insets }

  it('puts the toolbar above the frame when there is room', () => {
    expect(getChromePlacement({ ...base, top: 200, bottom: 300 }).side).toBe(
      'above'
    )
  })

  it('flips below under the shell top bar', () => {
    expect(getChromePlacement({ ...base, top: 60, bottom: 160 }).side).toBe(
      'below'
    )
    expect(
      getChromePlacement({ ...base, narrow: true, top: 90, bottom: 160 }).side
    ).toBe('below')
  })

  it('stays inside at the visible top for a frame taller than the screen', () => {
    expect(getChromePlacement({ ...base, top: -500, bottom: 1500 })).toEqual({
      side: 'inside',
      insideOffset: 548,
    })
  })
})

describe('getV2CanvasFrame', () => {
  it('keeps the window inside the canvas and above the shell panels', () => {
    expect(getV2CanvasFrame({ top: 48, right: 316, bottom: 0, left: 68 })).toEqual(
      { top: 56, right: 324, bottom: 8, left: 76, zIndex: V2_MODAL_Z_INDEX }
    )
  })
})
