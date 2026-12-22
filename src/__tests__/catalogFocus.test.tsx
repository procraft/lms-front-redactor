import { NodeToHtml } from '../components/ContentEditor/HTMLEditor/MonacoEditor/helpers/NodeToHtml'
/**
 * @jest-environment jsdom
 */
import React, { useEffect, useState } from 'react'
import { act, fireEvent, render, waitFor } from '@testing-library/react'
import { ThemeProvider } from 'styled-components'
import Redactor, { RedactorComponentObject, RedactorComponentProps } from '..'
import { insertFromCatalog, resolveCatalogInsertPlace } from '../catalog/insertPlace'
import { editorSelectionStore } from '../selection/store'
import { subscribeOpenCatalog } from '../selection/actions'
import { node } from './helpers/tree'
import { createAccordionItem } from '../helpers/accordion'
import { readEditorClipboardEntry, resetEditorClipboardMemory, EDITOR_CLIPBOARD_STORAGE_KEY } from '../clipboard/editorClipboard'
import { columnToolbarShift, toolbarLift } from '../hooks/useRedactorComponentInit/RedactorComponentWrapper/chromePlacement'
import { useEditorSelection } from '../selection/useEditorSelection'
import { editorChrome } from '../editorChrome'
import getRedactorObjectComponent from '../hooks/RedactorObjectRender'
import theme from '../theme'

jest.mock('../components/ContentEditor/ContentProxy/ContentEditorTextToolbar', () => ({
  ContentEditorTextToolbar: () => null,
}))

jest.mock('../ui/Modal2', () => ({
  Modal2: ({ children }: React.PropsWithChildren<{}>) => children,
}))

const empty: RedactorComponentObject = {
  name: 'Section', component: 'Section', props: {}, components: [],
}

/**
 * rail — каталог открыт сразу, как левая панель приложения; catalog — каталог
 * открывается по requestOpenCatalog (кнопка пустой секции). Вставка в корень.
 */
function Page({ rail, catalog, initial = empty, onUpdate, pickFile, toolbar }: {
  toolbar?: boolean
  catalog?: boolean
  pickFile?: () => Promise<string | null>
  onUpdate?: () => void
  rail?: boolean
  initial?: RedactorComponentObject
}) {
  const [object, setObject] = useState(initial)
  const updateObject: RedactorComponentProps['updateObject'] = (current, patch) => {
    onUpdate?.()
    setObject({ ...current, ...patch })
  }
  const [requested, requestedSetter] = useState(false)
  useEffect(
    () => (catalog ? subscribeOpenCatalog(() => requestedSetter(true)) : undefined),
    [catalog]
  )

  return (
    <ThemeProvider theme={theme}>
      {(rail || requested) && (
        <editorChrome.AddWidgetCatalog onPick={(item) =>
          insertFromCatalog(
            { mode: 'inside', object, updateObject, pageEnd: true, label: '' },
            item
          )
        } />
      )}
      <Redactor
        object={object}
        updateObject={updateObject}
        getRedactorObjectComponent={getRedactorObjectComponent}
        objectTemplates={[]}
        linksList={undefined}
        showHiddenTags={false}
        inEditMode
        pickFile={pickFile}
        editorChrome={toolbar ? editorChrome : { ...editorChrome, ComponentWrapper: () => null }}
      />
    </ThemeProvider>
  )
}

it('keeps the previous heading readable above a paragraph in a tight column', () => {
  const { getByText } = render(<div><h2>Название</h2><div role="text-block-widget"><p>Абзац</p></div></div>)
  const heading = getByText('Название')
  const paragraph = getByText('Абзац')
  heading.getBoundingClientRect = () => ({ top: 460, bottom: 495 } as DOMRect)
  expect(toolbarLift(paragraph, 520, 40, 60)).toBe(60)
  expect(toolbarLift(paragraph, 560, 40, 60)).toBe(0)
  expect(toolbarLift(paragraph, 520, 40, 450)).toBe(0)
})

it('moves the first column toolbar clear of a heading only when it fits the canvas', () => {
  const { getByText } = render(<div>
    <div><h2>Предметы</h2></div>
    <div style={{ gridTemplateColumns: 'repeat(4, 3fr)' }}><div>Математика</div><div>Русский язык</div></div>
  </div>)
  const column = getByText('Математика')
  column.parentElement!.getBoundingClientRect = () => ({ right: 1400 } as DOMRect)
  const range = document.createRange()
  range.getBoundingClientRect = () => ({ left: 340, right: 495, bottom: 404 } as DOMRect)
  const spy = jest.spyOn(document, 'createRange').mockReturnValue(range)
  try {
    expect(columnToolbarShift(column, 424, 598, 391, 1400)).toBe(79)
    expect(columnToolbarShift(column, 424, 598, 391, 640)).toBe(0)
    expect(columnToolbarShift(column, 424, 598, 410, 1400)).toBe(0)
    expect(columnToolbarShift(getByText('Русский язык'), 700, 874, 391, 1400)).toBe(0)
  } finally {
    spy.mockRestore()
  }
})

it.each(['p', 'button', 'h2'])('shows insertion and a single closed menu for selected %s only', tag => {
  const first = node('HtmlTag', { tag }, [node('HtmlTag', { text: 'Текст блока' })])
  const second = node('HtmlTag', { tag: 'h3' }, [node('HtmlTag', { text: 'Другой блок' })])
  const view = render(<Page toolbar initial={node('Section', {}, [first, second])} />)
  const block = view.getByText('Текст блока')
  fireEvent.mouseOver(block)
  fireEvent.mouseMove(block)
  expect(document.querySelector('.RedactorComponentWrapper--addBlock-button')).toBeNull()
  fireEvent.click(block)
  fireEvent.mouseOver(view.getByText('Другой блок'))
  expect(document.querySelectorAll('.studio-toolbar')).toHaveLength(1)
  expect(view.queryByRole('menu')).toBeNull()
  const open = jest.fn()
  const unsubscribe = subscribeOpenCatalog(open)
  try {
    fireEvent.click(view.getByRole('button', { name: 'Добавить' }))
    expect(open).toHaveBeenLastCalledWith(first, 'after', undefined)
    expect(view.queryByLabelText('Добавить блок внутрь')).toBeNull()
    fireEvent.click(view.getByLabelText('Ещё'))
    expect(view.queryByRole('menuitem', { name: 'Дублировать' })).toBeNull()
    expect(view.getByRole('button', { name: 'Дублировать' })).toBeTruthy()
    expect(view.getByRole('menuitem', { name: 'Удалить' })).toBeTruthy()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(view.queryByRole('menu')).toBeNull()
    expect(editorSelectionStore.getSnapshot()?.object).toBe(first)
  } finally {
    unsubscribe()
  }
})

it('limits the page root to adding sections', () => {
  const page = node('Section', {}, [node('Section')])
  const view = render(<Page toolbar initial={page} />)
  fireEvent.click(view.container.firstElementChild!)
  expect(view.getByRole('button', {name:'Добавить секцию'})).toBeTruthy()
  expect(view.queryByLabelText('Ещё')).toBeNull()
  expect(view.queryByLabelText('Дублировать')).toBeNull()
})

it('keeps copied columns in the grid across clipboard reload and labels the destination', async () => {
  const makeColumn = (id: string) => node('Section', { id }, [
    node('HtmlTag', { tag: 'p' }, [node('HtmlTag', { text: id })]),
  ])
  const grid = node('Section', {
    id: 'grid', style: { display: 'grid', gridTemplateColumns: 'repeat(2, 6fr)' },
  }, [makeColumn('left'), makeColumn('right')])
  const view = render(<Page toolbar initial={node('Section', {}, [grid])} />)
  try {
    fireEvent.click(view.container.querySelector('#right')!)
    fireEvent.keyDown(document, { ctrlKey: true, code: 'KeyC' })
    resetEditorClipboardMemory()
    fireEvent.click(view.container.querySelector('#left')!)
    fireEvent.click(view.getByLabelText('Ещё'))
    fireEvent.click(view.getByRole('menuitem', { name: /Вставить колонку после/ }))
    const columns = () => Array.from(view.container.querySelectorAll('#grid > div'), n => [n.id, n.textContent])
    await waitFor(() => expect(columns()).toEqual([['left', 'left'], ['', 'right'], ['right', 'right']]))
    fireEvent.click(view.container.querySelector('#left')!)
    fireEvent.keyDown(document, { metaKey: true, code: 'KeyV' })
    await waitFor(() => expect(columns()).toHaveLength(4))
    expect(view.container.querySelectorAll('#right')).toHaveLength(1)
    fireEvent.click(view.getByText('left'), { altKey: true })
    fireEvent.keyDown(document, { ctrlKey: true, code: 'KeyC' })
    fireEvent.click(view.container.querySelector('#right')!)
    fireEvent.click(view.getByLabelText('Ещё'))
    fireEvent.click(view.getByRole('menuitem', { name: /Вставить внутрь колонки/ }))
    await waitFor(() => expect(view.container.querySelector('#right')?.textContent).toBe('rightleft'))
    expect(columns()).toHaveLength(4)
  } finally {
    window.localStorage.removeItem(EDITOR_CLIPBOARD_STORAGE_KEY)
    resetEditorClipboardMemory()
  }
})

it('moves, duplicates and copies the whole question even from the answer', async () => {
  const list = node('HtmlTag', {tag:'div',role:'accordion',className:'accordion'}, [
    createAccordionItem(1), createAccordionItem(2)
  ])
  const view = render(<Page toolbar initial={node('Section', {}, [list])} />)
  fireEvent.click(view.getByText('Ответ на вопрос 1'), {altKey:true})
  fireEvent.click(view.getByLabelText('Ещё'))
  expect(view.getByRole('menuitem', {name:'Переместить вопрос выше'}).hasAttribute('disabled')).toBe(true)
  fireEvent.click(view.getByRole('menuitem', {name:'Переместить вопрос ниже'}))
  const pairs = () => Array.from(view.container.querySelectorAll('[role="spoiler"]'), q => q.textContent)
  await waitFor(() => expect(pairs()).toEqual(['Вопрос 2Ответ на вопрос 2','Вопрос 1Ответ на вопрос 1']))
  fireEvent.click(view.getByText('Вопрос 2'), {altKey:true})
  fireEvent.click(view.getByLabelText('Дублировать вопрос с ответом'))
  await waitFor(() => expect(pairs()).toEqual(['Вопрос 2Ответ на вопрос 2','Вопрос 2Ответ на вопрос 2','Вопрос 1Ответ на вопрос 1']))
  fireEvent.click(view.getByText('Ответ на вопрос 1'), {altKey:true})
  try {
    fireEvent.keyDown(document, {ctrlKey:true, code:'KeyC'})
    expect(readEditorClipboardEntry()?.component.components.map(n => n.props.role)).toEqual(['spoiler-title','spoiler-content'])
    fireEvent.keyDown(document, {ctrlKey:true, code:'KeyV'})
    await waitFor(() => expect(pairs().slice(-2)).toEqual(['Вопрос 1Ответ на вопрос 1','Вопрос 1Ответ на вопрос 1']))
  } finally {
    window.localStorage.removeItem(EDITOR_CLIPBOARD_STORAGE_KEY)
    resetEditorClipboardMemory()
  }
})

it('opens the same inside catalog from an empty section or its toolbar', () => {
  const section = node('Section')
  const view = render(<Page toolbar initial={node('Section', {}, [section])} />)
  const open = jest.fn()
  const unsubscribe = subscribeOpenCatalog(open)
  try {
    fireEvent.click(view.getByText('Добавить элемент'))
    expect(view.queryByRole('menu')).toBeNull()
    fireEvent.click(view.getByRole('button', { name: 'Добавить' }))
    expect(open).toHaveBeenCalledTimes(2)
    expect(open).toHaveBeenNthCalledWith(1, section, 'inside', undefined)
    expect(open).toHaveBeenNthCalledWith(2, section, 'inside', undefined)
  } finally {
    unsubscribe()
  }
})

it.each([false, true])('commits typed text before inserting from the toolbar (revisit=%s)', async revisit => {
  const first = node('HtmlTag', { tag: 'h2' }, [node('HtmlTag', { text: 'Текст' })])
  const view = render(<Page toolbar initial={node('Section', {}, [first])} />)
  const block = view.getByText('Текст')
  if (revisit) {
    fireEvent.click(block)
    fireEvent.mouseDown(document.body)
    await waitFor(() => expect(block.hasAttribute('contenteditable')).toBe(false))
  }
  fireEvent.click(block)
  block.textContent = 'Правка'
  await waitFor(() => expect(editorSelectionStore.getSnapshot()?.object).not.toBe(first))
  const open = jest.fn()
  const unsubscribe = subscribeOpenCatalog(open)
  try {
    const after = view.getByRole('button', { name: 'Добавить' })
    fireEvent.mouseDown(after)
    fireEvent.click(after)
    expect(open).toHaveBeenCalledWith(editorSelectionStore.getSnapshot()?.object, 'after', undefined)
    expect(open.mock.calls[0][0].components[0].props.text).toBe('Правка')
    const place = resolveCatalogInsertPlace(editorSelectionStore.getSnapshot(), null, 'element', 'after')
    if (!place) throw new Error('Insertion point lost')
    act(() => { insertFromCatalog(place, node('HtmlTag', { tag: 'hr' })) })
    await waitFor(() => expect(view.container.querySelector('hr')).toBeTruthy())
    expect(view.getByText('Правка')).toBe(block)
  } finally {
    unsubscribe()
  }
})

it.each([
  ['section', 'Текст', 'p'],
  ['section', 'Заголовок', 'h1'],
  ['section', 'Подзаголовок', 'h2'],
  ['rail', 'Текст', 'p'],
  ['rail', 'Заголовок', 'h1'],
  ['rail', 'Подзаголовок', 'h2'],
])('starts typing immediately from %s for %s', async (path, label, tag) => {
  const view = render(<Page rail={path === 'rail'} catalog />)
  if (path === 'section') {
    fireEvent.click(view.getByText('Добавить элемент'))
  }
  fireEvent.click(view.getByText(label))
  const paragraph = view.container.querySelector(tag)!
  await waitFor(() => expect(paragraph.getAttribute('contenteditable')).toBe('true'))
  expect(document.activeElement).toBe(paragraph)
  expect(window.getSelection()?.anchorNode).toBe(paragraph)
  fireEvent.keyDown(paragraph, { key: 'Escape' })
  expect(paragraph.hasAttribute('contenteditable')).toBe(false)
})

it('focuses an existing paragraph only on a direct desktop click', () => {
  const paragraph: RedactorComponentObject = {
    name: 'HtmlTag', component: 'HtmlTag', components: [],
    props: { tag: 'p', 'data-lms-placeholder': 'Напишите здесь текст…' },
  }
  const view = render(<Page initial={{ ...empty, components: [paragraph] }} />)
  const node = view.container.querySelector('p')!
  expect(node.hasAttribute('contenteditable')).toBe(false)
  expect(document.activeElement).not.toBe(node)
  fireEvent.click(node, { altKey: true })
  expect(node.hasAttribute('contenteditable')).toBe(false)
  fireEvent.click(node)
  expect(node.getAttribute('contenteditable')).toBe('true')
  expect(document.activeElement).toBe(node)
})

it('enters text mode on first click and commits input before a click outside', async () => {
  const view = render(<Page initial={{ ...empty, components: [{
    name: 'HtmlTag', component: 'HtmlTag', props: { tag: 'h2' },
    components: [{ name: 'HtmlTag', component: 'HtmlTag', props: { text: 'Текст' }, components: [] }],
  }] }} />)
  const node = view.getByText('Текст')
  fireEvent.click(node)
  expect(node.getAttribute('contenteditable')).toBe('true')
  expect(document.activeElement).toBe(node)
  node.textContent = 'Правка'
  await waitFor(() => expect(node.textContent).toBe('Правка'))
  fireEvent.mouseDown(document.body)
  await waitFor(() => expect(node.hasAttribute('contenteditable')).toBe(false))
  expect(view.getByText('Правка')).toBeTruthy()
})

it('does not dirty the page after entering a heading and leaving without edits', async () => {
  const onUpdate = jest.fn()
  const view = render(<Page onUpdate={onUpdate} initial={{ ...empty, components: [{
    name: 'HtmlTag', component: 'HtmlTag', props: { tag: 'h1' },
    components: [{ name: 'HtmlTag', component: 'HtmlTag', props: { text: 'Школа' }, components: [] }],
  }] }} />)
  const node = view.getByText('Школа')
  fireEvent.click(node)
  node.setAttribute('data-redactor--index', '0')
  node.setAttribute('tabindex', '0')
  await new Promise(resolve => setTimeout(resolve, 0))
  expect(node.getAttribute('contenteditable')).toBe('true')
  await Promise.resolve()
  fireEvent.mouseDown(document.body)
  await waitFor(() => expect(node.hasAttribute('contenteditable')).toBe(false))
  expect(onUpdate).not.toHaveBeenCalled()
})

it.each(['outside', 'Escape'])('tracks the second edit of the same heading after leaving via %s', async (exit) => {
  const onUpdate = jest.fn()
  const view = render(<Page onUpdate={onUpdate} initial={{ ...empty, components: [{
    name: 'HtmlTag', component: 'HtmlTag', props: { tag: 'h1' },
    components: [{ name: 'HtmlTag', component: 'HtmlTag', props: { text: 'Школа' }, components: [] }],
  }] }} />)
  const heading = () => view.container.querySelector('h1')!
  const leave = async () => {
    // Not fireEvent: its act() flushes effects earlier than a browser does.
    if (exit === 'Escape') heading().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    else document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    await waitFor(() => expect(heading().hasAttribute('contenteditable')).toBe(false))
    await act(() => new Promise<void>(resolve => { setTimeout(resolve, 0) }))
  }

  fireEvent.click(heading())
  heading().textContent = 'Школа 1'
  await waitFor(() => expect(onUpdate).toHaveBeenCalled())
  await leave()
  expect(heading().textContent).toBe('Школа 1')

  onUpdate.mockClear()
  fireEvent.click(heading())
  await leave()
  expect(onUpdate).not.toHaveBeenCalled()

  fireEvent.click(heading())
  heading().textContent = 'Школа'
  await waitFor(() => expect(onUpdate).toHaveBeenCalled())
  expect(heading().getAttribute('contenteditable')).toBe('true')
  await leave()
  expect(heading().textContent).toBe('Школа')
})

it.each(['section', 'rail'])('opens image files once for a new image from %s', async (path) => {
  const pickFile = jest.fn().mockResolvedValue('/files/logo.jpg')
  const view = render(<Page rail={path === 'rail'} catalog pickFile={pickFile} />)
  if (path === 'section') fireEvent.click(view.getByText('Добавить элемент'))
  fireEvent.click(view.getByText('Картинка'))
  await waitFor(() => expect(view.container.querySelector('img')?.getAttribute('src')).toBe('/files/logo.jpg'))
  expect(pickFile).toHaveBeenCalledWith({ accept: 'image', current: '' })
  expect(pickFile).toHaveBeenCalledTimes(1)
})

it('does not reopen the file picker after cancellation or on selecting an existing image', async () => {
  const pickFile = jest.fn().mockResolvedValue(null)
  const view = render(<Page rail pickFile={pickFile} />)
  fireEvent.click(view.getByText('Картинка'))
  await waitFor(() => expect(pickFile).toHaveBeenCalledTimes(1))
  const image = view.container.querySelector('img')!
  fireEvent.mouseDown(document.body)
  fireEvent.click(image)
  expect(image.getAttribute('src')).toBe('')
  expect(pickFile).toHaveBeenCalledTimes(1)
})

function Properties() {
  const selection = useEditorSelection()
  if (!selection || selection.kind !== 'text') return null

  return (
    <aside data-redactor-properties>
      <input aria-label="Свойство" />
      <button type="button" onClick={() => {
        const place = resolveCatalogInsertPlace(selection, null)
        if (place) insertFromCatalog(place, {
          component: 'HtmlTag', name: 'HtmlTag', props: { tag: 'hr' }, components: [],
        })
      }}>Добавить блок</button>
    </aside>
  )
}

it.each([
  ['Заголовок', 'h1'],
  ['Подзаголовок', 'h2'],
  ['Текст', 'p'],
])('commits %s before the properties click and inserts beside the edited block', async (label, tag) => {
  const view = render(<><Page catalog /><Properties /></>)
  fireEvent.click(view.getByText('Добавить элемент'))
  fireEvent.click(view.getByText(label))
  const node = view.container.querySelector(tag)!
  await waitFor(() => expect(node.getAttribute('contenteditable')).toBe('true'))
  node.textContent = 'Мой текст'
  await waitFor(() => expect(node.textContent).toBe('Мой текст'))
  const add = view.getByText('Добавить блок')
  fireEvent.mouseDown(add)
  expect(add.isConnected).toBe(true)
  expect(node.hasAttribute('contenteditable')).toBe(false)
  expect(editorSelectionStore.getSnapshot()?.element).toBe(node)
  fireEvent.click(add)
  await waitFor(() => expect(view.container.querySelector('hr')).toBeTruthy())
  expect(view.getByText('Мой текст')).toBeTruthy()
})

it('commits the text when tabbing into an inspector field without unmounting that field', async () => {
  const view = render(<><Page catalog /><Properties /></>)
  fireEvent.click(view.getByText('Добавить элемент'))
  fireEvent.click(view.getByText('Текст'))
  const node = view.container.querySelector('p')!
  await waitFor(() => expect(node.getAttribute('contenteditable')).toBe('true'))
  node.textContent = 'После Tab'
  await waitFor(() => expect(node.textContent).toBe('После Tab'))
  const field = view.getByLabelText('Свойство')
  fireEvent.focusIn(field)
  expect(field.isConnected).toBe(true)
  expect(editorSelectionStore.getSnapshot()?.element).toBe(node)
  expect(node.hasAttribute('contenteditable')).toBe(false)
  expect(view.getByText('После Tab')).toBeTruthy()
})

it.each<[string, number]>([
  ['first', 0],
  ['middle', 1],
  ['last', 2],
  ['after Tab', 2],
])('keeps the insertion point in a multiline paragraph (%s)', async (where, index) => {
  const view = render(<><Page catalog /><Properties /></>)
  fireEvent.click(view.getByText('Добавить элемент'))
  fireEvent.click(view.getByText('Текст'))
  const node = view.container.querySelector('p')!
  await waitFor(() => expect(node.getAttribute('contenteditable')).toBe('true'))
  node.innerHTML = 'Ирина<div><b>Михаил</b></div><div>Анна</div>'
  await waitFor(() => expect(node.textContent).toBe('ИринаМихаилАнна'))
  const caret = window.getSelection()!
  caret.removeAllRanges()
  if (where !== 'after Tab') {
    const range = document.createRange()
    range.selectNodeContents(node.childNodes[index])
    range.collapse(false)
    caret.addRange(range)
  }
  const add = view.getByText('Добавить блок')
  fireEvent.mouseDown(add)
  expect(add.isConnected).toBe(true)
  fireEvent.click(add)
  const sibling = view.container.querySelector('hr')
  expect(sibling?.previousElementSibling).toBe(view.container.querySelectorAll('p')[index])
  expect(Array.from(view.container.querySelectorAll('p'), (p) => p.textContent)).toEqual(['Ирина', 'Михаил', 'Анна'])
})

it('keeps an empty video selected when its file arrives and the player appears', () => {
  const view = render(<Page initial={node('Section', {}, [node('HtmlTag', { tag: 'video', controls: true, 'data-lms-video': 'true' })])} />)
  fireEvent.click(view.getByLabelText(/Видео не выбрано/))
  const selection = editorSelectionStore.getSnapshot()!
  expect(selection.kind).toBe('video')
  expect(NodeToHtml(selection.element)).toBe('<video data-lms-video="true" controls=""></video>')
  act(() => selection.updateObject(selection.object, {
    components: [node('HtmlTag', { tag: 'source', src: '/lesson.mp4' })],
  }))
  expect(view.queryByLabelText(/Видео не выбрано/)).toBeNull()
  expect(view.container.querySelector('video source')?.getAttribute('src')).toBe('/lesson.mp4')
  const next = editorSelectionStore.getSnapshot()
  expect(next?.kind).toBe('video')
  expect(next?.element).toBe(view.container.querySelector('video'))
})
