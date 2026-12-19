import { RedactorComponentObject } from '../RedactorComponent/interfaces'
import { HIDDEN_NODE_PROP } from './hiddenNode'

/**
 * Пункты раскрывающегося блока (вопрос–ответ): `div role=spoiler` с
 * заголовком `p role=spoiler-title` и ответом `p role=spoiler-content`.
 */
export const ACCORDION_ROLE = 'accordion'
export const ACCORDION_ITEM_ROLE = 'spoiler'

/**
 * Сколько пунктов у нового блока из каталога
 */
export const ACCORDION_INITIAL_ITEMS = 3

type TreeObject = Readonly<RedactorComponentObject>

const textNode = (text: string): RedactorComponentObject => ({
  name: 'HtmlTag',
  component: 'HtmlTag',
  props: { text },
  components: [],
})

/**
 * Новый пункт «Вопрос N» / «Ответ на вопрос N» (тексты — заготовки, при входе
 * в правку выделяются целиком, см. isPlaceholderText)
 */
export function createAccordionItem(number: number): RedactorComponentObject {
  return {
    name: 'HtmlTag',
    component: 'HtmlTag',
    props: {
      tag: 'div',
      role: ACCORDION_ITEM_ROLE,
      class: 'lms-accordion__item',
    },
    components: [
      {
        name: 'HtmlTag',
        component: 'HtmlTag',
        props: {
          tag: 'p',
          role: 'spoiler-title',
          class: 'lms-accordion__title',
        },
        components: [textNode(`Вопрос ${number}`)],
      },
      {
        name: 'HtmlTag',
        component: 'HtmlTag',
        props: {
          tag: 'p',
          role: 'spoiler-content',
          class: 'lms-accordion__content',
        },
        components: [textNode(`Ответ на вопрос ${number}`)],
      },
    ],
  }
}

/**
 * Оформление пункта без того, что копировать нельзя: id и признак «Скрыть»
 */
const styleProps = (props: RedactorComponentObject['props'] | undefined) => {
  const rest = { ...props }

  delete rest.id
  delete rest[HIDDEN_NODE_PROP]

  return rest
}

const isItem = (object: TreeObject | undefined) =>
  object?.props?.role === ACCORDION_ITEM_ROLE

/**
 * Раскрывающийся блок нового вида (lms-accordion): в правке у него есть
 * «+ Добавить вопрос». Старые блоки «Спойлеры» не трогаем.
 */
export function isAccordionNode(object: TreeObject | undefined): boolean {
  return (
    object?.component === 'HtmlTag' &&
    object.props?.role === ACCORDION_ROLE &&
    String(object.props?.class ?? '')
      .split(/\s+/)
      .includes('lms-accordion')
  )
}

/**
 * Дети блока с новым пунктом после последнего. Пункт копирует оформление
 * последнего (классы, стили), тексты — заготовки с номером.
 * Возвращает null, если в блоке нет ни одного пункта.
 */
export function appendAccordionItem(
  components: readonly RedactorComponentObject[]
): { components: RedactorComponentObject[]; item: RedactorComponentObject } | null {
  let lastIndex = -1

  components.forEach((child, index) => {
    if (isItem(child)) {
      lastIndex = index
    }
  })

  if (lastIndex === -1) {
    return null
  }

  const count = components.filter(isItem).length
  const fresh = createAccordionItem(count + 1)
  const last = components[lastIndex]

  const item: RedactorComponentObject = {
    ...fresh,
    props: styleProps(last.props),
    components: fresh.components.map((part, index) => ({
      ...part,
      props: styleProps(last.components?.[index]?.props ?? part.props),
    })),
  }

  const next = [...components]

  next.splice(lastIndex + 1, 0, item)

  return { components: next, item }
}
