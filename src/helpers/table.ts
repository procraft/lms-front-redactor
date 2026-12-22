import { normalizeStyleProp } from '../components/HtmlTag/helpers'
import { RedactorComponentObject } from '../RedactorComponent/interfaces'
import type { RedactorParentContextValue } from '../hooks/useRedactorRenderComponents/ParentContext'

type Node = RedactorComponentObject
type TreeObject = Readonly<Node>
type Style = Record<string, unknown>

const GROUPS = ['thead', 'tbody', 'tfoot']
const CELLS = ['td', 'th']
const LINE = '1px solid #cbd5e1'

// В старых данных среди детей бывает null
const tagOf = (node: TreeObject | null) => String(node?.props?.tag ?? '').toLowerCase()
const isRow = (node: TreeObject) => tagOf(node) === 'tr'
const isCell = (node: TreeObject) => CELLS.includes(tagOf(node))
const isGroup = (node: TreeObject) => GROUPS.includes(tagOf(node))

/** Служебные уровни между таблицей и ячейкой: в пути и по Esc пропускаются */
export const isTableInnerLevel = (node: TreeObject): boolean => isRow(node) || isGroup(node)

/** Внутри таблицы, но вне ячейки, блоку места нет */
export const isTableFrame = (node: TreeObject): boolean =>
  tagOf(node) === 'table' || isTableInnerLevel(node)

/**
 * Копия, перенос или удаление одной ячейки сдвинули бы строку относительно
 * остальных: для них есть действия со строкой и столбцом
 */
export const isTableFixedPart = (node: TreeObject): boolean => isCell(node) || isGroup(node)

const styleOf = (node: TreeObject) => (normalizeStyleProp(node.props?.style) ?? {}) as Style

const cellStyle = (header: boolean, lines = true): Style => ({
  ...(lines ? { border: LINE } : {}),
  padding: '8px 12px',
  height: '40px',
  boxSizing: 'border-box',
  textAlign: 'left',
  ...(header ? { backgroundColor: '#f1f5f9', color: '#1e293b' } : {}),
})

const tag = (name: keyof JSX.IntrinsicElements, components: Node[] = [], style?: Style): Node => ({
  name: 'HtmlTag',
  component: 'HtmlTag',
  props: { tag: name, ...(style ? { style } : {}) },
  components,
})

const text = (value: string): Node => ({
  name: 'HtmlTag',
  component: 'HtmlTag',
  props: { text: value },
  components: [],
})

/** Обёртка прокручивает широкую таблицу на телефоне, не растягивая страницу */
export function createTable(rows = 3, columns = 3): Node {
  const row = (index: number) =>
    tag(
      'tr',
      Array.from({ length: columns }, (_, column) =>
        index
          ? tag('td', [], cellStyle(false))
          : tag('th', [text(`Столбец ${column + 1}`)], cellStyle(true))
      )
    )
  const wrapper = tag(
    'div',
    [
      tag('table', [tag('tbody', Array.from({ length: rows }, (_, index) => row(index)))], {
        borderCollapse: 'collapse',
        width: '100%',
      }),
    ],
    { overflowX: 'auto', margin: '16px 0' }
  )
  wrapper.props.role = 'text-block-widget'
  return wrapper
}

export type TableSelection = {
  table: TreeObject
  operations: RedactorParentContextValue
  /** Строка и столбец выделенной ячейки; -1 — выделена не ячейка */
  row: number
  column: number
}

export function getTableRows(table: TreeObject): Node[] {
  return (table.components ?? []).reduce<Node[]>(
    (rows, node) =>
      isRow(node)
        ? [...rows, node]
        : isGroup(node)
        ? [...rows, ...(node.components ?? []).filter(isRow)]
        : rows,
    []
  )
}

export const getRowCells = (row: TreeObject) => (row.components ?? []).filter(isCell)

/** Таблица, внутри которой выделение: сама таблица, строка или ячейка */
export function findTableSelection(
  object: TreeObject,
  parentOps: RedactorParentContextValue | null
): TableSelection | null {
  if (!isTableFrame(object) && !isCell(object)) return null
  let node = object
  let row: TreeObject | null = null
  let cell: TreeObject | null = null
  for (let ops = parentOps; ops; ops = ops.parent) {
    if (isCell(node)) cell = node
    if (isRow(node)) row = node
    if (tagOf(node) === 'table') {
      return {
        table: node,
        operations: ops,
        row: row ? getTableRows(node).indexOf(row as Node) : -1,
        column: row && cell ? getRowCells(row).indexOf(cell as Node) : -1,
      }
    }
    node = ops.getObject()
  }
  return null
}

/** Объединённые ячейки: номер столбца в строках не совпадает, структуру не меняем */
export function isRegularTable(table: TreeObject): boolean {
  const rows = getTableRows(table).map(getRowCells)
  return (
    rows.length > 0 &&
    rows.every(
      (cells) =>
        cells.length === rows[0].length &&
        cells.every(({ props }) =>
          [props.colSpan, props.colspan, props.rowSpan, props.rowspan].every(
            (span) => span === undefined || Number(span) === 1
          )
        )
    )
  )
}

/** change возвращает строки вместо данной: пусто — удалить, две — вставить рядом */
function mapRows(table: TreeObject, change: (row: Node, index: number) => Node[]): Node {
  let index = 0
  const visit = (nodes: Node[]): Node[] =>
    nodes.reduce<Node[]>(
      (result, node) => [
        ...result,
        ...(isRow(node)
          ? change(node, index++)
          : isGroup(node)
          ? [{ ...node, components: visit(node.components ?? []) }]
          : [node]),
      ],
      []
    )
  return { ...table, components: visit(table.components ?? []) } as Node
}

const LINE_KEYS = ['border', 'borderTop', 'borderRight', 'borderBottom', 'borderLeft', 'borderWidth', 'borderStyle', 'borderColor']
const hasLines = (cell: TreeObject) => {
  const style = styleOf(cell)
  return LINE_KEYS.some((key) => !/^(0(px)?|none)?(\s|$)/.test(String(style[key] ?? '')))
}

/** Новая ячейка без содержимого: линии как у соседней, цвета шапки не переносятся */
const emptyCell = (sample: TreeObject, name = tagOf(sample) as 'td' | 'th'): Node =>
  tag(name, [], cellStyle(name === 'th', hasLines(sample)))

/** Вставляет row в группу с номером group (или прямо в таблицу, если group — null) */
function insertRow(table: TreeObject, row: Node, group: number | null, position: number): Node {
  const insert = (nodes: Node[]) => [...nodes.slice(0, position), row, ...nodes.slice(position)]
  const components = table.components ?? []
  return {
    ...table,
    components:
      group === null
        ? insert(components)
        : components.map((node, index) =>
            index === group ? { ...node, components: insert(node.components ?? []) } : node
          ),
  }
}

export function addTableRow(table: TreeObject, after: number): Node {
  const rows = getTableRows(table)
  const position = after < 0 ? rows.length - 1 : after
  const sample = rows[position]
  if (!sample) return table as Node
  const row = tag('tr', getRowCells(sample).map((cell) => emptyCell(cell, 'td')))
  const isHead = table.components.some((node) => tagOf(node) === 'thead' && node.components?.includes(sample))
  const body = table.components.findIndex((node) => tagOf(node) === 'tbody')
  // Под шапкой начинаются обычные строки
  if (isHead && body >= 0) return insertRow(table, row, body, 0)
  return mapRows(table, (item) => (item === sample ? [item, row] : [item]))
}

export function addTableColumn(table: TreeObject, after: number): Node {
  return mapRows(table, (row) => {
    const cells = getRowCells(row)
    const sample = cells[after < 0 ? cells.length - 1 : after]
    if (!sample) return [row]
    const components = [...row.components]
    components.splice(components.indexOf(sample) + 1, 0, emptyCell(sample))
    return [{ ...row, components }]
  })
}

export function removeTableRow(table: TreeObject, target: number): Node {
  return mapRows(table, (row, index) => (index === target ? [] : [row]))
}

export function removeTableColumn(table: TreeObject, target: number): Node {
  return mapRows(table, (row) => {
    const cell = getRowCells(row)[target]
    return [{ ...row, components: (row.components ?? []).filter((node) => node !== cell) }]
  })
}

/**
 * «Вернуть»: удалённая из source строка встаёт на прежнее место. Тексты, набранные
 * после удаления, остаются; строк и столбцов с тех пор не добавляли и не удаляли.
 */
export function restoreTableRow(table: TreeObject, source: TreeObject, target: number): Node {
  const row = getTableRows(source)[target]
  const group = source.components.findIndex((node) => isGroup(node) && node.components?.includes(row))
  return group < 0
    ? insertRow(table, row, null, source.components.indexOf(row))
    : insertRow(table, row, group, source.components[group].components.indexOf(row))
}

/** «Вернуть» для столбца, условия те же */
export function restoreTableColumn(table: TreeObject, source: TreeObject, target: number): Node {
  const rows = getTableRows(source)
  return mapRows(table, (row, index) => {
    const original = rows[index] && getRowCells(rows[index])[target]
    if (!original) return [row]
    const components = [...(row.components ?? [])]
    const before = getRowCells(row)[target]
    components.splice(before ? components.indexOf(before) : components.length, 0, original)
    return [{ ...row, components }]
  })
}

export function hasTableLines(table: TreeObject): boolean {
  const cells = getTableRows(table).reduce<Node[]>((all, row) => [...all, ...getRowCells(row)], [])
  return cells.length > 0 && cells.every(hasLines)
}

/** Таблица из Word или Google Docs приходит без линий: ставим или снимаем их у всех ячеек */
export function withTableLines(table: TreeObject, lines: boolean): Node {
  const next = mapRows(table, (row) => [
    {
      ...row,
      components: (row.components ?? []).map((cell) => {
        if (!isCell(cell)) return cell
        const style: Style = { ...styleOf(cell) }
        LINE_KEYS.forEach((key) => delete style[key])
        return {
          ...cell,
          props: {
            ...cell.props,
            style: lines ? { ...cellStyle(tagOf(cell) === 'th'), ...style, border: LINE } : style,
          },
        }
      }),
    },
  ])
  return lines
    ? { ...next, props: { ...next.props, style: { ...styleOf(next), borderCollapse: 'collapse' } } }
    : next
}
