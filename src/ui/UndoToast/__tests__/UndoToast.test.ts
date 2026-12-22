import {
  hideUndoToast,
  hideUndoToastOf,
  showUndoToast,
  UNDO_TOAST_DURATION,
} from '..'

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

  it('shows a background message only after the pending undo', () => {
    const onAction = jest.fn()
    const saved = { message: 'Файл сохранён', waitForAction: true }

    showUndoToast({ message: 'Удалено', actionLabel: 'Вернуть', onAction })
    showUndoToast(saved)
    expect(toast()?.textContent).toBe('УдаленоВернуть')

    toast()?.querySelector('button')?.click()
    expect(onAction).toHaveBeenCalledTimes(1)
    expect(toast()?.textContent).toBe('Файл сохранён')

    // Следующее удаление показывается сразу, сообщение ждёт и его
    showUndoToast({ message: 'Удалено', actionLabel: 'Вернуть', onAction })
    showUndoToast(saved)
    jest.advanceTimersByTime(UNDO_TOAST_DURATION)
    expect(toast()?.textContent).toBe('Файл сохранён')

    jest.advanceTimersByTime(UNDO_TOAST_DURATION)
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
