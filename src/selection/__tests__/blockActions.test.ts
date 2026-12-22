import { buildPage, node, ops } from '../../__tests__/helpers/tree'
import { getBlockActions } from '../blockActions'
import { changeSectionColumns, isLegacyGrid } from '../../helpers/sectionLayout'
import { getComponentLabel } from '../../helpers/componentLabel'
import { createAccordionItem } from '../../helpers/accordion'
import {
  defaultCatalogPosition,
  resolveCatalogInsertPlace,
} from '../../catalog/insertPlace'
import { canPasteBlock, pasteComponent } from '../../clipboard/paste'
import { splitParagraphByBlocks } from '../../helpers/paragraphBlocks'
import { duplicateBlock, restoreComponent } from '../../helpers/componentsTree'

it('resets only section anchors in duplicates and pasted copies, preserving undo and HTML', () => {
  const html = node('HtmlTag', { tag: 'section', id: 'custom' }, [
    node('HtmlTag', { tag: 'a', href: '#qa-grid' }),
  ])
  const column = node('Section', { id: 'qa-col' }, [html])
  const grid = node('Section', { id: 'qa-grid' }, [column])
  const snapshot = JSON.stringify(grid)
  const page = node('Section', {}, [grid])
  const parentOps = ops(page)
  const actions = getBlockActions({ object: grid, parentOps })
  const duplicates = duplicateBlock(page.components, 0)!
  const inserted = pasteComponent({
    object: grid,
    operations: parentOps,
    component: grid,
    updateObject: jest.fn(),
    actions,
  })!
  for (const copy of [duplicates[1], inserted]) {
    expect(copy.props).not.toHaveProperty('id')
    expect(copy.components[0].props).not.toHaveProperty('id')
    expect(copy.components[0].components[0]).toEqual(html)
  }
  expect(JSON.stringify(grid)).toBe(snapshot)
  expect(duplicates[0]).toBe(grid)
  expect(restoreComponent([inserted], 0, grid)[0].props.id).toBe('qa-grid')
})

it('inserts a copied column after an empty column but ordinary blocks inside it', () => {
  const left = node('Section')
  const right = node('Section', { id: 'source' })
  const grid = node('Section', { style: { gridTemplateColumns: 'repeat(2, 6fr)' } }, [left, right])
  const parentOps = ops(grid)
  const actions = getBlockActions({ object: left, parentOps })
  const updateObject = jest.fn()
  const destination = { object: left, operations: parentOps, actions, updateObject }
  const inserted = pasteComponent({ ...destination, component: right, column: true })
  expect(grid.components).toEqual([left, inserted, right])
  expect(inserted?.props).not.toHaveProperty('id')
  expect(updateObject).not.toHaveBeenCalled()
  const text = node('HtmlTag', { tag: 'p', text: 'Внутри' })
  pasteComponent({ ...destination, component: text })
  expect(updateObject).toHaveBeenCalledWith(left, { components: [text] })
  expect(parentOps.setComponents).toHaveBeenCalledTimes(1)
})

it('does not move ancestors at either edge of a column', () => {
  const {
    heading,
    wrapper,
    wrapperOps,
    image,
    columnOps,
    page,
    section,
    pageOps,
  } = buildPage()
  page.components.unshift(node('Section'))
  page.components.push(node('Section'))
  const first = getBlockActions({ object: heading, parentOps: wrapperOps })
  expect(first.target?.object).toBe(wrapper)
  expect(first.canMoveUp).toBe(false)
  expect(first.canMoveDown).toBe(true)
  const last = getBlockActions({ object: image, parentOps: columnOps })
  expect(last.canMoveUp).toBe(true)
  expect(last.canMoveDown).toBe(false)
  expect(
    getBlockActions({ object: section, parentOps: pageOps }).canChangeLayout
  ).toBe(true)
  expect(getBlockActions({ object: page, parentOps: null })).toMatchObject({
    target: null,
    pageRoot: true,
    canChangeLayout: false,
    canRemove: false,
    canDuplicate: false,
  })
})

it('uses horizontal movement only on columns, without changing parent layout', () => {
  const left = node('Section')
  const right = node('Section')
  const parentOps = ops(
    node('Section', { style: { gridTemplateColumns: 'repeat(2, 6fr)' } }, [
      left,
      right,
    ])
  )
  expect(getBlockActions({ object: left, parentOps })).toMatchObject({
    horizontal: true,
    canMoveUp: false,
    canMoveDown: true,
    canChangeLayout: false,
    moveUpLabel: 'Переместить влево',
    moveDownLabel: 'Переместить вправо',
    duplicateHint: expect.stringContaining('новый ряд'),
  })
  expect(getBlockActions({ object: right, parentOps })).toMatchObject({
    canMoveUp: true,
    canMoveDown: false,
  })
})

it('converts only a recognized legacy statistics grid on an explicit layout change', () => {
  const card = { tag: 'div', className: 'sc-fnykZs ksaLYu' }
  const children = [1, 2, 3].map((i) =>
    node('HtmlTag', card, [
      node('HtmlTag', { role: 'text-block-widget', text: String(i) }),
    ])
  )
  const grid = node(
    'HtmlTag',
    {
      ...card,
      style: {
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 4fr)',
        background: '#234',
      },
    },
    children
  )
  const snapshot = JSON.stringify(grid)
  const root = node('Section', {}, [grid])
  expect(
    getBlockActions({ object: grid, parentOps: ops(root) }).canChangeLayout
  ).toBe(true)
  expect(getComponentLabel(grid, root, { parentIsRoot: true })).toBe('Секция')
  expect(getComponentLabel(children[0], grid)).toBe('Колонка')
  expect(
    isLegacyGrid(node('HtmlTag', { ...grid.props, role: 'article' }, children))
  ).toBe(false)
  expect(
    isLegacyGrid(
      node('HtmlTag', { ...grid.props, className: 'arbitrary' }, children)
    )
  ).toBe(false)
  const converted = changeSectionColumns(grid, 2)
  expect(converted.component).toBe('Section')
  expect(converted.props.style?.background).toBe('#234')
  expect(converted.props.tag).toBeUndefined()
  expect(converted.components).toHaveLength(2)
  expect(converted.components[1].component).toBe('Section')
  expect(converted.components[1].components.map((c) => c.props.text)).toEqual([
    '2',
    '3',
  ])
  expect(JSON.stringify(grid)).toEqual(snapshot)
  const anchored = node('HtmlTag', { ...grid.props, id: 'statistics' }, [
    { ...children[0], props: { ...children[0].props, id: 'card' } },
    ...children.slice(1),
  ])
  const copy = duplicateBlock([anchored], 0)![1]
  expect(copy.props).not.toHaveProperty('id')
  expect(copy.components[0].props).not.toHaveProperty('id')
  const parentOps = ops(copy)
  const object = copy.components[0]
  const inserted = pasteComponent({
    object,
    operations: parentOps,
    actions: getBlockActions({ object, parentOps }),
    column: true,
    component: node('Section'),
    updateObject: jest.fn(),
  })
  expect(copy.components[1]).toBe(inserted)
  expect(isLegacyGrid(copy)).toBe(true)
})

it.each(['title', 'answer', 'pair'])(
  'acts on the whole question when selecting its %s',
  (part) => {
    const first = createAccordionItem(1)
    const last = createAccordionItem(2)
    const script = node('HtmlTag', { tag: 'script' })
    const list = node('HtmlTag', { tag: 'div', role: 'accordion' }, [
      script,
      first,
      last,
    ])
    const root = ops(node('Section', {}, [list]))
    const listOps = ops(list, root)
    const parentOps = part === 'pair' ? listOps : ops(first, listOps)
    const object =
      part === 'pair' ? first : first.components[part === 'title' ? 0 : 1]
    const selection = { object, parentOps, updateObject: jest.fn() }
    const actions = getBlockActions(selection)
    expect(actions.target?.object).toBe(first)
    expect(actions.canMoveUp).toBe(false)
    expect(actions.canMoveDown).toBe(true)
    expect(actions.canRemove).toBe(true)
    expect(actions.duplicateHint).toBe('Дублировать вопрос с ответом')
    expect(defaultCatalogPosition(selection, null)).toBeUndefined()
    expect(
      resolveCatalogInsertPlace(selection, null, 'layout', 'after')
    ).toBeNull()
    expect(
      resolveCatalogInsertPlace(
        { ...selection, object: list, parentOps: root },
        null,
        'element',
        'inside'
      )
    ).toBeNull()
    expect(
      defaultCatalogPosition(
        { ...selection, object: list, parentOps: root },
        null
      )
    ).toBe('after')
    const plain = node('HtmlTag', { tag: 'p' })
    expect(canPasteBlock(actions, plain)).toBe(false)
    const paste = (component: typeof first) =>
      pasteComponent({
        object,
        updateObject: selection.updateObject,
        operations: parentOps,
        component,
        actions,
      })
    expect(paste(plain)).toBeNull()
    const inserted = paste(last)
    expect(inserted?.components).toHaveLength(2)
    expect(list.components).toEqual([script, first, inserted, last])
    expect(first.components).toHaveLength(2)
    list.components = [script, first]
    expect(getBlockActions(selection).canRemove).toBe(false)
  }
)

it('keeps a multiline answer as a single role inside its pair', () => {
  const answer = createAccordionItem(1).components[1]
  const line = node('HtmlTag', { tag: 'div' }, [
    node('HtmlTag', { text: 'Дополнение' }),
  ])
  const next = splitParagraphByBlocks(answer, [...answer.components, line])
  expect(next).toHaveLength(1)
  expect(next?.[0].props.role).toBe('spoiler-content')
  expect(next?.[0].components[1].props.tag).toBe('br')
  expect(next?.[0].components[2].props.text).toBe('Дополнение')
})
