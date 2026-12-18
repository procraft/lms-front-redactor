import { RedactorComponentObject } from '../../RedactorComponent/interfaces'
import { RedactorParentContextValue } from '../../hooks/useRedactorRenderComponents/ParentContext'

export const node = (
  component: string,
  props: Record<string, unknown> = {},
  components: RedactorComponentObject[] = []
): RedactorComponentObject => ({
  name: component,
  component,
  props: props as RedactorComponentObject['props'],
  components,
})

/**
 * Операции родителя, как их даёт useRedactorRenderComponents: setComponents
 * меняет объект родителя на месте, чтобы getObject видел новое
 */
export const ops = (
  object: RedactorComponentObject,
  parent: RedactorParentContextValue | null = null
): RedactorParentContextValue & { setComponents: jest.Mock } => ({
  getObject: () => object,
  setComponents: jest.fn((components: RedactorComponentObject[]) => {
    object.components = components
  }),
  parent,
  subscribe: () => () => undefined,
  isMounted: () => true,
})

/**
 * Страница → секция → колонка → текстовый блок → заголовок → текст
 */
export function buildPage() {
  const text = node('HtmlTag', { text: 'Привет' })
  const heading = node('HtmlTag', { tag: 'h1' }, [text])
  const wrapper = node('HtmlTag', { tag: 'div', role: 'text-block-widget' }, [
    heading,
  ])
  const image = node('HtmlTag', { tag: 'img', src: '' })
  const column = node('Section', {}, [wrapper, image])
  const section = node('Section', {}, [column])
  /**
   * Корень страницы: LandingRouter выводит его без операций родителя
   */
  const page = node('Section', {}, [section])

  const pageOps = ops(page)
  const sectionOps = ops(section, pageOps)
  const columnOps = ops(column, sectionOps)
  const wrapperOps = ops(wrapper, columnOps)
  const headingOps = ops(heading, wrapperOps)

  return {
    text,
    heading,
    wrapper,
    image,
    column,
    section,
    page,
    pageOps,
    sectionOps,
    columnOps,
    wrapperOps,
    headingOps,
  }
}
