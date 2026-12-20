/**
 * @jest-environment jsdom
 */
import React, { useState } from 'react'
import { fireEvent, render, waitFor } from '@testing-library/react'
import { ThemeProvider } from 'styled-components'
import Redactor, { RedactorComponentObject, RedactorComponentProps } from '..'
import { insertFromCatalog, resolveCatalogInsertPlace } from '../catalog/insertPlace'
import { editorSelectionStore } from '../selection/store'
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

function Page({ rail, initial = empty, onUpdate, pickFile }: {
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

  return (
    <ThemeProvider theme={theme}>
      {rail && (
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
        shell="v2"
        pickFile={pickFile}
        editorChrome={{ ...editorChrome, ComponentWrapper: () => null }}
      />
    </ThemeProvider>
  )
}

it.each([
  ['section', 'Текст', 'p'],
  ['section', 'Заголовок', 'h1'],
  ['section', 'Подзаголовок', 'h2'],
  ['rail', 'Текст', 'p'],
  ['rail', 'Заголовок', 'h1'],
  ['rail', 'Подзаголовок', 'h2'],
])('starts typing immediately from %s for %s', async (path, label, tag) => {
  const view = render(<Page rail={path === 'rail'} />)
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
  expect(node.getAttribute('contenteditable')).toBe('true')
  await Promise.resolve()
  fireEvent.mouseDown(document.body)
  await waitFor(() => expect(node.hasAttribute('contenteditable')).toBe(false))
  expect(onUpdate).not.toHaveBeenCalled()
})

it.each(['section', 'rail'])('opens image files once for a new image from %s', async (path) => {
  const pickFile = jest.fn().mockResolvedValue('/files/logo.jpg')
  const view = render(<Page rail={path === 'rail'} pickFile={pickFile} />)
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
  const view = render(<><Page /><Properties /></>)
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
  const view = render(<><Page /><Properties /></>)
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
  const view = render(<><Page /><Properties /></>)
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
