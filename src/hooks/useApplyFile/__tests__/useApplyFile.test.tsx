/**
 * @jest-environment jsdom
 */
import React, { useContext, useState } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { ApolloClient, ApolloProvider, InMemoryCache } from '@apollo/client'
import { ThemeProvider } from 'styled-components'
import theme from '../../../theme'
import {
  LmsFrontRedactorContext,
  LmsFrontRedactorContextValue,
} from '../../../Context'
import {
  RedactorComponent,
  RedactorComponentObject,
} from '../../../RedactorComponent/interfaces'
import { node } from '../../../__tests__/helpers/tree'
import { ImgProperties } from '../../../components/HtmlTag/properties/ImgProperties'
import { VideoProperties } from '../../../components/HtmlTag/properties/VideoProperties'
import { ButtonProperties } from '../../../components/HtmlTag/properties/ButtonProperties'
import { HtmlTagPropertiesProps } from '../../../components/HtmlTag/properties/interfaces'
import { RelStylesheet } from '../../../components/HtmlTag/RelStylesheet'
import { Script } from '../../../components/HtmlTag/Script'
import { LinkForm } from '../../../components/ContentEditor/ContentProxy/ContentEditorTextToolbar/Toolbar/buttons/CreateLink/Form'
import useRedactorRenderComponents from '../../useRedactorRenderComponents'
import { RedactorParentContext } from '../../useRedactorRenderComponents/ParentContext'
import { hideUndoToast, showUndoToast } from '../../../ui/UndoToast'
import { duplicateComponent } from '../../../helpers/componentsTree'

jest.mock('../../../helpers/S3Uploader', () => ({
  uploadToS3: () => Promise.resolve(),
}))

const mockMutate = jest.fn()

const URL = '/uploads/file.bin'

const forms: Record<string, React.FC<HtmlTagPropertiesProps>> = {
  img: ImgProperties,
  video: VideoProperties,
  button: ButtonProperties,
}

const stub = () => undefined

type Node = RedactorComponentObject
type Shell = 'v1' | 'v2'

/**
 * Настоящие дерево, форма и useUploader. Подменены только ответы сервера:
 * загрузка файла и выбор в медиатеке.
 */
function setup(shell: Shell, initial: Node) {
  let finish: (url: string) => void = stub
  const respond = () =>
    new Promise<string>((resolve) => {
      finish = resolve
    })

  let tree = initial
  let setTree: (next: Node) => void = stub
  let setFormOpened: (opened: boolean) => void = stub
  let panel: HtmlTagPropertiesProps | undefined
  const onSourcePicked = jest.fn()
  const edits = new Map<string, (props: Record<string, unknown>) => void>()

  const Section: RedactorComponent = (props) => (
    <>{useRedactorRenderComponents(props)}</>
  )

  const Leaf: RedactorComponent = ({ object, updateObject }) => {
    const parentOps = useContext(RedactorParentContext)
    const opened = useContext(FormOpened)
    const tag = String(object.props.tag)
    const Form = forms[tag]

    edits.set(tag, (props) =>
      updateObject(object, { props: { ...object.props, ...props } })
    )

    if (!Form) {
      const service = { object, updateObject, active: true, element: null }

      return tag === 'link' ? (
        <RelStylesheet {...service} ref={undefined} forwardedRef={stub} />
      ) : tag === 'script' ? (
        <Script
          {...service}
          ref={undefined}
          forwardedRef={stub}
          closeHandler={stub}
        />
      ) : null
    }

    if (shell === 'v2') {
      panel = { object, updateObject, parentOps }
      return null
    }

    return opened ? (
      <Form
        object={object}
        updateObject={updateObject}
        onSourcePicked={onSourcePicked}
        layout="modal"
      />
    ) : null
  }

  // Правая панель v2: вне дерева, пропсы — из выделения
  const Panel = () => {
    const opened = useContext(FormOpened)
    const [tag] = useState(() => String(panel?.object.props.tag))
    const Form = forms[tag]

    return opened && panel && Form ? (
      <Form {...panel} onSourcePicked={onSourcePicked} />
    ) : null
  }

  const context: LmsFrontRedactorContextValue = {
    inEditMode: true,
    shell,
    getRedactorObjectComponent: ({ object }) =>
      object?.component === 'Section' ? Section : Leaf,
    objectTemplates: [],
    linksList: [],
    showHiddenTags: false,
    uploadSiteFile: respond,
    pickFile: respond,
  }

  const App = () => {
    const [object, objectSetter] = useState(initial)
    const [opened, openedSetter] = useState(true)
    tree = object
    setTree = objectSetter
    setFormOpened = openedSetter

    return (
      <FormOpened.Provider value={opened}>
        <Section
          object={object}
          // Как корень страницы лендинга: принимает правку, не сверяя объект
          // eslint-disable-next-line react/jsx-no-bind
          updateObject={(_current, data) => objectSetter({ ...object, ...data })}
          inEditMode
          wrapperContainer={undefined}
          isDirty={undefined}
          updateTemplate={undefined}
        />
        {shell === 'v2' ? <Panel /> : null}
      </FormOpened.Provider>
    )
  }

  const view = render(<App />, { wrapper: wrapperOf(context) })

  // У кнопки в v2 файл выбирают после «Открыть файл»
  const action = view.container.querySelector('[data-editor-button-action]')
  if (action) fireEvent.change(action, { target: { value: 'file' } })

  return {
    getTree: () => tree,
    setTree: (next: Node) => act(() => setTree(next)),
    closeForm: () => act(() => setFormOpened(false)),
    edit: (tag: string, props: Record<string, unknown>) =>
      act(() => edits.get(tag)?.(props)),
    upload: () => upload(view.container),
    pick: () => {
      const button = view.container.querySelector(
        '.pick-site-file, .btn-pick-file'
      )
      if (!button) throw new Error('No picker')
      fireEvent.click(button)
    },
    finish: () => act(async () => finish(URL)),
    onSourcePicked,
  }
}

const FormOpened = React.createContext(true)

function wrapperOf(context: LmsFrontRedactorContextValue): React.FC {
  const client = new ApolloClient({ cache: new InMemoryCache() })
  client.mutate = mockMutate

  return ({ children }) => (
    <ApolloProvider client={client}>
      <ThemeProvider theme={theme}>
        <LmsFrontRedactorContext.Provider value={context}>
          {children}
        </LmsFrontRedactorContext.Provider>
      </ThemeProvider>
    </ApolloProvider>
  )
}

function upload(container: HTMLElement) {
  const input = container.querySelector('input[type=file]')
  if (!input) throw new Error('No file input')
  fireEvent.change(input, { target: { files: [new File(['x'], 'file.bin')] } })
}

const leaf = (tag: string) =>
  node(
    'HtmlTag',
    { tag },
    tag === 'button' ? [node('HtmlTag', { text: 'Записаться' })] : []
  )
const heading = () => node('HtmlTag', { tag: 'h2', title: 'old' })

const addressOf = (object: Node) =>
  object.props.tag === 'button'
    ? object.props['data-href']
    : object.props.tag === 'video'
    ? object.components[0]?.props.src
    : object.props.src ?? object.props.href

const toast = () =>
  document.querySelector('[data-redactor--undo-toast]')?.textContent

let consoleError: jest.SpyInstance

beforeEach(() => {
  consoleError = jest.spyOn(console, 'error')
})

afterEach(() => {
  hideUndoToast()
  consoleError.mockRestore()
})

describe.each<Shell>(['v1', 'v2'])('file for an element, %s', (shell) => {
  describe.each([
    ['img', 'upload'],
    ['img', 'pick'],
    ['video', 'upload'],
    ['button', 'upload'],
    ['button', 'pick'],
  ] as const)('%s, %s', (tag, source) => {
    it.each([
      ['inside a section', true],
      ['in the page root', false],
    ])('keeps edits made meanwhile, %s', async (_name, nested) => {
      const children = [leaf(tag), heading()]
      const page = setup(
        shell,
        node('Section', {}, nested ? [node('Section', {}, children)] : children)
      )

      page[source]()
      page.edit('h2', { title: 'new' })
      page.edit(tag, { 'data-own': 'edited' })
      await page.finish()

      const root = page.getTree()
      const [element, sibling] = nested
        ? root.components[0].components
        : root.components

      expect(sibling.props.title).toBe('new')
      expect(element.props['data-own']).toBe('edited')
      expect(addressOf(element)).toBe(URL)
      expect(toast()).toBeUndefined()
      expect(consoleError).not.toHaveBeenCalled()
    })
  })

  it('follows the element moved to another section', async () => {
    const image = leaf('img')
    const page = setup(
      shell,
      node('Section', {}, [
        node('Section', {}, [image, heading()]),
        node('Section', {}, []),
      ])
    )

    page.upload()
    page.setTree(
      node('Section', {}, [
        node('Section', {}, [heading()]),
        node('Section', {}, [image]),
      ])
    )
    await page.finish()

    const [from, to] = page.getTree().components
    expect(from.components.map((n) => n.props.tag)).toEqual(['h2'])
    expect(addressOf(to.components[0])).toBe(URL)
  })

  it('finds the element after a return to its earlier version', async () => {
    const page = setup(shell, node('Section', {}, [leaf('img'), heading()]))
    const before = page.getTree()

    page.edit('img', { alt: 'edited' })
    page.upload()
    page.setTree(before)
    await page.finish()

    const [image] = page.getTree().components
    expect(addressOf(image)).toBe(URL)
    expect(image.props.alt).toBeUndefined()
    expect(toast()).toBeUndefined()
  })

  it('finds the element after many edits', async () => {
    const page = setup(shell, node('Section', {}, [leaf('img'), heading()]))

    page.upload()
    for (let i = 0; i <= 50; i++) page.edit('img', { alt: String(i) })
    await page.finish()

    expect(page.getTree().components[0].props).toMatchObject({ alt: '50', src: URL })
  })

  it.each([
    ['after', false],
    ['before', true],
  ])('never puts the file into a copy standing %s the element', async (_name, copyFirst) => {
    const page = setup(shell, node('Section', {}, [leaf('img')]))

    page.edit('img', { alt: 'edited' })
    page.upload()
    page.edit('img', { alt: 'original' })
    const [original, copy] = duplicateComponent(page.getTree().components, 0) ?? []
    page.setTree(node('Section', {}, copyFirst ? [copy, original] : [original, copy]))
    await page.finish()

    const addresses = page.getTree().components.map(addressOf)
    expect(addresses).toEqual(copyFirst ? [undefined, URL] : [URL, undefined])
  })

  it('leaves the page alone and tells where the file is after a delete', async () => {
    const page = setup(shell, node('Section', {}, [leaf('img'), heading()]))

    page.upload()
    const rest = node('Section', {}, [heading()])
    page.setTree(rest)
    await page.finish()

    expect(page.getTree()).toBe(rest)
    expect(toast()).toBe('Файл сохранён в «Файлы сайта»')
    expect(consoleError).not.toHaveBeenCalled()
  })

  it('does not take «Вернуть» away from the deleted element', async () => {
    const page = setup(shell, node('Section', {}, [leaf('img')]))

    page.upload()
    page.setTree(node('Section', {}, []))
    showUndoToast({ message: 'Удалено', actionLabel: 'Вернуть', onAction: stub })
    await page.finish()
    expect(toast()).toBe('УдаленоВернуть')

    hideUndoToast()
    expect(toast()).toBe('Файл сохранён в «Файлы сайта»')
  })

  it('sets the file after the form is closed without closing another one', async () => {
    const page = setup(shell, node('Section', {}, [leaf('img'), heading()]))

    page.upload()
    page.closeForm()
    page.edit('h2', { title: 'new' })
    await page.finish()

    const [image, sibling] = page.getTree().components
    expect(addressOf(image)).toBe(URL)
    expect(sibling.props.title).toBe('new')
    expect(page.onSourcePicked).not.toHaveBeenCalled()
    expect(consoleError).not.toHaveBeenCalled()
  })
})

describe('link form', () => {
  const setupLink = () => {
    let finish: (url: string) => void = stub
    const respond = () =>
      new Promise<string>((resolve) => {
        finish = resolve
      })
    const view = render(<LinkForm opened closePopover={stub} />, {
      wrapper: wrapperOf({
        inEditMode: true,
        getRedactorObjectComponent: () => null,
        objectTemplates: [],
        linksList: [],
        showHiddenTags: false,
        uploadSiteFile: respond,
        pickFile: respond,
      }),
    })

    return { ...view, finish: () => act(async () => finish(URL)) }
  }

  const start = {
    upload,
    pick: () => fireEvent.click(screen.getByText('Из файлов')),
  }

  it.each(['upload', 'pick'] as const)('fills the address, %s', async (source) => {
    const { container, finish } = setupLink()
    start[source](container)
    await finish()

    expect(screen.getByLabelText('Куда ведёт ссылка')).toHaveProperty('value', URL)
    expect(toast()).toBeUndefined()
  })

  it.each(['upload', 'pick'] as const)('tells where the file is once closed, %s', async (source) => {
    const { container, unmount, finish } = setupLink()
    start[source](container)
    unmount()
    await finish()

    expect(toast()).toBe('Файл сохранён в «Файлы сайта»')
    expect(consoleError).not.toHaveBeenCalled()
  })
})

describe('service files', () => {
  it.each(['link', 'script'])('%s keeps edits made during the upload', async (tag) => {
    const page = setup('v1', node('Section', {}, [leaf(tag), heading()]))

    let signed: (response: unknown) => void = stub
    mockMutate.mockReturnValue(new Promise((resolve) => (signed = resolve)))
    page.upload()
    page.edit('h2', { title: 'new' })
    await act(async () =>
      signed({
        data: {
          s3SignUpload: {
            uploadUrl: 'https://s3.example',
            publicUrl: 'https://lms.example/file.bin',
          },
        },
      })
    )

    const [element, sibling] = page.getTree().components
    expect(addressOf(element)).toBe('https://lms.example/file.bin')
    expect(sibling.props.title).toBe('new')
  })
})
