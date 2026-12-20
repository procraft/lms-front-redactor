/**
 * @jest-environment jsdom
 */
import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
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

  it('places a tall toolbar below the first paragraph, above later ones', () => {
    const insets = { top: 48, right: 316, bottom: 32, left: 68 }
    const position = (top: number, bottom: number) =>
      getV2InitialModalPosition(insets, viewport, {}, {
        rect: { top, bottom },
        height: 113,
      })

    expect(position(148, 166).top).toBe(174)
    expect(position(310, 328).top).toBe(56)
    expect(position(100, 1000).top).toBe(647)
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

  const renderModal = (shell: 'v1' | 'v2', avoidElement?: HTMLElement) =>
    render(
      <ThemeProvider theme={theme}>
        <LmsFrontRedactorContext.Provider value={makeContext(shell)}>
          <Modal2
            title="Редактирование текста"
            role="toolbar-window"
            modal={false}
            preventClickEvent={false}
            moveable={!!avoidElement}
            avoidElement={avoidElement}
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

  it('stops automatic placement after the user drags the toolbar', () => {
    const paragraph = document.createElement('p')
    const bounds = jest.spyOn(paragraph, 'getBoundingClientRect')
    bounds.mockReturnValue({ top: 57, bottom: 80 } as DOMRect)
    renderModal('v2', paragraph)
    const modal = screen.getByRole('toolbar-window')
    expect(modal.style.top).toBe('88px')

    // This jsdom version lacks MouseEvent.x/y aliases used by MoveButton.
    const mouse = (type: string, x: number, y: number) =>
      Object.defineProperties(new MouseEvent(type), {
        x: { value: x }, y: { value: y },
      })
    fireEvent(screen.getByRole('button'), mouse('mousedown', 10, 10))
    fireEvent(document, mouse('mousemove', 410, 210))
    fireEvent.mouseUp(document)
    expect(modal.style.top).toBe('200px')

    bounds.mockClear()
    fireEvent.scroll(window)
    expect(bounds).not.toHaveBeenCalled()
    expect(modal.style.top).toBe('200px')
  })

  it('keeps the old position in v1', () => {
    renderModal('v1')

    const modal = screen.getByRole('toolbar-window')

    expect(modal.style.left).toBe('')
    expect(modal.style.top).toBe('')
    expect(modal.style.zIndex).toBe('')
  })
})
