/**
 * @jest-environment jsdom
 */
import React from 'react'
import ReactDOM from 'react-dom'
import { act } from 'react-dom/test-utils'
import { RedactorNodeErrorBoundary } from '../RedactorNodeErrorBoundary'

const Broken: React.FC = () => {
  throw new Error('boom')
}

const renderTree = (inEditMode: boolean) => {
  const container = document.createElement('div')

  act(() => {
    ReactDOM.render(
      <div>
        <RedactorNodeErrorBoundary object={{}} inEditMode={inEditMode}>
          <Broken />
        </RedactorNodeErrorBoundary>
        <RedactorNodeErrorBoundary object={{}} inEditMode={inEditMode}>
          <span>sibling</span>
        </RedactorNodeErrorBoundary>
      </div>,
      container
    )
  })

  return container
}

describe('RedactorNodeErrorBoundary', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('drops the broken node and keeps its siblings in view mode', () => {
    const container = renderTree(false)

    expect(container.textContent).toBe('sibling')
  })

  it('shows the error text in edit mode', () => {
    const container = renderTree(true)

    expect(container.textContent).toContain('boom')
    expect(container.textContent).toContain('sibling')
  })
})
