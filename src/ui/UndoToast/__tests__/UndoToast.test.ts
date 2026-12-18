import { hideUndoToast, hideUndoToastOf, showUndoToast } from '..'

const toast = () => document.querySelector('[data-redactor--undo-toast]')

describe('UndoToast', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    window.history.pushState({}, '', '/page')
  })

  afterEach(() => {
    hideUndoToast()
    jest.useRealTimers()
  })

  it('hides on page change and does not undo there', () => {
    const onAction = jest.fn()

    showUndoToast({ message: 'Удалено', actionLabel: 'Вернуть', onAction })

    const button = toast()?.querySelector('button')

    window.history.pushState({}, '', '/other')
    button?.click()

    expect(onAction).not.toHaveBeenCalled()

    showUndoToast({ message: 'Удалено' })
    window.history.pushState({}, '', '/third')
    jest.advanceTimersByTime(300)

    expect(toast()).toBeNull()
  })

  it('undoes on the same page', () => {
    const onAction = jest.fn()

    showUndoToast({ message: 'Удалено', actionLabel: 'Вернуть', onAction })
    toast()?.querySelector('button')?.click()

    expect(onAction).toHaveBeenCalledTimes(1)
    expect(toast()).toBeNull()
  })

  it('hides only for its owner', () => {
    const owner = {}

    showUndoToast({ message: 'Удалено', owner })
    hideUndoToastOf({})
    expect(toast()).not.toBeNull()

    hideUndoToastOf(owner)
    expect(toast()).toBeNull()
  })
})
