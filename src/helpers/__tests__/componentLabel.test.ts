import { RedactorComponentObject } from '../../RedactorComponent/interfaces'
import {
  getComponentKind,
  getComponentLabel,
  getComponentLabelAccusative,
  getComponentPath,
  isPlaceholderText,
} from '../componentLabel'

const node = (
  component: string,
  props: Record<string, unknown> = {}
): RedactorComponentObject => ({
  name: component,
  component,
  props: props as RedactorComponentObject['props'],
  components: [],
})

describe('getComponentLabel', () => {
  it('names html tags by meaning', () => {
    expect(getComponentLabel(node('HtmlTag', { tag: 'soho-form' }))).toBe('Форма заявки')
    expect(getComponentLabel(node('HtmlTag', { tag: 'h1' }))).toBe('Заголовок')
    expect(getComponentLabel(node('HtmlTag', { tag: 'H3' }))).toBe(
      'Подзаголовок'
    )
    expect(getComponentLabel(node('HtmlTag', { tag: 'p' }))).toBe('Текст')
    expect(getComponentLabel(node('HtmlTag', { tag: 'img' }))).toBe('Картинка')
    expect(getComponentLabel(node('HtmlTag', { tag: 'button' }))).toBe('Кнопка')
    expect(getComponentLabel(node('HtmlTag', { tag: 'div' }))).toBe('Блок')
    expect(getComponentLabel(node('HtmlTag', { text: 'a' }))).toBe('Текст')
  })

  it('prefers the widget role', () => {
    expect(
      getComponentLabel(node('HtmlTag', { tag: 'a', role: 'contentButton' }))
    ).toBe('Кнопка')
  })

  it('distinguishes a section from a column', () => {
    expect(getComponentLabel(node('Section'), node('LandingLayout'))).toBe(
      'Секция'
    )
    expect(getComponentLabel(node('Section'), node('Section'))).toBe('Колонка')
  })

  it('never shows a component name', () => {
    for (const name of [
      'LayoutHeader',
      'LayoutFooter',
      'LayoutRoot',
      'LayoutBody',
      'LandingRouter',
      'CourseOrder',
      'Courses',
      'Unknown',
    ]) {
      expect(getComponentLabel(node(name))).not.toMatch(/[a-zA-Z]/)
    }
  })
})

describe('section labels by depth', () => {
  const section = node('Section')

  it('names the root, its sections and their columns', () => {
    expect(getComponentLabel(section)).toBe('Страница')
    expect(getComponentLabel(section, section, { parentIsRoot: true })).toBe(
      'Секция'
    )
    expect(getComponentLabel(section, section)).toBe('Колонка')
    expect(getComponentLabel(section, node('LayoutBody'))).toBe('Секция')
  })
})

describe('getComponentPath', () => {
  const section = node('Section')
  const text = node('HtmlTag', { tag: 'p' })
  const wrapper: RedactorComponentObject = {
    ...node('HtmlTag', { tag: 'div', role: 'text-block-widget' }),
    components: [text],
  }

  it('builds the path from the page root and hides the auto wrapper', () => {
    expect(getComponentPath([text, wrapper, section, section])).toBe(
      'Страница › Секция › Текст'
    )
    expect(getComponentPath([text, wrapper, section, section, section])).toBe(
      'Страница › Секция › Колонка › Текст'
    )
  })

  it('hides the site frame and shortens a long path', () => {
    expect(
      getComponentPath([
        section,
        node('LayoutBody'),
        node('LayoutRoot'),
        node('LandingLayout'),
      ])
    ).toBe('Общая часть сайта (на всех страницах) › Секция')

    expect(
      getComponentPath([text, section, section, section, section, section])
    ).toBe('… › Колонка › Колонка › Текст')
  })
})

describe('getComponentLabelAccusative', () => {
  it('declines known labels and falls back to a block', () => {
    expect(getComponentLabelAccusative('Секция')).toBe('секцию')
    expect(getComponentLabelAccusative('Колонка')).toBe('колонку')
    expect(getComponentLabelAccusative('Текст')).toBe('блок')
  })
})

describe('isPlaceholderText', () => {
  it('recognises catalog default texts only', () => {
    expect(isPlaceholderText(' Заголовок ')).toBe(true)
    expect(isPlaceholderText('Напишите здесь текст…')).toBe(true)
    expect(isPlaceholderText('Ответ на вопрос 3')).toBe(true)
    expect(isPlaceholderText('Заголовок курса')).toBe(false)
    expect(isPlaceholderText('')).toBe(false)
    expect(isPlaceholderText(null)).toBe(false)
  })
})

describe('getComponentKind', () => {
  it('maps components to the property panel kinds', () => {
    expect(getComponentKind(node('Section'))).toBe('section')
    expect(getComponentKind(node('ContentEditor'))).toBe('text')
    expect(getComponentKind(node('CourseOrder'))).toBe('widget:CourseOrder')
    expect(getComponentKind(node('HtmlTag', { tag: 'img' }))).toBe('img')
    expect(getComponentKind(node('HtmlTag', { tag: 'button' }))).toBe('button')
    expect(
      getComponentKind(node('HtmlTag', { tag: 'a', role: 'contentButton' }))
    ).toBe('button')
    expect(getComponentKind(node('HtmlTag', { tag: 'video' }))).toBe('video')
    expect(getComponentKind(node('HtmlTag', { tag: 'h2' }))).toBe('text')
    expect(getComponentKind(node('HtmlTag', {}))).toBe('text')
    expect(
      getComponentKind(node('HtmlTag', { tag: 'div', role: 'text-block-widget' }))
    ).toBe('text')
    expect(getComponentKind(node('HtmlTag', { tag: 'div' }))).toBe('block')
    expect(getComponentKind(node('HtmlTag', { tag: 'ul' }))).toBe('block')
  })
})

describe('section name', () => {
  const page = node('Section')
  const named = (name: string, extra: Partial<RedactorComponentObject> = {}) => ({
    ...node('Section'),
    name,
    ...extra,
  })

  it('labels a section and a column with the owner-given name', () => {
    expect(getComponentLabel(named('Отзывы'), page, { parentIsRoot: true })).toBe(
      'Отзывы'
    )
    expect(getComponentLabel(named('  Цены '), named('Отзывы'))).toBe('Цены')
  })

  it('ignores technical, empty and saved block names', () => {
    for (const name of ['Section', 'Inline section', '', '  ']) {
      expect(getComponentLabel(named(name), page, { parentIsRoot: true })).toBe(
        'Секция'
      )
    }

    expect(
      getComponentLabel(named('Шаблон шапки', { id: 'tpl-1' }), page, {
        parentIsRoot: true,
      })
    ).toBe('Секция')
  })

  it('keeps the page root label and other components', () => {
    expect(getComponentLabel(named('Главная'))).toBe('Страница')
    expect(getComponentLabel({ ...node('HtmlTag', { tag: 'p' }), name: 'Row' })).toBe(
      'Текст'
    )
  })

  it('shows the name in the path', () => {
    const heading = node('HtmlTag', { tag: 'h1' })

    expect(getComponentPath([heading, named('Отзывы'), page])).toBe(
      'Страница › Отзывы › Заголовок'
    )
  })
})
