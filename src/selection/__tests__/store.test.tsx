/**
 * @jest-environment jsdom
 */
import { act, renderHook } from '@testing-library/react-hooks'
import { createEditorSelectionStore, EditorSelection } from '../store'
import { useEditorSelection } from '../useEditorSelection'
import { RedactorComponentObject } from '../../RedactorComponent/interfaces'

const makeSelection = (
  element: HTMLElement,
  name = 'block'
): EditorSelection => ({
  element,
  object: { name, components: [] } as unknown as RedactorComponentObject,
  updateObject: jest.fn(),
  parentOps: null,
  kind: 'block',
  label: 'Блок',
})

describe('editor selection store', () => {
  it('notifies subscribers about set and clear until unsubscribed', () => {
    const store = createEditorSelectionStore()
    const listener = jest.fn()
    const unsubscribe = store.subscribe(listener)
    const selection = makeSelection(document.createElement('div'))

    store.set(selection)
    expect(store.getSnapshot()).toBe(selection)
    expect(listener).toHaveBeenCalledTimes(1)

    store.clear()
    expect(store.getSnapshot()).toBeNull()
    expect(listener).toHaveBeenCalledTimes(2)

    unsubscribe()
    store.set(selection)
    expect(listener).toHaveBeenCalledTimes(2)
  })

  it('replaces the snapshot when another component is selected', () => {
    const store = createEditorSelectionStore()
    const first = makeSelection(document.createElement('div'), 'first')
    const second = makeSelection(document.createElement('div'), 'second')

    store.set(first)
    store.set(second)

    expect(store.getSnapshot()).toBe(second)
  })

  it('clears only its own snapshot', () => {
    const store = createEditorSelectionStore()
    const firstElement = document.createElement('div')
    const secondElement = document.createElement('div')
    const listener = jest.fn()

    store.set(makeSelection(firstElement))
    store.set(makeSelection(secondElement))
    store.subscribe(listener)

    store.clear(firstElement)
    expect(store.getSnapshot()?.element).toBe(secondElement)
    expect(listener).not.toHaveBeenCalled()

    store.clear(secondElement)
    expect(store.getSnapshot()).toBeNull()
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('keeps the newest object after an update of the same element', () => {
    const store = createEditorSelectionStore()
    const element = document.createElement('div')
    const stale = makeSelection(element, 'stale')
    const fresh = makeSelection(element, 'fresh')

    store.set(stale)
    store.set(fresh)

    expect(store.getSnapshot()?.object).toBe(fresh.object)
  })
})

describe('useEditorSelection', () => {
  it('follows the store and unsubscribes on unmount', () => {
    const store = createEditorSelectionStore()
    const selection = makeSelection(document.createElement('div'))

    const { result, unmount } = renderHook(() => useEditorSelection(store))

    expect(result.current).toBeNull()

    act(() => store.set(selection))
    expect(result.current).toBe(selection)

    act(() => store.clear(selection.element))
    expect(result.current).toBeNull()

    unmount()

    const listener = jest.fn()
    store.subscribe(listener)
    store.set(selection)
    expect(listener).toHaveBeenCalledTimes(1)
  })
})
