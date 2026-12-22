import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { ContentEditorHTMLEditorMonacoEditor } from '..'
import { sectionHtmlSource } from '../helpers/sectionHtml'

jest.mock('../../../../../hooks/useMonacoEditor', () => {
  const getValue = () => '<h2>После</h2><p>Описание</p>'
  return { useMonacoEditor: ({ source }: { source: string }) => ({ editorJsx: source, getValue }) }
})

const title = {
  component: 'HtmlTag', name: 'HtmlTag', props: { tag: 'h2' as const },
  components: [{ component: 'HtmlTag', name: 'HtmlTag', props: { text: 'До' }, components: [] }],
}
const section = {
  component: 'Section', name: 'О школе', props: { id: 'school' }, components: [title],
}

it('edits only section contents even when adding siblings, without updating its parent', () => {
  const updateObject = jest.fn()
  const updateParent = jest.fn()
  const onApplied = jest.fn()
  const element = document.createElement('div')
  element.innerHTML = '<h2 contenteditable="false">До</h2>'
  render(<ContentEditorHTMLEditorMonacoEditor active object={section} element={element}
    updateObject={updateObject} updateParent={updateParent} onApplied={onApplied} />)
  expect(screen.getByText('<h2>До</h2>')).toBeTruthy()
  fireEvent.click(screen.getByText('Применить'))
  expect(updateParent).not.toHaveBeenCalled()
  expect(onApplied).toHaveBeenCalledTimes(1)
  expect(updateObject).toHaveBeenCalledWith(section, {
    components: [
      { ...title, components: [{ ...title.components[0], props: { text: 'После' } }] },
      { ...title, props: { tag: 'p' }, components: [{ ...title.components[0], props: { text: 'Описание' } }] },
    ],
  })
})

it('stays open when the code cannot be applied', () => {
  const onApplied = jest.fn()
  render(<ContentEditorHTMLEditorMonacoEditor active object={title} element={document.createElement('h2')}
    updateObject={jest.fn()} onApplied={onApplied} />)
  jest.spyOn(console, 'error').mockImplementationOnce(() => undefined)
  fireEvent.click(screen.getByText('Применить'))
  expect(onApplied).not.toHaveBeenCalled()
  expect(screen.getByText(/Количество дочерних элементов/)).toBeTruthy()
})

it('does not expose the placeholder for empty sections', () => {
  const element = document.createElement('div')
  element.innerHTML = '<button>Добавить элемент</button>'
  expect(sectionHtmlSource({ ...section, components: [] }, element)).toBe('')
})

it.each([
  { ...title, id: 'saved' },
  { ...title, component: 'CourseOrder' }, { ...title, component: 'Section' },
  { ...title, props: { tag: 'soho-form' } },
])('blocks lossy HTML edits of %j', child => {
  const element = document.createElement('div')
  element.innerHTML = '<h2>До</h2>'
  expect(sectionHtmlSource({ ...section, components: [child as typeof title] }, element)).toBeNull()
})
