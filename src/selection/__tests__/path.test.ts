/**
 * @jest-environment jsdom
 */
import { getParentSelectionTarget, getSelectionPath } from '../path'
import { buildPage, node, ops } from '../../__tests__/helpers/tree'
import { REDACTOR_SELECT_OBJECT_EVENT } from '../../FrontEditor/Context'

describe('getSelectionPath', () => {
  it('goes from the page root to a deeply nested element, skipping the text block wrapper', () => {
    const { heading, column, section, page, wrapperOps } = buildPage()

    const path = getSelectionPath({ object: heading, parentOps: wrapperOps })

    expect(path.map((item) => item.label)).toEqual([
      'Страница',
      'Секция',
      'Колонка',
      'Заголовок',
    ])
    expect(path.map((item) => item.object)).toEqual([
      page,
      section,
      column,
      heading,
    ])
  })

  it('text inside a button ends with the text and goes through the button', () => {
    const span = node('HtmlTag', { tag: 'span' })
    const button = node('HtmlTag', { tag: 'a', role: 'contentButton' }, [span])
    const section = node('Section', {}, [button])
    const page = node('Section', {}, [section])

    const buttonOps = ops(button, ops(section, ops(page)))

    expect(
      getSelectionPath({ object: span, parentOps: buttonOps }).map(
        (item) => item.label
      )
    ).toEqual(['Страница', 'Секция', 'Кнопка', 'Текст'])
  })

  it('the page root is a single crumb', () => {
    const { page } = buildPage()

    expect(
      getSelectionPath({ object: page, parentOps: null }).map((i) => i.label)
    ).toEqual(['Страница'])
    expect(getSelectionPath(null)).toEqual([])
  })

  it('stops at the site background and hides the layout', () => {
    const header = node('LayoutHeader')
    const menu = node('HtmlTag', { tag: 'nav' })
    const root = node('LayoutRoot', {}, [header])
    const layout = node('LandingLayout', {}, [root])

    const headerOps = ops(header, ops(root, ops(layout)))

    expect(
      getSelectionPath({ object: menu, parentOps: headerOps }).map(
        (i) => i.label
      )
    ).toEqual(['Шапка — видна на всех страницах', 'Блок'])

    const body = node('LayoutBody', {}, [menu])

    expect(
      getSelectionPath({
        object: menu,
        parentOps: ops(body, ops(root, ops(layout))),
      }).map((i) => i.object)
    ).toEqual([menu])
  })

  it('select() selects the crumb object', () => {
    jest.useFakeTimers()

    const { heading, section, wrapperOps } = buildPage()
    const listener = jest.fn()

    document.addEventListener(REDACTOR_SELECT_OBJECT_EVENT, listener)

    getSelectionPath({ object: heading, parentOps: wrapperOps })[1].select()
    jest.runAllTimers()

    expect(
      (listener.mock.calls[0][0] as CustomEvent<{ object: unknown }>).detail
        .object
    ).toBe(section)

    document.removeEventListener(REDACTOR_SELECT_OBJECT_EVENT, listener)
    jest.useRealTimers()
  })
})

describe('getParentSelectionTarget (Esc)', () => {
  it('skips the text block wrapper', () => {
    const { heading, column, wrapperOps } = buildPage()

    expect(getParentSelectionTarget(heading, wrapperOps)).toBe(column)
  })

  it('has no parent at the page root', () => {
    const { page, section, pageOps } = buildPage()

    expect(getParentSelectionTarget(page, null)).toBeNull()
    expect(getParentSelectionTarget(section, pageOps)).toBe(page)
  })

  it('does not select the site background', () => {
    const block = node('HtmlTag', { tag: 'div' })
    const body = node('LayoutBody', {}, [block])

    expect(getParentSelectionTarget(block, ops(body))).toBeNull()
  })
})

describe('getSelectionPath with a section name', () => {
  it('shows the owner-given section name', () => {
    const { heading, section, wrapperOps } = buildPage()

    section.name = 'Отзывы'

    expect(
      getSelectionPath({ object: heading, parentOps: wrapperOps }).map(
        (item) => item.label
      )
    ).toEqual(['Страница', 'Отзывы', 'Колонка', 'Заголовок'])
  })
})
