import { RedactorComponentObject } from '../RedactorComponent/interfaces'
import { InsertPlace } from '../hooks/useAddComponent/interfaces'
import { isFormulaNode } from './formula'
import { isLegacyGrid, isSectionNode } from './sectionLayout'

type TreeObject = Readonly<RedactorComponentObject>

/**
 * Теги, внутрь которых нельзя вкладывать блочные элементы: браузер
 * перестраивает такую разметку, DOM расходится с деревом React и редактор падает
 * (removeChild). Сюда же относятся теги без содержимого.
 */
const NO_BLOCK_CHILDREN_TAGS = new Set([
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'p',
  'a',
  'span',
  'button',
  'b',
  'i',
  'u',
  's',
  'strong',
  'em',
  'small',
  'label',
  'img',
  'video',
  'audio',
  'iframe',
  'soho-form',
  'input',
  'textarea',
  'select',
  'br',
  'hr',
  'script',
  'style',
  'link',
  'meta',
  'title',
])

/**
 * Каркас сайта: шапка, подвал и точки вывода страницы. Их нельзя удалить,
 * переставить или продублировать из тулбара.
 */
const STRUCTURAL_COMPONENTS = new Set([
  'LandingLayout',
  'LayoutRoot',
  'LayoutHeader',
  'LayoutBody',
  'LayoutFooter',
  'LandingRouter',
])

/**
 * Фон сайта: рамка такого компонента охватывает всю страницу. Обычный клик
 * по промежутку между блоками его не выделяет (выделялся «весь сайт» с двумя
 * кнопками), а снимает выделение; выделить можно с зажатым Alt.
 */
const BACKGROUND_COMPONENTS = new Set([
  'LandingLayout',
  'LayoutRoot',
  'LayoutBody',
  'LandingRouter',
])

export function isBackgroundComponent(object: TreeObject): boolean {
  return BACKGROUND_COMPONENTS.has(object.component)
}

function getTagName(object: TreeObject): string | undefined {
  const tag = object.props?.tag

  return typeof tag === 'string' ? tag.toLowerCase() : undefined
}

/**
 * Обёртка, которую редактор сам создаёт вокруг одного элемента
 * (заголовка, текста): владелец сайта её не видит и не выбирает
 */
export function isSoleChildWrapper(object: TreeObject): boolean {
  return (
    object.component === 'HtmlTag' &&
    object.props?.role === 'text-block-widget' &&
    object.components.length === 1
  )
}

/**
 * Что выделять после вставки или возврата компонента: у обёртки — её элемент
 */
export function getSelectionTarget<T extends TreeObject>(component: T): T {
  return isSoleChildWrapper(component)
    ? (component.components[0] as T)
    : component
}

export function isSharedArea(object: TreeObject): boolean {
  return object.component === 'LayoutHeader' || object.component === 'LayoutFooter'
}

// Older layouts ignored header/footer children. Never expose them on first edit.
export function editableChildren(object: TreeObject): RedactorComponentObject[] {
  return isSharedArea(object) && object.props?.sharedBlocks !== true
    ? []
    : object.components ?? []
}

export function appendChildPatch(object: TreeObject, child: RedactorComponentObject) {
  const components = [...editableChildren(object), child]
  if (!isSharedArea(object) || object.props?.sharedBlocks === true) {
    return { components }
  }

  return {
    components,
    props: {
      ...object.props,
      sharedBlocks: true,
      ...(object.components?.length ? { legacyComponents: object.components } : {}),
    },
  }
}

export function isStructuralComponent(object: TreeObject): boolean {
  return STRUCTURAL_COMPONENTS.has(object.component)
}

/**
 * Можно ли вложить в компонент блочный элемент (заголовок, текст, картинку и т.п.)
 */
export function canContainBlockChildren(object: TreeObject): boolean {
  if (object.component !== 'HtmlTag') {
    return true
  }

  const tag = getTagName(object)

  /**
   * HtmlTag без тега — текстовый узел
   */
  if (!tag) {
    return false
  }

  return !NO_BLOCK_CHILDREN_TAGS.has(tag)
}

/**
 * Куда вставлять новый элемент, выбранный кнопкой «+» у выделенного компонента.
 * Внутрь — только в контейнер; у заголовка, текста, картинки, кнопки — после них.
 * null — вставить некуда.
 */
export function resolveInsertPlace(
  object: TreeObject,
  options: { allowChildComponents: boolean; hasParent: boolean }
): InsertPlace | null {
  if (
    options.allowChildComponents &&
    !isStructuralComponentWithoutChildren(object) &&
    canContainBlockChildren(object)
  ) {
    return InsertPlace.Child
  }

  return options.hasParent ? InsertPlace.After : null
}

function isStructuralComponentWithoutChildren(object: TreeObject): boolean {
  /**
   * LandingRouter выводит страницу, а не свои components: вложенное в него не видно нигде
   */
  return isStructuralComponent(object) && object.component !== 'LandingLayout' && !isSharedArea(object)
}

/**
 * Новый массив дочерних компонентов со вставкой относительно элемента с индексом index
 */
export function insertComponent<T>(
  components: readonly T[],
  index: number,
  place: InsertPlace,
  component: T
): T[] {
  const result = [...components]

  switch (place) {
    case InsertPlace.Before:
      result.splice(Math.max(index, 0), 0, component)
      break
    case InsertPlace.After:
      result.splice(index + 1, 0, component)
      break
    default:
      result.push(component)
  }

  return result
}

export function canMoveComponent(
  length: number,
  index: number,
  delta: -1 | 1
): boolean {
  const target = index + delta

  return index >= 0 && index < length && target >= 0 && target < length
}

/**
 * Меняет элемент местами с соседом. null — двигать некуда.
 */
export function moveComponent<T>(
  components: readonly T[],
  index: number,
  delta: -1 | 1
): T[] | null {
  if (!canMoveComponent(components.length, index, delta)) {
    return null
  }

  const result = [...components]
  const target = index + delta
  const current = result[index]

  result[index] = result[target]
  result[target] = current

  return result
}

/**
 * Глубокая копия компонента: дерево хранится как JSON
 */
export function cloneComponent<T>(component: T): T {
  return JSON.parse(JSON.stringify(component))
}

/**
 * Копия встаёт сразу после оригинала. null — нет такого элемента.
 */
export function duplicateComponent<T>(
  components: readonly T[],
  index: number
): T[] | null {
  if (index < 0 || index >= components.length) {
    return null
  }

  const result = [...components]

  result.splice(index + 1, 0, cloneComponent(components[index]))

  return result
}

// V2 copies get fresh section anchors. Never change shared block identities,
// imported HTML ids, link destinations or an original retained by undo.
export function withoutSectionAnchors(
  object: RedactorComponentObject,
  column = false
): RedactorComponentObject {
  const legacy = isLegacyGrid(object)
  const clear = object.props?.id && (column || legacy || isSectionNode(object))
  const components = object.components?.map((child) =>
    withoutSectionAnchors(child, legacy)
  )
  if (!clear && !components?.some((child, index) => child !== object.components[index])) {
    return object
  }
  const props = { ...object.props }
  if (clear) delete props.id
  return { ...object, props, components }
}

export function duplicateBlock(
  components: readonly RedactorComponentObject[],
  index: number,
  column = false
): RedactorComponentObject[] | null {
  const result = duplicateComponent(components, index)
  if (result) {
    result[index + 1] = withoutSectionAnchors(result[index + 1], column)
  }
  return result
}

/**
 * Возвращает удалённый элемент на прежнее место (или в конец, если массив стал короче)
 */
export function restoreComponent<T>(
  components: readonly T[],
  index: number,
  component: T
): T[] {
  const result = [...components]

  result.splice(Math.min(Math.max(index, 0), result.length), 0, component)

  return result
}

/**
 * Смена тега узла (тип текста: «Заголовок 1–3», «Абзац»). Дети и остальные
 * свойства сохраняются. У обёртки текстового блока меняется тег её
 * единственного элемента: сама обёртка остаётся div.
 */
export function changeTag<T extends TreeObject>(object: T, tag: string): T {
  if (isSoleChildWrapper(object)) {
    const [child] = object.components

    const changed = changeTag(child, tag)

    return changed === child ? object : { ...object, components: [changed] }
  }

  if (getTagName(object) === tag.toLowerCase()) {
    return object
  }

  return { ...object, props: { ...object.props, tag } } as T
}

/**
 * Строчное оформление внутри текста: в оболочке v2 первый клик по нему
 * выделяет сам текст (абзац, заголовок, кнопку), а не жирное слово
 */
const INLINE_FORMATTING_TAGS = new Set([
  'span',
  'b',
  'strong',
  'i',
  'em',
  'u',
  's',
  'small',
  'sub',
  'sup',
  'mark',
  'font',
  'br',
])

/**
 * Клик по компоненту уходит его родителю (оболочка v2, без Alt): строчное
 * оформление внутри текста не является смысловым элементом
 */
export function shouldPassSelectionToParent(
  object: TreeObject,
  parent: TreeObject | undefined
): boolean {
  if (!parent || object.component !== 'HtmlTag' || isFormulaNode(object)) {
    return false
  }

  const tag = getTagName(object)

  return (
    !!tag &&
    INLINE_FORMATTING_TAGS.has(tag) &&
    parent.component === 'HtmlTag' &&
    !canContainBlockChildren(parent)
  )
}

/**
 * Текстовый узел дерева: HtmlTag без тега со строкой text
 */
export function isTextNode(object: TreeObject): boolean {
  return (
    object.component === 'HtmlTag' &&
    !getTagName(object) &&
    typeof object.props?.text === 'string'
  )
}
