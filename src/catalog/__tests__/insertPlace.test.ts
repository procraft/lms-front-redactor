/**
 * @jest-environment jsdom
 */
import {
  defaultCatalogPosition,
  getCatalogInsertHint,
  insertFromCatalog,
  resolveCatalogInsertPlace,
} from '../insertPlace'
import { pasteComponent } from '../../clipboard/paste'
import { editableChildren } from '../../helpers/componentsTree'
import { buildPage, node, ops } from '../../__tests__/helpers/tree'
import { REDACTOR_SELECT_OBJECT_EVENT } from '../../FrontEditor/Context'

function must<T>(value: T | null): T {
  if (value === null) {
    throw new Error('Нет места вставки')
  }

  return value
}

describe('resolveCatalogInsertPlace', () => {
  it.each(['element', 'layout'] as const)('keeps explicit %s positions beside the text wrapper in its column', kind => {
    const { heading, column, image, wrapper, wrapperOps } = buildPage()
    const selected = { object: heading, updateObject: jest.fn(), parentOps: wrapperOps }
    expect(defaultCatalogPosition(selected, null)).toBe('after')
    expect(resolveCatalogInsertPlace(selected, null, kind, 'inside')).toBeNull()
    const before = must(resolveCatalogInsertPlace(selected, null, kind, 'before'))
    const after = must(resolveCatalogInsertPlace(selected, null, kind, 'after'))
    expect(getCatalogInsertHint(before)).toBe('Встанет перед «Заголовок»')
    const a = insertFromCatalog(before, node('Section'))
    const b = insertFromCatalog(after, node('Section'))
    expect(column.components).toEqual([a, wrapper, b, image])
  })

  it('only offers inside for a column and never redirects invalid explicit requests to the page end', () => {
    const { column, sectionOps, page, section, pageOps } = buildPage()
    section.props = { style: { gridTemplateColumns: 'repeat(2, 6fr)' } }
    const root = { object: page, updateObject: jest.fn() }
    const selection = { object: column, parentOps: sectionOps, updateObject: jest.fn() }
    expect(defaultCatalogPosition(selection, root)).toBe('inside')
    expect(resolveCatalogInsertPlace(null, root, 'element', 'after')).toBeNull()
    expect(resolveCatalogInsertPlace(selection, root, 'layout', 'before')).toBeNull()
    expect(resolveCatalogInsertPlace(selection, root, 'element', 'after')).toBeNull()
    expect(resolveCatalogInsertPlace(selection, root, 'layout', 'inside')).toMatchObject({ object: column })
    const grid = { ...selection, object: section, parentOps: pageOps }
    expect(defaultCatalogPosition(grid, root)).toBe('after')
    expect(resolveCatalogInsertPlace(grid, root, 'element', 'inside')).toBeNull()
    const target = must(resolveCatalogInsertPlace(grid, root, 'element', 'after'))
    pageOps.isMounted = () => false
    expect(insertFromCatalog(target, node('Section'))).toBeNull()
    expect(pageOps.setComponents).not.toHaveBeenCalled()
    expect(root.updateObject).not.toHaveBeenCalled()
  })

  it.each(['LayoutHeader', 'LayoutFooter'])(
    'keeps layouts, elements and clipboard content inside %s',
    (area) => {
      const legacy = node('Section')
      const root = node(area, { color: 'blue' }, [legacy])
      const layout = ops(node('LayoutRoot', {}, [root, node('LayoutBody')]))
      const page = { object: buildPage().page, updateObject: jest.fn() }
      const updateObject = jest.fn((object, patch) => Object.assign(object, patch))
      const selection = { object: root, parentOps: layout, updateObject }
      expect(defaultCatalogPosition(selection, page)).toBe('inside')

      expect(editableChildren(root)).toEqual([])
      const place = must(resolveCatalogInsertPlace(selection, page, 'layout'))
      expect(getCatalogInsertHint(place)).toBe(
        area === 'LayoutHeader'
          ? 'Добавится в шапку на всех страницах'
          : 'Добавится в подвал на всех страницах'
      )
      const section = must(insertFromCatalog(place, node('Section')))
      expect(root.props).toMatchObject({
        sharedBlocks: true,
        color: 'blue',
        legacyComponents: [legacy],
      })
      const item = insertFromCatalog(
        must(resolveCatalogInsertPlace(selection, page)),
        node('CourseOrder')
      )
      const pasted = pasteComponent({
        object: root,
        updateObject,
        operations: layout,
        component: node('HtmlTag', { tag: 'img' }),
      })
      const after = must(resolveCatalogInsertPlace(
        { ...selection, object: section, parentOps: ops(root, layout) },
        page,
        'layout'
      ))
      expect(getCatalogInsertHint(after)).toContain(
        area === 'LayoutHeader' ? 'В шапке' : 'В подвале'
      )
      expect(resolveCatalogInsertPlace(
        { ...selection, object: node('CourseOrder'), parentOps: ops(root, layout) },
        page,
        'layout'
      )).toBeNull()
      const next = insertFromCatalog(after, node('Section'))
      expect(editableChildren(root)).toEqual([section, next, item, pasted])
      expect(layout.setComponents).not.toHaveBeenCalled()
      expect(page.updateObject).not.toHaveBeenCalled()
    }
  )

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
