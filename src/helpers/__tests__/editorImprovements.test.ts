import { RedactorComponentObject } from '../../RedactorComponent/interfaces'
import { splitParagraphByBlocks } from '../paragraphBlocks'
import {
  changeSectionColumns,
  getSectionColumnCount,
  hasSectionColumns,
} from '../sectionLayout'
import { uploadFileFromComputer } from '../uploadFromComputer'
import { mergeClassNames } from '../../components/HtmlTag/helpers'
import { findComponentInParent } from '../findComponentInParent'
import {
  canCopyComponent,
  copyToEditorClipboard,
  EDITOR_CLIPBOARD_STORAGE_KEY,
  parseClipboard,
  readEditorClipboardEntry,
  resetEditorClipboardMemory,
  serializeClipboard,
} from '../../clipboard/editorClipboard'
import { pasteComponent, resolvePastePlace } from '../../clipboard/paste'
import { RedactorParentContextValue } from '../../hooks/useRedactorRenderComponents/ParentContext'

type Node = RedactorComponentObject

const text = (value: string): Node => ({
  name: 'HtmlTag',
  component: 'HtmlTag',
  props: { text: value },
  components: [],
})

const tag = (name: string, components: Node[] = [], props = {}): Node => ({
  name: 'HtmlTag',
  component: 'HtmlTag',
  props: { tag: name as 'p', ...props },
  components,
})

const section = (components: Node[] = [], props = {}): Node => ({
  name: 'Section',
  component: 'Section',
  props,
  components,
})

describe('splitParagraphByBlocks', () => {
  const p = tag('p', [], { className: 'lead', style: { color: 'red' } })
  const list = tag('ul', [tag('li', [text('один')]), tag('li', [text('два')])])

  it('keeps a paragraph without blocks', () => {
    expect(splitParagraphByBlocks(p, [text('abc'), tag('b', [text('x')])])).toBeNull()
  })

  it('replaces a paragraph that became a list', () => {
    expect(splitParagraphByBlocks(p, [list])).toEqual([list])
  })

  it('splits text before and after the list into paragraphs with the same look', () => {
    const result = splitParagraphByBlocks(p, [
      text('до'),
      list,
      tag('br'),
      text('после'),
    ])

    expect(result).toHaveLength(3)
    expect(result?.[0]).toMatchObject({
      props: { tag: 'p', className: 'lead', style: { color: 'red' } },
      components: [text('до')],
    })
    expect(result?.[1]).toBe(list)
    expect(result?.[2].components).toEqual([tag('br'), text('после')])
  })

  it('continues a heading with plain text, keeping its alignment', () => {
    const h2 = tag('h2', [], { id: 'about', style: { color: 'red', fontSize: '32px', textAlign: 'center' } })
    const result = splitParagraphByBlocks(h2, [
      tag('div', [tag('br')]),
      text('Заголовок'),
      tag('div', [text('Текст')]),
      list,
      tag('div', [text('Ещё')]),
    ])

    expect(result?.map((node) => node.props.tag)).toEqual(['h2', 'p', 'ul', 'p'])
    expect(result?.[0].props).toEqual({ ...h2.props })
    expect(result?.[1].props).toEqual({
      tag: 'p',
      style: { fontSize: '16px', fontWeight: '400', textAlign: 'center' },
    })
  })

  it('drops blank leftovers and turns div lines into paragraphs', () => {
    const result = splitParagraphByBlocks(p, [
      text('  '),
      list,
      tag('div', [text('строка')]),
      tag('div', [tag('br')]),
    ])

    expect(result?.map((n) => n.props.tag)).toEqual(['ul', 'p'])
    expect(result?.[1].components).toEqual([text('строка')])
  })

  it('does not touch containers and keeps the id out of copies', () => {
    expect(splitParagraphByBlocks(tag('div'), [list])).toBeNull()

    const withId = { ...p, id: 'x' }
    const result = splitParagraphByBlocks(withId, [text('a'), list])

    expect(result?.[0].id).toBeUndefined()
  })

  it.each([
    ['text first', [text('a'), list, text('b')]],
    ['list first', [list, text('b')]],
    ['nested lines', [tag('div', [text('a'), list]), tag('div', [text('b')])]],
  ])('keeps the anchor only on the first part, %s', (_name, components) => {
    const heading = tag('h2', [], { id: 'zapis' })
    const [first, ...rest] = splitParagraphByBlocks(heading, components) ?? []

    expect(first.props.id).toBe('zapis')
    expect(rest.length).toBeGreaterThan(0)
    expect(rest.some((n) => n.props.id)).toBe(false)
  })
})

describe('changeSectionColumns', () => {
  const grid = (count: number, columns: Node[]) =>
    section(columns, {
      id: 'anchor',
      style: {
        display: 'grid',
        gridTemplateColumns: `repeat(${count}, ${12 / count}fr)`,
        gridTemplateRows: 'auto auto',
        gridGap: '10px',
        background: '#fff',
      },
    })

  const a = text('a')
  const b = text('b')
  const c = text('c')

  it('reads the column count', () => {
    expect(getSectionColumnCount(section([a]))).toBe(1)
    expect(
      getSectionColumnCount(grid(3, [section([a]), section(), section()]))
    ).toBe(3)
    expect(hasSectionColumns(grid(2, [section(), a]))).toBe(false)
  })

  it('merges extra columns into the last one', () => {
    const result = changeSectionColumns(
      grid(3, [section([a]), section([b]), section([c])]),
      2
    )

    expect(result.props.style ?? {}).toMatchObject({
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 6fr)',
      background: '#fff',
    })
    expect(result.props.style?.gridTemplateRows).toBeUndefined()
    expect(result.props.id).toBe('anchor')
    expect(result.components.map((n) => n.components)).toEqual([[a], [b, c]])
  })

  it('adds empty columns and drops manual placement', () => {
    const tall = section([a], { style: { gridRowStart: 1, gridRowEnd: 3, padding: '8px' } })
    const result = changeSectionColumns(grid(3, [tall, section([b])]), 4)

    expect(result.components).toHaveLength(4)
    expect(result.components[0].props.style).toEqual({ padding: '8px' })
    expect(result.props.style?.gridTemplateColumns).toBe('repeat(4, 3fr)')
  })

  it('one column puts every element into the section itself', () => {
    const result = changeSectionColumns(
      grid(2, [section([a]), section([b, c])]),
      1
    )

    expect(result.props.style).toEqual({ background: '#fff' })
    expect(result.components).toEqual([a, b, c])
  })

  it('a plain section becomes the first column', () => {
    const result = changeSectionColumns(section([a, b]), 3)

    expect(result.components.map((n) => n.components)).toEqual([[a, b], [], []])
    expect(result.props.style?.gridGap).toBe('10px')
  })
})

describe('editor clipboard', () => {
  const storage = () => {
    const data = new Map<string, string>()

    return {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => void data.set(key, value),
    }
  }

  beforeEach(() => resetEditorClipboardMemory())

  it('prefers the latest copy after a quota failure', () => {
    const store = storage()
    copyToEditorClipboard(text('old'), store)
    store.setItem = () => { throw new Error('quota') }
    copyToEditorClipboard(text('new'), store)
    expect(readEditorClipboardEntry(store)?.component).toEqual(text('new'))
  })

  it('refuses shared blocks', () => {
    expect(canCopyComponent({ ...text('x'), id: 'block' })).toBe(false)
    expect(copyToEditorClipboard({ ...text('x'), id: 'block' }, storage())).toBe(false)
  })

  it('round-trips through storage and returns a fresh copy each time', () => {
    const store = storage()
    const node = tag('p', [text('x')])

    expect(copyToEditorClipboard(node, store)).toBe(true)
    expect(parseClipboard(store.getItem(EDITOR_CLIPBOARD_STORAGE_KEY))?.component).toEqual(node)

    const first = readEditorClipboardEntry(store)?.component
    const second = readEditorClipboardEntry(store)?.component

    expect(first).toEqual(node)
    expect(first).not.toBe(second)
  })

  it('falls back to memory without storage and ignores broken data', () => {
    copyToEditorClipboard(text('mem'), null)

    expect(readEditorClipboardEntry(null)?.component).toEqual(text('mem'))
    expect(parseClipboard('{')).toBeNull()
    expect(parseClipboard(JSON.stringify({ version: 99, component: text('x') }))).toBeNull()
    expect(parseClipboard(serializeClipboard(text('ok')))?.component).toEqual(text('ok'))
  })
})

describe('paste place', () => {
  const ops = (
    parent: Node,
    onSet: (components: Node[]) => void
  ): RedactorParentContextValue => ({
    getObject: () => parent,
    setComponents: onSet,
    parent: null,
    subscribe: () => () => undefined,
    isMounted: () => true,
  })

  it('goes into an empty column', () => {
    const column = section()
    const update = jest.fn()
    const pasted = text('x')

    expect(resolvePastePlace(column, ops(section([column]), jest.fn()))).toEqual({
      kind: 'inside',
    })

    pasteComponent({ object: column, updateObject: update, operations: null, component: pasted })

    expect(update).toHaveBeenCalledWith(column, { components: [pasted] })
  })

  it('goes after a filled block or a text', () => {
    const p = tag('p', [text('a')])
    const other = tag('img')
    const parent = section([p, other])
    const set = jest.fn()
    const pasted = tag('h2')

    pasteComponent({
      object: p,
      updateObject: jest.fn(),
      operations: ops(parent, set),
      component: pasted,
    })

    expect(set).toHaveBeenCalledWith([p, pasted, other])
  })

  it.each(['LayoutHeader', 'LayoutFooter'])('pastes inside %s, never next to it', (component) => {
    const legacy = text('a')
    const area = { ...section([legacy]), component }
    const updateObject = jest.fn()
    const operations = ops(section([area]), jest.fn())
    const pasted = tag('p')

    expect(resolvePastePlace(area, operations)).toEqual({ kind: 'inside' })
    pasteComponent({ object: area, updateObject, operations, component: pasted })
    expect(updateObject).toHaveBeenCalledWith(area, {
      components: [pasted],
      props: { ...area.props, sharedBlocks: true, legacyComponents: [legacy] },
    })
    expect(operations.setComponents).not.toHaveBeenCalled()
  })

  it('has no place next to the site shell', () => {
    expect(
      resolvePastePlace(
        { ...section([text('a')]), component: 'LayoutBody' },
        ops(section(), jest.fn())
      )
    ).toBeNull()
  })
})

describe('uploadFileFromComputer', () => {
  const file = { name: 'photo.jpg' } as File

  it('uses the site files when the app gives an uploader', async () => {
    const site = jest.fn().mockResolvedValue('/photo.jpg')
    const lms = jest.fn()

    await expect(
      uploadFileFromComputer({ file, uploadSiteFile: site, uploadToLms: lms })
    ).resolves.toBe('/photo.jpg')
    expect(lms).not.toHaveBeenCalled()
  })

  it('keeps the lms-back storage otherwise and passes errors through', async () => {
    const lms = jest.fn().mockResolvedValue('https://s3/photo.jpg')

    await expect(uploadFileFromComputer({ file, uploadToLms: lms })).resolves.toBe(
      'https://s3/photo.jpg'
    )

    const tooLarge = jest.fn().mockRejectedValue(new Error('Файл больше 50 МБ'))

    await expect(
      uploadFileFromComputer({ file, uploadSiteFile: tooLarge, uploadToLms: lms })
    ).rejects.toThrow('Файл больше 50 МБ')
  })
})

describe('console noise', () => {
  it('mergeClassNames joins className and the class attribute', () => {
    expect(mergeClassNames('a', 'b')).toBe('a b')
    expect(mergeClassNames(undefined, ' ')).toBeUndefined()
  })

  it('a silent lookup does not log a stale selection', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => undefined)

    expect(findComponentInParent([text('a')], text('b'), { silent: true })).toBeUndefined()
    expect(spy).not.toHaveBeenCalled()
    spy.mockRestore()
  })
})
