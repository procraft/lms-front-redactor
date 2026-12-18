/**
 * @jest-environment jsdom
 */
import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { ThemeProvider } from 'styled-components'
import LmsFrontRedactorStateEditor from '..'
import theme from '../../../../../theme'
import { RedactorComponentObject } from '../../../../../RedactorComponent/interfaces'

const object = {
  name: 'Блок',
  component: 'HtmlTag',
  props: { tag: 'div' },
  components: [],
} as unknown as RedactorComponentObject

describe('LmsFrontRedactorStateEditor', () => {
  it('saves the edited state and closes', () => {
    const updateObject = jest.fn()
    const close = jest.fn()

    const { baseElement } = render(
      <ThemeProvider theme={theme}>
        <LmsFrontRedactorStateEditor
          object={object}
          updateObject={updateObject}
          close={close}
        />
      </ThemeProvider>
    )

    expect(screen.getByText('Блок')).toBeTruthy()
    expect(baseElement.querySelectorAll('svg').length).toBeGreaterThanOrEqual(
      2
    )

    const buttons = baseElement.querySelectorAll('button')

    // Первая — «Сохранить», последняя — закрытие окна
    fireEvent.click(buttons[0])

    expect(updateObject).toHaveBeenCalledWith(
      object,
      expect.objectContaining({ name: 'Блок', component: 'HtmlTag' })
    )
    expect(close).toHaveBeenCalledTimes(1)
  })

  it('closes by the close button', () => {
    const close = jest.fn()

    render(
      <ThemeProvider theme={theme}>
        <LmsFrontRedactorStateEditor
          object={object}
          updateObject={jest.fn()}
          close={close}
        />
      </ThemeProvider>
    )

    fireEvent.click(screen.getByRole('modal-close'))

    expect(close).toHaveBeenCalledTimes(1)
  })
})
