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

export const isAccordionItem = (object: TreeObject | undefined) =>
  object?.component === 'HtmlTag' && object.props?.role === ACCORDION_ITEM_ROLE

/**
 * Раскрывающийся блок нового вида (lms-accordion): в правке у него есть
 * «+ Добавить вопрос». Старые блоки «Спойлеры» не трогаем.
 */
export function isAccordionNode(object: TreeObject | undefined): boolean {
  return (
    object?.component === 'HtmlTag' &&
    object.props?.role === ACCORDION_ROLE &&
    String(object.props?.class ?? object.props?.className ?? '')
      .split(/\s+/)
      .includes('lms-accordion')
  )
}

/** V2 также поддерживает сохранённые списки .accordion с теми же ролями. */
export function isAccordionList(object: TreeObject | undefined): boolean {
  return (
    object?.component === 'HtmlTag' &&
    object.props?.role === ACCORDION_ROLE &&
    object.props.tag === 'div' &&
    !!object.components?.some(isAccordionItem)
  )
}

/**
 * Добавление после выбранного или последнего вопроса. Оформление берётся
 * из текущего списка, тексты — из буфера или заготовки с номером.
 */
export function appendAccordionItem(
  components: readonly RedactorComponentObject[],
  after?: TreeObject,
  source?: TreeObject
): { components: RedactorComponentObject[]; item: RedactorComponentObject } | null {
  const items = components.filter(isAccordionItem)
  const template = after ?? items[items.length - 1]
  const index = components.indexOf(template)

  if (index < 0 || !isAccordionItem(template)) {
    return null
  }

  if (
    source &&
    (!isAccordionItem(source) ||
      source.components?.length !== 2 ||
      source.components[0].props?.role !== 'spoiler-title' ||
      source.components[1].props?.role !== 'spoiler-content')
  ) {
    return null
  }

  const fresh = source ?? createAccordionItem(items.length + 1)
  // Классы и теги задаёт принимающий список. У старых шаблонов свои CSS и JS.
  const item: RedactorComponentObject = {
    ...fresh,
    props: styleProps(template.props),
    components: fresh.components.map((part) => ({
      ...part,
      // По роли, а не по индексу: в пункте бывают пробельные узлы
      props: styleProps(
        template.components?.find(
          (sample) => sample.props?.role === part.props.role
        )?.props ?? part.props
      ),
    })),
  }

  const next = [...components]

  next.splice(index + 1, 0, item)

  return { components: next, item }
}
