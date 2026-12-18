/**
 * @jest-environment jsdom
 */
import {
  getCatalogInsertHint,
  insertFromCatalog,
  resolveCatalogInsertPlace,
} from '../insertPlace'
import { buildPage, node } from '../../__tests__/helpers/tree'
import { REDACTOR_SELECT_OBJECT_EVENT } from '../../FrontEditor/Context'

function must<T>(value: T | null): T {
  if (value === null) {
    throw new Error('Нет места вставки')
  }

  return value
}

describe('resolveCatalogInsertPlace', () => {
  it('without a selection inserts at the end of the page root', () => {
    const { page } = buildPage()
    const updateObject = jest.fn()

    const place = resolveCatalogInsertPlace(null, {
      object: page,
      updateObject,
    })

    expect(place).toMatchObject({ mode: 'inside', object: page, pageEnd: true })
    expect(getCatalogInsertHint(place)).toBe('Встанет в конец страницы')
  })

  it('without a selection and a page root has no place', () => {
    expect(resolveCatalogInsertPlace(null, null)).toBeNull()
    expect(getCatalogInsertHint(null)).toBe('Выберите место на странице')
  })

  it('a selected section takes the element inside, at its end', () => {
    const { page, section, pageOps } = buildPage()
    const updateObject = jest.fn()

    const place = resolveCatalogInsertPlace(
      { object: section, updateObject, parentOps: pageOps },
      { object: page, updateObject: jest.fn() }
    )

    expect(place).toMatchObject({
      mode: 'inside',
      object: section,
      pageEnd: false,
    })
    expect(getCatalogInsertHint(place)).toBe('Встанет в конец «Секция»')

    const item = node('HtmlTag', { tag: 'img' })
    const inserted = insertFromCatalog(must(place), { kind: 'element', component: item })

    expect(inserted).not.toBe(item)
    expect(inserted).toEqual(item)
    expect(updateObject).toHaveBeenCalledWith(section, {
      components: [section.components[0], inserted],
    })
  })

  it('an element inside a column takes the new one right after it (after the text block wrapper)', () => {
    const { page, heading, wrapper, image, column, wrapperOps, columnOps } =
      buildPage()

    const place = resolveCatalogInsertPlace(
      { object: heading, updateObject: jest.fn(), parentOps: wrapperOps },
      { object: page, updateObject: jest.fn() }
    )

    expect(place).toMatchObject({ mode: 'after', label: 'Заголовок' })
    expect(getCatalogInsertHint(place)).toBe('Встанет после «Заголовок»')

    const item = node('HtmlTag', { tag: 'video' })
    const inserted = insertFromCatalog(must(place), item)

    expect(columnOps.setComponents).toHaveBeenCalledTimes(1)
    expect(column.components).toEqual([wrapper, inserted, image])
  })

  it('an image inside a column takes the new one after it', () => {
    const { page, image, column, columnOps } = buildPage()

    const place = resolveCatalogInsertPlace(
      { object: image, updateObject: jest.fn(), parentOps: columnOps },
      { object: page, updateObject: jest.fn() }
    )

    expect(getCatalogInsertHint(place)).toBe('Встанет после «Картинка»')

    insertFromCatalog(must(place), node('HtmlTag', { tag: 'p' }))

    expect(column.components).toHaveLength(3)
    expect(column.components[2]).toMatchObject({ props: { tag: 'p' } })
  })

  it('a layout goes after the top-level section of the selection', () => {
    const { page, heading, section, wrapperOps } = buildPage()

    const place = resolveCatalogInsertPlace(
      { object: heading, updateObject: jest.fn(), parentOps: wrapperOps },
      { object: page, updateObject: jest.fn() },
      'layout'
    )

    expect(place).toMatchObject({ mode: 'after' })
    expect(place?.mode === 'after' && place.target.object).toBe(section)
  })

  it('selects the inserted element (the element of a text block wrapper)', () => {
    jest.useFakeTimers()

    const { page } = buildPage()
    const listener = jest.fn()

    document.addEventListener(REDACTOR_SELECT_OBJECT_EVENT, listener)

    const place = resolveCatalogInsertPlace(null, {
      object: page,
      updateObject: jest.fn(),
    })
    const inner = node('HtmlTag', { tag: 'p' })
    const inserted = insertFromCatalog(
      must(place),
      node('HtmlTag', { tag: 'div', role: 'text-block-widget' }, [inner])
    )

    jest.runAllTimers()

    expect(listener).toHaveBeenCalledTimes(1)
    expect(
      (listener.mock.calls[0][0] as CustomEvent<{ object: unknown }>).detail
        .object
    ).toBe(inserted?.components[0])

    document.removeEventListener(REDACTOR_SELECT_OBJECT_EVENT, listener)
    jest.useRealTimers()
  })
})
