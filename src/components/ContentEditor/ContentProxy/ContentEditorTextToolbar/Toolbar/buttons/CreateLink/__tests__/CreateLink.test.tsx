/**
 * @jest-environment jsdom
 */
import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { ThemeProvider } from 'styled-components'
import { CreateLinkButton } from '..'
import {
  LmsFrontRedactorContext,
  LmsFrontRedactorContextValue,
} from '../../../../../../../../Context'
import theme from '../../../../../../../../theme'

jest.mock('../../../../../../../../hooks/useUploader', () => ({
  useUploader: () => ({ uploader: null }),
}))

const context: LmsFrontRedactorContextValue = {
  inEditMode: true,
  getRedactorObjectComponent: () => null,
  objectTemplates: [],
  linksList: [{ id: '1', uri: '/about', name: 'О нас' }],
  showHiddenTags: false,
}

const renderButton = (openedSetter: jest.Mock) =>
  render(
    <ThemeProvider theme={theme}>
      <LmsFrontRedactorContext.Provider value={context}>
        <CreateLinkButton
          selection={null}
          opened
          openedSetter={openedSetter}
          clickCoords={{ x: 10, y: 10 }}
        />
      </LmsFrontRedactorContext.Provider>
    </ThemeProvider>
  )

describe('CreateLinkButton', () => {
  it('renders the link form and fills the address from the site pages', () => {
    const { baseElement } = renderButton(jest.fn())

    const input = screen.getByLabelText('Куда ведёт ссылка') as HTMLInputElement

    expect(input.value).toBe('')
    expect(baseElement.querySelector('svg')).toBeTruthy()

    act(() => {
      screen.getByText('О нас').click()
    })

    expect(input.value).toBe('/about')

    fireEvent.change(input, { target: { value: 'https://example.com' } })

    expect(input.value).toBe('https://example.com')
  })

  it('closes by a click outside the form', () => {
    const openedSetter = jest.fn()

    renderButton(openedSetter)

    act(() => {
      document.body.click()
    })

    expect(openedSetter).toHaveBeenCalledWith(false)
  })
})
