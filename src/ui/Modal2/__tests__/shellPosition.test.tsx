/**
 * @jest-environment jsdom
 */
import React from 'react'
import { render, screen } from '@testing-library/react'
import { ThemeProvider } from 'styled-components'
import theme from '../../../theme'
import {
  LmsFrontRedactorContext,
  LmsFrontRedactorContextValue,
} from '../../../Context'
import { Modal2 } from '..'
import {
  getV2InitialModalPosition,
  readCanvasInsets,
  V2_MODAL_Z_INDEX,
} from '../shellPosition'

const viewport = { width: 1280, height: 800 }

describe('getV2InitialModalPosition', () => {
  it('moves the default position inside the canvas', () => {
    expect(
      getV2InitialModalPosition(
        { top: 48, right: 316, bottom: 0, left: 360 },
        viewport
      )
    ).toEqual({
      left: 368,
      top: 56,
      maxWidth: 1280 - 368 - 316 - 8,
      maxHeight: 800 - 56 - 8,
    })
  })

  it('keeps the default position when the canvas starts before it', () => {
    const position = getV2InitialModalPosition(
      { top: 0, right: 0, bottom: 0, left: 68 },
      viewport
    )

    expect(position.left).toBe(150)
    expect(position.top).toBe(20)
  })

  it('keeps a requested position inside the canvas and clamps the rest', () => {
    const insets = { top: 48, right: 316, bottom: 0, left: 68 }

    expect(
      getV2InitialModalPosition(insets, viewport, { left: 500, top: 300 })
    ).toMatchObject({ left: 500, top: 300 })
    expect(
      getV2InitialModalPosition(insets, viewport, { left: 10, top: 10 })
    ).toMatchObject({ left: 76, top: 56 })
  })

  it('never returns a size below the minimum on a narrow screen', () => {
    const position = getV2InitialModalPosition(
      { top: 48, right: 316, bottom: 0, left: 360 },
      { width: 600, height: 300 }
    )

    expect(position.maxWidth).toBe(200)
    expect(position.maxHeight).toBe(236)
  })
})

describe('Modal2 in the editor shell', () => {
  const makeContext = (shell: 'v1' | 'v2'): LmsFrontRedactorContextValue => ({
    inEditMode: true,
    getRedactorObjectComponent: () => null,
    objectTemplates: [],
    linksList: undefined,
    showHiddenTags: false,
    shell,
  })

  const renderModal = (shell: 'v1' | 'v2') =>
    render(
      <ThemeProvider theme={theme}>
        <LmsFrontRedactorContext.Provider value={makeContext(shell)}>
          <Modal2
            title="Редактирование текста"
            role="toolbar-window"
            modal={false}
            preventClickEvent={false}
            moveable={false}
          >
            content
          </Modal2>
        </LmsFrontRedactorContext.Provider>
      </ThemeProvider>
    )

  beforeEach(() => {
    document.documentElement.style.paddingTop = '48px'
    document.documentElement.style.paddingLeft = '360px'
    document.documentElement.style.paddingRight = '316px'
  })

  afterEach(() => {
    document.documentElement.removeAttribute('style')
  })

  it('reads the canvas insets from the html paddings', () => {
    expect(readCanvasInsets()).toEqual({
      top: 48,
      right: 316,
      bottom: 0,
      left: 360,
    })
  })

  it('opens inside the canvas above the site in v2', () => {
    renderModal('v2')

    const modal = screen.getByRole('toolbar-window')

    expect(modal.style.left).toBe('368px')
    expect(modal.style.top).toBe('56px')
    expect(modal.style.zIndex).toBe(String(V2_MODAL_Z_INDEX))
  })

  it('keeps the old position in v1', () => {
    renderModal('v1')

    const modal = screen.getByRole('toolbar-window')

    expect(modal.style.left).toBe('')
    expect(modal.style.top).toBe('')
    expect(modal.style.zIndex).toBe('')
  })
})
