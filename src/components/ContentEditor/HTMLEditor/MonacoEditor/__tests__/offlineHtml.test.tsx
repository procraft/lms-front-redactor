import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import loader from '@monaco-editor/loader'
import { ContentEditorHTMLEditorMonacoEditor } from '..'

jest.mock('@monaco-editor/loader', () => ({ init: jest.fn() }))
jest.mock('next/dynamic', () => () => require('../../../../../hooks/useMonacoEditor/MonacoEditor').default)

it('applies textarea edits offline even when the editor loads late', async () => {
  let resolve!: (monaco: unknown) => void
  const create = jest.fn()
  ;(loader.init as jest.Mock).mockReturnValue(new Promise(done => { resolve = done }))
  const element = document.createElement('div')
  const section = { component: 'Section', name: 'Школа', props: {}, components: [] }
  const updateObject = jest.fn()
  render(<ContentEditorHTMLEditorMonacoEditor active object={section} element={element} updateObject={updateObject} />)
  const input = screen.getByRole('textbox') as HTMLTextAreaElement
  const save = screen.getByText('Применить').closest('button')!
  expect(save.disabled).toBe(true)
  fireEvent.change(input, { target: { value: '<p>Текст</p>' } })
  expect(save.disabled).toBe(false)
  await act(async () => { resolve({ editor: { create } }) })
  expect(create).not.toHaveBeenCalled()
  expect(input.value).toBe('<p>Текст</p>')
  fireEvent.click(screen.getByText('Отмена'))
  expect(input.value).toBe('')
  fireEvent.change(input, { target: { value: '<h2>Привет</h2>' } })
  fireEvent.click(save)
  expect(updateObject.mock.calls[0][1].components[0].components[0].props.text).toBe('Привет')
})

it('keeps normalized CSS and hidden button metadata when editing the first screen', () => {
  ;(loader.init as jest.Mock).mockReturnValue(new Promise(() => {}))
  const element = document.createElement('div')
  element.innerHTML =
    '<div role="text-block-widget"><h1>Заголовок</h1></div>' +
    '<div role="text-block-widget"><p style="font-size: 16px">Описание</p></div>' +
    '<button role="contentButton" data-href="/contacts" style="background-color: rgb(37, 99, 235)">Запись</button>'
  const text = (value: string) => ({
    component: 'HtmlTag', name: 'HtmlTag', props: { text: value }, components: [],
  })
  const block = (tag: 'p' | 'h1', value: string) => ({
    component: 'HtmlTag', name: 'HtmlTag', props: { tag: 'div' as const, role: 'text-block-widget' },
    components: [{ component: 'HtmlTag', name: 'HtmlTag', props: { tag }, components: [text(value)] }],
  })
  const button = {
    component: 'HtmlTag', name: 'HtmlTag',
    props: { tag: 'button' as const, role: 'contentButton', 'data-href': '/contacts', style: { backgroundColor: '#2563EB' } },
    components: [{ ...text('Запись'), props: { text: 'Запись', href: '/contacts' } }],
  }
  const section = {
    component: 'Section', name: 'Первый экран', props: {},
    components: [block('h1', 'Заголовок'), block('p', 'Описание'), button],
  }
  const updateObject = jest.fn()
  render(<ContentEditorHTMLEditorMonacoEditor active object={section} element={element} updateObject={updateObject} />)
  const input = screen.getByRole('textbox') as HTMLTextAreaElement
  const save = screen.getByText('Применить')
  const original = input.value
  fireEvent.change(input, { target: { value: original.replace(/<button.*button>/, '') } })
  fireEvent.click(save)
  expect(updateObject).not.toHaveBeenCalled()
  const value = original.replace('Заголовок', 'Школа').replace('Описание', '<strong>О нас</strong>').replace('Запись', 'Начать')
  fireEvent.change(input, { target: { value } })
  fireEvent.click(save)
  const [heading, paragraph, action] = updateObject.mock.calls[0][1].components
  expect(heading).toEqual(block('h1', 'Школа'))
  expect(paragraph.components[0].components[0].props.tag).toBe('strong')
  expect(action.props).toEqual(button.props)
  expect(action.components[0].props).toEqual({ text: 'Начать', href: '/contacts' })
})
