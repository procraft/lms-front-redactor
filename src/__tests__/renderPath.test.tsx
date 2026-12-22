/**
 * @jest-environment jsdom
 */
import React from 'react'
import { render } from '@testing-library/react'
import { renderToString } from 'react-dom/server'

/**
 * Компоненты рендера не тянут редакторский хром: он приходит через
 * editorChrome (dist/editorChrome), который приложение грузит только в правке.
 */
const editorModules = {
  wrapper: '../hooks/useRedactorComponentInit/RedactorComponentWrapper',
  toolbar:
    '../components/ContentEditor/ContentProxy/ContentEditorTextToolbar/Toolbar',
  textToolbar:
    '../components/ContentEditor/ContentProxy/ContentEditorTextToolbar',
  contentProxy: '../components/ContentEditor/ContentProxy',
  contentEditable: '../components/HtmlTag/ContentEditable',
  properties: '../components/HtmlTag/properties/ImgProperties',
  buttonProperties: '../components/HtmlTag/properties/ButtonProperties',
  modal2: '../ui/Modal2',
  monaco: '../hooks/useMonacoEditor',
  headEditor: '../components/Head/HeadEditor',
  catalog: '../ui/AddWidgetButton/AddWidgetModal/AddWidgetCatalog',
  editModeStyle: '../editorChrome/EditModeStyle',
  stateEditor:
    '../hooks/useRedactorComponentInit/RedactorComponentWrapper/StateEditor',
}

const renderModules = {
  index: '..',
  htmlTag: '../components/HtmlTag',
  section: '../components/Section',
  contentEditor: '../components/ContentEditor',
  head: '../components/Head',
}

const loadedEditorModules = (renderModule: string) => {
  const loaded: string[] = []

  jest.isolateModules(() => {
    Object.entries(editorModules).forEach(([name, path]) => {
      jest.doMock(path, () => {
        loaded.push(name)

        /**
         * Любой экспорт — пустой компонент: модули хрома строят на них styled()
         */
        return new Proxy(
          {},
          { get: (_target, key) => (key === '__esModule' ? true : () => null) }
        )
      })
    })

    // eslint-disable-next-line @typescript-eslint/no-var-requires
    require(renderModule)
  })

  Object.values(editorModules).forEach((path) => jest.dontMock(path))

  return loaded
}

describe('render path', () => {
  it.each(Object.entries(renderModules))(
    '%s does not load editor chrome',
    (_name, path) => {
      expect(loadedEditorModules(path)).toEqual([])
    }
  )

  it('the chrome module loads the editor components', () => {
    expect(loadedEditorModules('../editorChrome')).toEqual(
      expect.arrayContaining([
        'wrapper',
        'properties',
        'headEditor',
        'catalog',
        'editModeStyle',
        'stateEditor',
      ])
    )
  })

  it('renders site content without editor chrome', () => {
    jest.isolateModules(() => {
      /* eslint-disable @typescript-eslint/no-var-requires */
      const { default: LmsFrontRedactor } = require('..')
      const {
        default: getRedactorObjectComponent,
      } = require('../hooks/RedactorObjectRender')
      /* eslint-enable @typescript-eslint/no-var-requires */

      const object = {
        name: 'Section',
        component: 'Section',
        props: {},
        components: [
          {
            name: 'HtmlTag',
            component: 'HtmlTag',
            props: { tag: 'p' },
            components: [
              {
                name: 'HtmlTag',
                component: 'HtmlTag',
                props: { text: 'Привет' },
                components: [],
              },
            ],
          },
          {
            name: 'HtmlTag',
            component: 'HtmlTag',
            props: { tag: 'img', src: '/a.png', alt: 'Картинка' },
            components: [],
          },
        ],
      }

      const { container } = render(
        <LmsFrontRedactor
          object={object}
          inEditMode={false}
          updateObject={jest.fn()}
          getRedactorObjectComponent={getRedactorObjectComponent}
          objectTemplates={[]}
          linksList={undefined}
          showHiddenTags={false}
        />
      )

      expect(container.querySelector('p')?.textContent).toBe('Привет')
      expect(container.querySelector('img')?.getAttribute('alt')).toBe(
        'Картинка'
      )
    })
  })

  it('does not render a hidden node to visitors, edit mode keeps it', () => {
    jest.isolateModules(() => {
      /* eslint-disable @typescript-eslint/no-var-requires */
      const { default: LmsFrontRedactor } = require('..')
      const {
        default: getRedactorObjectComponent,
      } = require('../hooks/RedactorObjectRender')
      /* eslint-enable @typescript-eslint/no-var-requires */

      const text = (value: string) => ({
        name: 'HtmlTag',
        component: 'HtmlTag',
        props: { text: value },
        components: [],
      })

      const object = {
        name: 'Section',
        component: 'Section',
        props: {},
        components: [
          {
            name: 'Section',
            component: 'Section',
            props: { 'data-lms-hidden': true, style: { display: 'grid' } },
            components: [text('Скрытая')],
          },
          {
            name: 'Section',
            component: 'Section',
            props: { hidden: true },
            components: [text('Атрибут')],
          },
          {
            name: 'Section',
            component: 'Section',
            props: {},
            components: [text('Видимая')],
          },
        ],
      }

      const renderWith = (inEditMode: boolean) =>
        render(
          <LmsFrontRedactor
            object={object}
            inEditMode={inEditMode}
            updateObject={jest.fn()}
            getRedactorObjectComponent={getRedactorObjectComponent}
            objectTemplates={[]}
            linksList={undefined}
            showHiddenTags={false}
          />
        ).container

      const visitor = renderWith(false)

      /**
       * Обычный атрибут hidden выводится как есть: скрипты сайта показывают
       * такие узлы через el.hidden = false
       */
      expect(visitor.textContent).toBe('АтрибутВидимая')
      expect(visitor.querySelector('[data-lms-hidden]')).toBeNull()
      expect(visitor.querySelector('[hidden]')?.textContent).toBe('Атрибут')

      const editor = renderWith(true)

      expect(editor.textContent).toContain('Скрытая')
      expect(editor.querySelector('[data-lms-hidden]')).not.toBeNull()

      /**
       * Индекс в родителе — только в правке (линия «+ Добавить секцию»)
       */
      expect(visitor.querySelector('[data-redactor--index]')).toBeNull()
      expect(
        Array.from(
          editor.querySelectorAll('[data-redactor--index]'),
          (n) => n.getAttribute('data-redactor--index')
        )
      ).toEqual(['0', '1', '2'])
    })
  })

  it('keeps rendered nodes mounted when edit mode toggles', () => {
    jest.isolateModules(() => {
      /* eslint-disable @typescript-eslint/no-var-requires */
      const { default: LmsFrontRedactor } = require('..')
      const {
        default: getRedactorObjectComponent,
      } = require('../hooks/RedactorObjectRender')
      /* eslint-enable @typescript-eslint/no-var-requires */

      const object = {
        name: 'Section',
        component: 'Section',
        props: {},
        components: [
          {
            name: 'HtmlTag',
            component: 'HtmlTag',
            props: { tag: 'p' },
            components: [
              {
                name: 'HtmlTag',
                component: 'HtmlTag',
                props: { text: 'Текст' },
                components: [],
              },
            ],
          },
        ],
      }

      const element = (inEditMode: boolean) => (
        <LmsFrontRedactor
          object={object}
          inEditMode={inEditMode}
          updateObject={jest.fn()}
          getRedactorObjectComponent={getRedactorObjectComponent}
          objectTemplates={[]}
          linksList={undefined}
          showHiddenTags={false}
        />
      )

      const { container, rerender } = render(element(false))
      const paragraph = container.querySelector('p')

      rerender(element(true))
      expect(container.querySelector('p')).toBe(paragraph)

      rerender(element(false))
      expect(container.querySelector('p')).toBe(paragraph)
    })
  })
  it('renders a node saved without components on the server', () => {
    jest.isolateModules(() => {
      /* eslint-disable @typescript-eslint/no-var-requires */
      const { default: LmsFrontRedactor } = require('..')
      const {
        default: getRedactorObjectComponent,
      } = require('../hooks/RedactorObjectRender')
      /* eslint-enable @typescript-eslint/no-var-requires */

      const object = {
        name: 'Section',
        component: 'Section',
        props: {},
        components: [
          { name: 'Section', component: 'Section', props: {} },
          { name: 'HtmlTag', component: 'HtmlTag', props: { tag: 'p' } },
          {
            name: 'HtmlTag',
            component: 'HtmlTag',
            props: { tag: 'span' },
            components: [
              {
                name: 'HtmlTag',
                component: 'HtmlTag',
                props: { text: 'Рядом' },
                components: [],
              },
            ],
          },
        ],
      }

      const html = renderToString(
        <LmsFrontRedactor
          object={object}
          inEditMode={false}
          updateObject={jest.fn()}
          getRedactorObjectComponent={getRedactorObjectComponent}
          objectTemplates={[]}
          linksList={undefined}
          showHiddenTags={false}
        />
      )

      expect(html).toContain('<p')
      expect(html).toContain('Рядом')
    })
  })

  it('visitor output: placeholders, link buttons, accordion', () => {
    jest.isolateModules(() => {
      /* eslint-disable @typescript-eslint/no-var-requires */
      const { default: LmsFrontRedactor } = require('..')
      const {
        default: getRedactorObjectComponent,
      } = require('../hooks/RedactorObjectRender')
      /* eslint-enable @typescript-eslint/no-var-requires */

      const text = (value: string) => ({
        name: 'HtmlTag',
        component: 'HtmlTag',
        props: { text: value },
        components: [],
      })

      const tag = (
        props: Record<string, unknown>,
        components: unknown[] = []
      ) => ({ name: 'HtmlTag', component: 'HtmlTag', props, components })

      const object = {
        name: 'Section',
        component: 'Section',
        props: {},
        components: [
          tag({ tag: 'p', 'data-lms-placeholder': 'Напишите здесь текст…' }),
          tag({ tag: 'h2', 'data-lms-placeholder': 'Подзаголовок' }, [
            text('Написанный'),
          ]),
          null as never,
          tag({ tag: 'video', autoPlay: true }),
          tag({ tag: 'video', controls: true, 'data-lms-video': 'true' }),
          tag({ tag: 'video' }, [tag({ tag: 'source', src: '/lesson.mp4' })]),
          tag({ tag: 'button', 'data-href': '/old' }, [text('Старая')]),
          tag(
            {
              tag: 'button',
              'data-href': '#zapis',
              'data-lms-link-button': 'true',
              'data-lms-new-tab': 'true',
            },
            [text('Новая')]
          ),
          tag({ tag: 'button', 'data-lms-link-button': 'true' }, [
            text('Без адреса'),
          ]),
          tag({ tag: 'div', role: 'accordion', class: 'lms-accordion' }, [
            tag({ tag: 'div', role: 'spoiler', class: 'lms-accordion__item' }),
          ]),
        ],
      }

      const html = renderToString(
        <LmsFrontRedactor
          object={object}
          inEditMode={false}
          updateObject={jest.fn()}
          getRedactorObjectComponent={getRedactorObjectComponent}
          objectTemplates={[]}
          linksList={undefined}
          showHiddenTags={false}
        />
      )

      expect(html).not.toContain('Напишите здесь текст')
      expect(html).not.toContain('<p')
      expect(html).not.toContain('data-lms-placeholder')
      expect(html).toContain('Написанный')
      // Видео из HTML сайта выводится и без файла: его ставит скрипт
      expect(html.match(/<video/g)).toHaveLength(2)
      expect(html).toContain('/lesson.mp4')
      expect(html).not.toContain('Видео не выбрано')
      expect(html).toMatch(/<button[^>]*data-href="\/old"[^>]*>Старая<\/button>/)
      expect(html).toMatch(
        /<a[^>]*href="#zapis"[^>]*target="_blank"[^>]*rel="noopener"[^>]*>Новая<\/a>/
      )
      expect(html).not.toContain('data-lms-link-button="true" data-href="#zapis"')
      expect(html).not.toMatch(/<a[^>]*data-lms-/)
      expect(html).toMatch(/<button[^>]*>Без адреса<\/button>/)
      expect(html).not.toContain('Добавить вопрос')

      /**
       * В правке новая кнопка — <a> и без адреса: элемент не пересоздаётся,
       * пока вводят адрес; старая кнопка остаётся <button>
       */
      const { container } = render(
        <LmsFrontRedactor
          object={object}
          inEditMode
          updateObject={jest.fn()}
          getRedactorObjectComponent={getRedactorObjectComponent}
          objectTemplates={[]}
          linksList={undefined}
          showHiddenTags={false}
        />
      )

      const byText = (value: string) =>
        Array.from(container.querySelectorAll('a, button')).find(
          (node) => node.textContent === value
        )

      expect(
        container
          .querySelector('video[data-lms-unconfigured=noVideo]')
          ?.getAttribute('aria-label')
      ).toContain('Видео не выбрано')
      expect(byText('Без адреса')?.tagName).toBe('A')
      expect(byText('Старая')?.tagName).toBe('BUTTON')
      expect(
        container.querySelector('[data-lms-placeholder]')?.getAttribute(
          'data-lms-placeholder'
        )
      ).toBe('Напишите здесь текст…')
    })
  })
})
