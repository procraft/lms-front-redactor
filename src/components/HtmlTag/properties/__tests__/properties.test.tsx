/**
 * @jest-environment jsdom
 */
import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ThemeProvider } from 'styled-components'
import 'jest-styled-components'
import theme from '../../../../theme'
import {
  LmsFrontRedactorContext,
  LmsFrontRedactorContextValue,
} from '../../../../Context'
import { RedactorComponentObject } from '../../../../RedactorComponent/interfaces'
import { ImgProperties } from '../ImgProperties'
import { ButtonProperties } from '../ButtonProperties'
import { VideoProperties } from '../VideoProperties'

const mockUseUploader = jest.fn()

jest.mock('../../../../hooks/useUploader', () => ({
  useUploader: (props: { onUpload: (url: string) => void; title: string }) => {
    const mockReact = jest.requireActual('react')

    mockUseUploader(props)

    return {
      uploader: mockReact.createElement(
        'button',
        {
          type: 'button',
          onClick: () => props.onUpload('https://cdn.example/file'),
        },
        props.title
      ),
    }
  },
}))

const LONG_URL = `https://example.com/${'очень-длинный-адрес-'.repeat(20)}`

const context: LmsFrontRedactorContextValue = {
  inEditMode: true,
  getRedactorObjectComponent: () => null,
  objectTemplates: [],
  linksList: [{ id: '1', uri: '/about', name: 'О нас' }],
  showHiddenTags: false,
}

const inputByName = (container: HTMLElement, name: string) => {
  const input = container.querySelector(`input[name="${name}"]`)

  if (!input) {
    throw new Error(`No input ${name}`)
  }

  return input
}

const renderForm = (element: React.ReactElement) =>
  render(
    <ThemeProvider theme={theme}>
      <LmsFrontRedactorContext.Provider value={context}>
        {element}
      </LmsFrontRedactorContext.Provider>
    </ThemeProvider>
  )

const img = (props: Record<string, unknown> = {}) =>
  ({
    name: 'HtmlTag',
    component: 'HtmlTag',
    props: { tag: 'img', ...props },
    components: [],
  } as unknown as RedactorComponentObject)

const button = (childProps: Record<string, unknown> = {}) =>
  ({
    name: 'HtmlTag',
    component: 'HtmlTag',
    props: { tag: 'button', style: {} },
    components: [
      {
        name: 'HtmlTag',
        component: 'HtmlTag',
        props: { text: 'Записаться', ...childProps },
        components: [],
      },
    ],
  } as unknown as RedactorComponentObject)

const video = () =>
  ({
    name: 'HtmlTag',
    component: 'HtmlTag',
    props: { tag: 'video' },
    components: [],
  } as unknown as RedactorComponentObject)

beforeEach(() => {
  mockUseUploader.mockClear()
})

describe('ImgProperties', () => {
  it('uploads an image only and updates src, alt and size', () => {
    const updateObject = jest.fn()
    const onSourcePicked = jest.fn()
    const object = img()

    const { container } = renderForm(
      <ImgProperties
        object={object}
        updateObject={updateObject}
        onSourcePicked={onSourcePicked}
      />
    )

    expect(mockUseUploader.mock.calls[0][0].inputProps.accept).toBe('image/*')
    // Пустой src: без превью
    expect(container.querySelector('.image-block')).toBeNull()

    fireEvent.click(screen.getByText('Выбрать картинку с компьютера'))

    expect(updateObject).toHaveBeenLastCalledWith(object, {
      components: [],
      props: { tag: 'img', src: 'https://cdn.example/file' },
    })
    expect(onSourcePicked).toHaveBeenCalledTimes(1)

    fireEvent.change(
      screen.getByPlaceholderText('Что на картинке: для поиска и незрячих'),
      { target: { value: 'Котик' } }
    )

    expect(updateObject).toHaveBeenLastCalledWith(object, {
      props: { tag: 'img', alt: 'Котик' },
    })

    fireEvent.change(inputByName(container, 'width'), {
      target: { value: '50%' },
    })

    expect(updateObject).toHaveBeenLastCalledWith(object, {
      props: { tag: 'img', style: { width: '50%' } },
    })
  })

  it('picks a site file through the given pickFile', async () => {
    const updateObject = jest.fn()
    const pickFile = jest.fn().mockResolvedValue('/files/a.png')
    const object = img({ src: LONG_URL })

    const { container } = renderForm(
      <ImgProperties
        object={object}
        updateObject={updateObject}
        pickFile={pickFile}
      />
    )

    expect(container.querySelector('.image-block img')).toBeTruthy()

    fireEvent.click(screen.getByText('Из файлов сайта'))

    expect(pickFile).toHaveBeenCalledWith({ accept: 'image', current: LONG_URL })

    await waitFor(() =>
      expect(updateObject).toHaveBeenCalledWith(object, {
        components: [],
        props: { tag: 'img', src: '/files/a.png' },
      })
    )
  })

  it('keeps long values inside the panel', () => {
    const { container } = renderForm(
      <ImgProperties object={img({ alt: LONG_URL })} updateObject={jest.fn()} />
    )

    const root = container.firstElementChild

    expect(root).toHaveStyleRule('min-width', '0')
    expect(root).toHaveStyleRule('overflow-wrap', 'anywhere')
    expect(root).toHaveStyleRule('max-width', '100%', {
      modifier: '.img-input input',
    })
    expect(
      (
        screen.getByPlaceholderText(
          'Что на картинке: для поиска и незрячих'
        ) as HTMLInputElement
      ).value
    ).toBe(LONG_URL)
  })

  it('renders without its own container inside the v1 window', () => {
    const { container } = renderForm(
      <ImgProperties object={img()} updateObject={jest.fn()} layout="modal" />
    )

    expect(container.querySelector('.img-properties')).toBeNull()
    expect(container.querySelector('.controls')).toBeTruthy()
  })
})

describe('ButtonProperties', () => {
  it('updates the text, the link and the size', () => {
    const updateObject = jest.fn()
    const object = button()

    renderForm(<ButtonProperties object={object} updateObject={updateObject} />)

    fireEvent.change(screen.getByPlaceholderText('Например, Записаться'), {
      target: { value: 'Купить' },
    })

    expect(updateObject).toHaveBeenLastCalledWith(object, {
      components: [
        {
          name: 'HtmlTag',
          component: 'HtmlTag',
          props: { text: 'Купить' },
          components: [],
        },
      ],
    })

    fireEvent.change(screen.getByPlaceholderText('/about или https://…'), {
      target: { value: LONG_URL },
    })

    expect(updateObject).toHaveBeenLastCalledWith(object, {
      components: [
        {
          name: 'HtmlTag',
          component: 'HtmlTag',
          props: { text: 'Записаться', href: LONG_URL },
          components: [],
        },
      ],
      props: {
        tag: 'button',
        style: {},
        'data-href': LONG_URL,
      },
    })

    fireEvent.change(screen.getByPlaceholderText('Например, 16px'), {
      target: { value: '18px' },
    })

    expect(updateObject).toHaveBeenLastCalledWith(object, {
      props: { tag: 'button', style: { fontSize: '18px' } },
    })
  })

  it('takes a site page from the context and handles an empty href', () => {
    const updateObject = jest.fn()
    const object = button({ href: '' })

    renderForm(<ButtonProperties object={object} updateObject={updateObject} />)

    const link = screen.getByPlaceholderText(
      '/about или https://…'
    ) as HTMLInputElement

    expect(link.value).toBe('')

    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: '/about' },
    })

    expect(updateObject).toHaveBeenLastCalledWith(
      object,
      expect.objectContaining({
        props: {
          tag: 'button',
          style: {},
          'data-href': '/about',
        },
      })
    )
  })

  it('offers «open in a new tab» only for a new link button', () => {
    renderForm(<ButtonProperties object={button()} updateObject={jest.fn()} />)

    expect(screen.queryByLabelText('Открывать в новой вкладке')).toBeNull()
  })

  it('turns «open in a new tab» on and off', () => {
    const updateObject = jest.fn()
    const plain = button()
    const object = {
      ...plain,
      props: { ...plain.props, 'data-lms-link-button': 'true' },
    }

    const first = renderForm(
      <ButtonProperties object={object} updateObject={updateObject} />
    )

    const checkbox = screen.getByLabelText(
      'Открывать в новой вкладке'
    ) as HTMLInputElement

    expect(checkbox.checked).toBe(false)

    fireEvent.click(checkbox)

    expect(updateObject).toHaveBeenLastCalledWith(object, {
      props: {
        tag: 'button',
        style: {},
        'data-lms-link-button': 'true',
        'data-lms-new-tab': 'true',
      },
    })

    const withNewTab = {
      ...object,
      props: { ...object.props, 'data-lms-new-tab': 'true' },
    }

    first.unmount()
    renderForm(
      <ButtonProperties object={withNewTab} updateObject={updateObject} />
    )

    const checked = screen.getByLabelText(
      'Открывать в новой вкладке'
    ) as HTMLInputElement

    expect(checked.checked).toBe(true)
    fireEvent.click(checked)

    expect(updateObject).toHaveBeenLastCalledWith(withNewTab, {
      props: { tag: 'button', style: {}, 'data-lms-link-button': 'true' },
    })
  })

  it('shows a long link as is', () => {
    renderForm(
      <ButtonProperties
        object={button({ href: LONG_URL })}
        updateObject={jest.fn()}
      />
    )

    expect(
      (screen.getByPlaceholderText('/about или https://…') as HTMLInputElement)
        .value
    ).toBe(LONG_URL)
  })
})

describe('VideoProperties', () => {
  it('uploads a video as its source and updates the size', () => {
    const updateObject = jest.fn()
    const onSourcePicked = jest.fn()
    const object = video()

    const { container } = renderForm(
      <VideoProperties
        object={object}
        updateObject={updateObject}
        onSourcePicked={onSourcePicked}
      />
    )

    expect(mockUseUploader.mock.calls[0][0].inputProps.accept).toBe('video/*')

    fireEvent.click(screen.getByText('Выбрать видео с компьютера'))

    expect(updateObject).toHaveBeenLastCalledWith(object, {
      components: [
        {
          name: 'HtmlTag',
          component: 'HtmlTag',
          props: { tag: 'source', src: 'https://cdn.example/file' },
          components: [],
        },
      ],
    })
    expect(onSourcePicked).toHaveBeenCalledTimes(1)

    fireEvent.change(inputByName(container, 'maxHeight'), {
      target: { value: '400px' },
    })

    expect(updateObject).toHaveBeenLastCalledWith(object, {
      props: { tag: 'video', style: { maxHeight: '400px' } },
    })
  })
})

describe('studio button actions', () => {
  it('switches intent without changing the saved target and previews without navigating', () => {
    const updateObject = jest.fn()
    const listener = jest.fn()
    document.addEventListener('lms-editor-preview-target', listener)
    const object = button({ href: 'tel:+79000000000' })
    renderForm(<LmsFrontRedactorContext.Provider value={{ ...context, shell: 'v2' }}>
      <ButtonProperties object={object} updateObject={updateObject} />
    </LmsFrontRedactorContext.Provider>)
    expect(screen.getByDisplayValue('+79000000000')).toBeTruthy()
    fireEvent.click(screen.getByText('Проверить переход'))
    expect(listener.mock.calls[0][0].detail.href).toBe('tel:+79000000000')
    document.removeEventListener('lms-editor-preview-target', listener)
    fireEvent.change(screen.getByLabelText('При нажатии'), { target: { value: 'page' } })
    expect(updateObject).not.toHaveBeenCalled()
    fireEvent.change(screen.getByLabelText('Страница сайта'), { target: { value: '/about' } })
    expect(updateObject.mock.calls[0][1].props['data-href']).toBe('/about')
  })

  it('offers sections, file picker, free links, phone and appearance', async () => {
    const updateObject = jest.fn()
    const object = button()
    const pickFile = jest.fn().mockResolvedValue('/files/book.pdf')
    renderForm(<LmsFrontRedactorContext.Provider value={{ ...context, shell: 'v2' }}>
      <div id="programs" data-redactor--component="true"><h2>Программы</h2></div>
      <ButtonProperties object={object} updateObject={updateObject} pickFile={pickFile} />
    </LmsFrontRedactorContext.Provider>)
    const choose = (value: string) => fireEvent.change(screen.getByLabelText('При нажатии'), { target: { value } })
    fireEvent.change(screen.getByLabelText('Куда ведёт кнопка'), { target: { value: LONG_URL } })
    expect(updateObject.mock.calls[0][1].props['data-href']).toBe(LONG_URL)
    choose('phone')
    fireEvent.change(screen.getByLabelText('Номер телефона'), { target: { value: '+123' } })
    expect(updateObject.mock.calls[1][1].props['data-href']).toBe('tel:+123')
    choose('file')
    fireEvent.click(screen.getByText('Файл из файлов сайта'))
    await waitFor(() => expect(updateObject.mock.calls[2][1].props['data-href']).toBe('/files/book.pdf'))
    choose('section')
    expect(screen.getByLabelText('Раздел страницы')).toBeTruthy()
    expect(screen.getByPlaceholderText('Например, 16px')).toBeTruthy()
  })
})
