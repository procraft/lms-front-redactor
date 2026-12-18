/**
 * @jest-environment jsdom
 */
import {
  getQuickTextMode,
  REDACTOR_START_INLINE_EDIT_EVENT,
  startInlineEdit,
} from '../inlineEdit'
import { node } from '../../__tests__/helpers/tree'

describe('getQuickTextMode', () => {
  it('is a field when the only child is a text node', () => {
    expect(
      getQuickTextMode(
        node('HtmlTag', { tag: 'p' }, [node('HtmlTag', { text: 'Цена' })])
      )
    ).toBe('field')
  })

  it('is inline for formatted, empty or mixed content', () => {
    const text = node('HtmlTag', { text: 'a' })
    const bold = node('HtmlTag', { tag: 'b' }, [node('HtmlTag', { text: 'b' })])

    expect(getQuickTextMode(node('HtmlTag', { tag: 'p' }, [bold]))).toBe(
      'inline'
    )
    expect(getQuickTextMode(node('HtmlTag', { tag: 'p' }, [text, bold]))).toBe(
      'inline'
    )
    expect(getQuickTextMode(node('HtmlTag', { tag: 'p' }))).toBe('inline')
    expect(
      getQuickTextMode(node('HtmlTag', { tag: 'p' }, [node('HtmlTag', {})]))
    ).toBe('inline')
  })
})

describe('startInlineEdit', () => {
  it('dispatches the request for the element', () => {
    const element = document.createElement('p')
    const listener = jest.fn()

    document.addEventListener(REDACTOR_START_INLINE_EDIT_EVENT, listener)
    startInlineEdit(element)
    document.removeEventListener(REDACTOR_START_INLINE_EDIT_EVENT, listener)

    expect(
      (listener.mock.calls[0][0] as CustomEvent<{ element: HTMLElement }>)
        .detail.element
    ).toBe(element)
  })
})
