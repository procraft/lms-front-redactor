import { RedactorComponentObject } from '../../RedactorComponent/interfaces'
import { getComponentLabel } from '../componentLabel'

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
