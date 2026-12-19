/**
 * @jest-environment jsdom
 */
import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { ThemeProvider } from 'styled-components'
import theme from '../../../../theme'
import { AddWidgetCatalog, AddWidgetCatalogProps } from '../AddWidgetCatalog'

const renderCatalog = (props: Partial<AddWidgetCatalogProps> = {}) => {
  const view = (next: Partial<AddWidgetCatalogProps>) => (
    <ThemeProvider theme={theme}>
      <AddWidgetCatalog onPick={jest.fn()} {...next} />
    </ThemeProvider>
  )

  const result = render(view(props))

  return {
    ...result,
    rerenderWith: (next: Partial<AddWidgetCatalogProps>) =>
      result.rerender(view(next)),
  }
}

const selectedTab = () =>
  screen
    .getAllByRole('tab')
    .find((tab) => tab.getAttribute('aria-selected') === 'true')
    ?.getAttribute('value')

describe('AddWidgetCatalog tabs', () => {
  it('opens initialTab and reports clicks', () => {
    const onTabChange = jest.fn()

    renderCatalog({ initialTab: 'layouts', onTabChange })

    expect(selectedTab()).toBe('layouts')
    expect(
      screen.getByRole('menu', { name: 'Раскладки' }).querySelectorAll('[role="menuitem"]').length
    ).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole('tab', { name: 'Элементы' }))

    expect(onTabChange).toHaveBeenCalledWith('elements')
    expect(selectedTab()).toBe('elements')
  })

  it('follows the controlled tab of a mounted catalog', () => {
    const onTabChange = jest.fn()
    const { rerenderWith } = renderCatalog({ tab: 'elements', onTabChange })

    expect(selectedTab()).toBe('elements')

    rerenderWith({ tab: 'layouts', onTabChange })
    expect(selectedTab()).toBe('layouts')

    /**
     * Управляемая вкладка меняется только пропом
     */
    fireEvent.click(screen.getByRole('tab', { name: 'Элементы' }))
    expect(onTabChange).toHaveBeenCalledWith('elements')
    expect(selectedTab()).toBe('layouts')
  })
})

describe('AddWidgetCatalog accessibility', () => {
  it('lists elements as named menu items', () => {
    renderCatalog({ tab: 'elements' })

    const menu = screen.getByRole('menu', { name: 'Элементы' })
    const items = Array.from(menu.querySelectorAll('[role="menuitem"]'))

    expect(items.length).toBeGreaterThan(5)
    items.forEach((item) => expect(item.textContent?.trim()).not.toBe(''))
    expect(screen.getByRole('menuitem', { name: /Текст/ })).toBeTruthy()
  })

  it('moves focus with arrow keys', () => {
    renderCatalog({ tab: 'elements' })

    const items = screen.getAllByRole('menuitem')

    items[0].focus()
    fireEvent.keyDown(items[0], { key: 'ArrowDown' })

    expect(document.activeElement).toBe(items[1])
  })

  it('draws layout schemes with every column, without editor context', () => {
    renderCatalog({ tab: 'layouts' })

    const menu = screen.getByRole('menu', { name: 'Раскладки' })
    const [, second] = Array.from(menu.querySelectorAll('[role="menuitem"]'))

    expect(second.querySelectorAll('.cell').length).toBeGreaterThan(1)
  })
})
