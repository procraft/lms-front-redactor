/**
 * @jest-environment jsdom
 */
import React from 'react'
import { act, render, screen } from '@testing-library/react'
import { ThemeProvider } from 'styled-components'
import theme from '../../../../theme'
import {
  LmsFrontRedactorContext,
  LmsFrontRedactorContextValue,
} from '../../../../Context'
import { RedactorComponentObject } from '../../../../RedactorComponent/interfaces'
import { requestOpenSettings } from '../../../../FrontEditor/Context'
import { subscribeOpenSettings } from '../../../../selection/actions'
import { ImgWrapper } from '../../ImgWrapper'
import { ButtonWrapper } from '../../ButtonWrapper'
import { VideoWrapper } from '../../VideoWrapper'

jest.mock('../../../../hooks/useUploader', () => ({
  useUploader: () => ({ uploader: null }),
}))

const makeContext = (shell: 'v1' | 'v2'): LmsFrontRedactorContextValue => ({
  inEditMode: true,
  getRedactorObjectComponent: () => null,
  objectTemplates: [],
  linksList: undefined,
  showHiddenTags: false,
  shell,
})

const object = {
  name: 'HtmlTag',
  component: 'HtmlTag',
  props: { tag: 'img' },
  components: [
    {
      name: 'HtmlTag',
      component: 'HtmlTag',
      props: { text: 'Кнопка' },
      components: [],
    },
  ],
} as unknown as RedactorComponentObject

const cases = [
  { name: 'ImgWrapper', Wrapper: ImgWrapper, title: 'Изображение' },
  { name: 'ButtonWrapper', Wrapper: ButtonWrapper, title: 'Кнопка' },
  { name: 'VideoWrapper', Wrapper: VideoWrapper, title: 'Видео' },
] as const

const renderWrapper = (
  Wrapper: typeof cases[number]['Wrapper'],
  shell: 'v1' | 'v2'
) => {
  const element = document.createElement('div')
  document.body.appendChild(element)

  render(
    <ThemeProvider theme={theme}>
      <LmsFrontRedactorContext.Provider value={makeContext(shell)}>
        <Wrapper
          ref={undefined}
          forwardedRef={jest.fn()}
          object={object}
          updateObject={jest.fn()}
          active
          closeHandler={jest.fn()}
          element={element}
        />
      </LmsFrontRedactorContext.Provider>
    </ThemeProvider>
  )

  return element
}

describe.each(cases)('$name and the editor shell', ({ Wrapper, title }) => {
  it('opens its window by click in v1', () => {
    const element = renderWrapper(Wrapper, 'v1')

    act(() => element.click())

    expect(screen.getAllByRole('textbox').length).toBeGreaterThan(0)
    expect(screen.getAllByText(title).length).toBeGreaterThan(0)
  })

  it('opens its window by the toolbar settings button in v1', () => {
    const element = renderWrapper(Wrapper, 'v1')

    act(() => requestOpenSettings(element))

    expect(screen.getAllByRole('textbox').length).toBeGreaterThan(0)
  })

  it('does not open its window in v2, the app gets the settings request', () => {
    const element = renderWrapper(Wrapper, 'v2')
    const listener = jest.fn()
    const unsubscribe = subscribeOpenSettings(listener)

    act(() => element.click())
    act(() => requestOpenSettings(element))

    expect(screen.queryAllByRole('textbox')).toHaveLength(0)
    expect(listener).toHaveBeenCalledWith(element)

    unsubscribe()
  })
})
