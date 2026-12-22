import { RedactorComponentObject } from '../../RedactorComponent/interfaces'
import type { RedactorParentContextValue } from '../../hooks/useRedactorRenderComponents/ParentContext'
import {
  addTableColumn,
  addTableRow,
  createTable,
  findTableSelection,
  getTableRows,
  hasTableLines,
  isRegularTable,
  removeTableColumn,
  removeTableRow,
  restoreTableColumn,
  restoreTableRow,
  withTableLines,
} from '../table'
import { getBlockActions } from '../../selection/blockActions'
import { getSelectionPath } from '../../selection/path'
import { resolveCatalogInsertPlace } from '../../catalog/insertPlace'

const table = () => createTable().components[0]
const size = (node: RedactorComponentObject) => getTableRows(node).map((row) => row.components.length)
const ops = (
  object: RedactorComponentObject,
  parent: RedactorParentContextValue | null
): RedactorParentContextValue => ({
  getObject: () => object,
  setComponents: () => undefined,
  parent,
  subscribe: () => () => undefined,
  isMounted: () => true,
})

describe('таблица', () => {
  it('новая: шапка и две строки, с линиями', () => {
    expect(size(table())).toEqual([3, 3, 3])
    expect(getTableRows(table())[0].components[0].props.tag).toBe('th')
    expect(hasTableLines(table())).toBe(true)
    expect(isRegularTable(table())).toBe(true)
  })

  it('строка ниже шапки состоит из обычных ячеек', () => {
    const next = addTableRow(table(), 0)
    expect(size(next)).toEqual([3, 3, 3, 3])
    expect(getTableRows(next)[1].components.map(({ props }) => props.tag)).toEqual(['td', 'td', 'td'])
    expect(size(addTableRow(table(), -1))).toEqual([3, 3, 3, 3])
  })

  it('столбец встаёт справа от ячейки, в шапке — th', () => {
    const next = addTableColumn(table(), 0)
    expect(size(next)).toEqual([4, 4, 4])
    const header = getTableRows(next)[0].components
    expect(header[1].props.tag).toBe('th')
    expect(header[1].components).toEqual([])
    expect(header[2]).toEqual(getTableRows(table())[0].components[1])
  })

  it('удаление и исходная таблица без изменений', () => {
    const source = table()
    const copy = JSON.stringify(source)
    expect(size(removeTableRow(source, 1))).toEqual([3, 3])
    expect(size(removeTableColumn(source, 2))).toEqual([2, 2, 2])
    expect(JSON.stringify(source)).toBe(copy)
  })

  it('удалённые строка и столбец возвращаются на место', () => {
    const source = table()
    ;[0, 1, 2].forEach((index) => {
      expect(restoreTableRow(removeTableRow(source, index), source, index)).toEqual(source)
      expect(restoreTableColumn(removeTableColumn(source, index), source, index)).toEqual(source)
    })
  })

  it('строка шапки возвращается в thead, новая под шапкой встаёт в tbody', () => {
    const source = table()
    const [body] = source.components
    const [head, ...rows] = body.components
    source.components = [
      { ...body, props: { tag: 'thead' }, components: [head] },
      { ...body, components: rows },
    ]
    expect(restoreTableRow(removeTableRow(source, 0), source, 0)).toEqual(source)
    const next = addTableRow(source, 0)
    expect(next.components.map(({ components }) => components.length)).toEqual([1, 3])
    expect(next.components[1].components[1]).toBe(rows[0])
  })

  it('линии ставятся вставленной таблице и снимаются', () => {
    const plain = withTableLines(table(), false)
    expect(hasTableLines(plain)).toBe(false)
    const cell = getTableRows(addTableRow(plain, 1))[2].components[0]
    expect(cell.props.style).toMatchObject({ height: '40px' })
    expect(cell.props.style).not.toHaveProperty('border')
    const lined = withTableLines(plain, true)
    expect(hasTableLines(lined)).toBe(true)
    expect(lined.props.style).toMatchObject({ borderCollapse: 'collapse' })
  })

  it('объединённые ячейки: структура не меняется кнопками', () => {
    const merged = table()
    getTableRows(merged)[1].components[0].props.colSpan = 2
    expect(isRegularTable(merged)).toBe(false)
  })

  it('место выделенной ячейки, вне таблицы — null', () => {
    const wrapper = createTable()
    const [node] = wrapper.components
    const [body] = node.components
    const row = body.components[1]
    const cellOps = ops(row, ops(body, ops(node, ops(wrapper, null))))
    expect(findTableSelection(row.components[2], cellOps)).toMatchObject({ table: node, row: 1, column: 2 })
    expect(findTableSelection(node, ops(wrapper, null))).toMatchObject({ row: -1, column: -1 })
    expect(findTableSelection(wrapper, null)).toBeNull()
  })

  it('ячейку нельзя скопировать отдельно, блок встаёт после таблицы, путь короткий', () => {
    const wrapper = createTable()
    const page = { ...wrapper, component: 'Section', name: 'Section', props: {}, components: [wrapper] }
    const [node] = wrapper.components
    const [body] = node.components
    const row = body.components[1]
    const cell = row.components[2]
    const rowOps = ops(body, ops(node, ops(wrapper, ops(page, null))))
    const cellOps = ops(row, rowOps)
    expect(getBlockActions({ object: cell, parentOps: cellOps })).toMatchObject({
      target: null, canDuplicate: false, canRemove: false,
    })
    expect(getBlockActions({ object: row, parentOps: rowOps }).canDuplicate).toBe(true)
    const selection = { object: cell, parentOps: cellOps, updateObject: jest.fn() }
    expect(resolveCatalogInsertPlace(selection, null, 'element', 'after')).toMatchObject({
      mode: 'after', target: { object: wrapper }, label: 'Таблица',
    })
    expect(resolveCatalogInsertPlace({ ...selection, object: row, parentOps: rowOps }, null, 'element', 'inside')).toBeNull()
    expect(getSelectionPath(selection).map(({ label }) => label).slice(-2)).toEqual(['Таблица', 'Ячейка'])
  })
})

it('понимает стиль строкой из вставленного HTML', () => {
  const table = createTable(1, 1).components[0]
  const cell = table.components[0].components[0].components[0]
  ;(cell.props as Record<string, unknown>).style = 'border: none; color: red'
  expect(hasTableLines(table)).toBe(false)
  const lined = withTableLines(table, true)
  expect(hasTableLines(lined)).toBe(true)
  expect(getTableRows(lined)[0].components[0].props.style).toMatchObject({ color: 'red', padding: '8px 12px' })
})

it('видит и снимает линии, заданные по сторонам', () => {
  const table = createTable(1, 1).components[0]
  getTableRows(table)[0].components[0].props.style = { borderTop: '1px solid', borderLeft: '1px solid' }
  expect(hasTableLines(table)).toBe(true)
  expect(hasTableLines(withTableLines(table, false))).toBe(false)
})

it('терпит строку без components и null среди детей', () => {
  const table = createTable(2, 2).components[0]
  const [body] = table.components
  delete (body.components[0] as Partial<RedactorComponentObject>).components
  table.components.push(null as never)
  expect(isRegularTable(table)).toBe(false)
  ;[withTableLines(table, true), removeTableColumn(table, 0), addTableColumn(table, 0), addTableRow(table, 1)].forEach((next) =>
    expect(getTableRows(next).length).toBeGreaterThan(1)
  )
})
