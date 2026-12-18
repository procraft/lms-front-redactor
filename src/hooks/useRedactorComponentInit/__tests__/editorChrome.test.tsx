/**
 * @jest-environment jsdom
 */
import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import useRedactorComponentInit from '..'
import { useRedactorComponentRef } from '../../useRedactorComponentRef'
import {
  LmsFrontRedactorContext,
  LmsFrontRedactorContextValue,
} from '../../../Context'
import { RedactorComponentObject } from '../../../RedactorComponent/interfaces'
import { EditorChrome } from '../../../editorChrome/types'
import { editorSelectionStore } from '../../../selection/store'

jest.mock('../RedactorComponentWrapper', () => {
  const mockReact = jest.requireActual('react')

  return {
    RedactorComponentWrapper: () =>
      mockReact.createElement('div', null, 'static-wrapper'),
  }
})

const makeObject = (text: string): RedactorComponentObject =>
  ({
    id: text,
    name: text,
    component: 'HtmlTag',
    props: { tag: 'img', text },
    components: [],
  } as unknown as RedactorComponentObject)

const TestComponent: React.FC<{
  object: RedactorComponentObject
  updateObject: jest.Mock
}> = ({ object, updateObject }) => {
  const { ref, element, active, activeSetter } =
    useRedactorComponentRef<HTMLDivElement>()

  const { wrapperContent } = useRedactorComponentInit({
    object,
    updateObject,
    wrapperContainer: undefined,
    parent: undefined,
    updateParent: undefined,
    element,
    active,
    activeSetter,
    hoverable: true,
    canEditHTML: false,
    isDirty: undefined,
    updateTemplate: undefined,
    allowChildComponents: false,
  })

  return (
    <>
      {wrapperContent}
      <div ref={ref} data-testid="component">
        content
      </div>
    </>
  )
}

const makeContext = (
  inEditMode: boolean,
  editorChrome?: EditorChrome
): LmsFrontRedactorContextValue => ({
  inEditMode,
  getRedactorObjectComponent: () => null,
  objectTemplates: [],
  linksList: undefined,
  showHiddenTags: false,
  editorChrome,
})

const chromeWrapper: EditorChrome['ComponentWrapper'] = () => (
  <div>chrome-wrapper</div>
)

const chrome = {
  ComponentWrapper: chromeWrapper,
} as unknown as EditorChrome

const renderComponent = (
  context: LmsFrontRedactorContextValue,
  object = makeObject('first'),
  updateObject = jest.fn()
) => {
  const utils = render(
    <LmsFrontRedactorContext.Provider value={context}>
      <TestComponent object={object} updateObject={updateObject} />
    </LmsFrontRedactorContext.Provider>
  )

  const rerenderWith = (next: RedactorComponentObject) =>
    utils.rerender(
      <LmsFrontRedactorContext.Provider value={context}>
        <TestComponent object={next} updateObject={updateObject} />
      </LmsFrontRedactorContext.Provider>
    )

  return { ...utils, rerenderWith }
}

describe('useRedactorComponentInit editor chrome', () => {
  afterEach(() => {
    act(() => editorSelectionStore.clear())
  })

  it('renders the wrapper from editorChrome when it is in the context', () => {
    renderComponent(makeContext(true, chrome))

    fireEvent.click(screen.getByTestId('component'))

    expect(screen.getByText('chrome-wrapper')).toBeTruthy()
    expect(screen.queryByText('static-wrapper')).toBeNull()
  })

  it('falls back to the static wrapper without editorChrome', () => {
    renderComponent(makeContext(true))

    fireEvent.click(screen.getByTestId('component'))

    expect(screen.getByText('static-wrapper')).toBeTruthy()
  })

  it('renders no wrapper in view mode', () => {
    renderComponent(makeContext(false, chrome))

    fireEvent.click(screen.getByTestId('component'))

    expect(screen.queryByText('chrome-wrapper')).toBeNull()
    expect(screen.queryByText('static-wrapper')).toBeNull()
  })
})

describe('useRedactorComponentInit selection', () => {
  afterEach(() => {
    act(() => editorSelectionStore.clear())
  })

  it('publishes, updates and clears its selection', () => {
    const first = makeObject('first')
    const updateObject = jest.fn()

    const { rerenderWith, unmount } = renderComponent(
      makeContext(true, chrome),
      first,
      updateObject
    )

    expect(editorSelectionStore.getSnapshot()).toBeNull()

    fireEvent.click(screen.getByTestId('component'))

    const published = editorSelectionStore.getSnapshot()

    expect(published?.object).toBe(first)
    expect(published?.element).toBe(screen.getByTestId('component'))
    expect(published?.updateObject).toBe(updateObject)
    expect(published?.kind).toBe('img')
    expect(published?.label).toBe('Картинка')
    expect(published?.parentOps).toBeNull()

    const second = makeObject('second')

    rerenderWith(second)

    expect(editorSelectionStore.getSnapshot()?.object).toBe(second)

    unmount()

    expect(editorSelectionStore.getSnapshot()).toBeNull()
  })

  it('does not publish in view mode', () => {
    renderComponent(makeContext(false))

    fireEvent.click(screen.getByTestId('component'))

    expect(editorSelectionStore.getSnapshot()).toBeNull()
  })

  it('clears the selection when another element becomes active', () => {
    renderComponent(makeContext(true, chrome))

    fireEvent.click(screen.getByTestId('component'))

    expect(editorSelectionStore.getSnapshot()).not.toBeNull()

    act(() => {
      document.dispatchEvent(
        new CustomEvent('redactorComponentActive', {
          detail: { element: document.body },
        })
      )
    })

    expect(editorSelectionStore.getSnapshot()).toBeNull()
  })
})
