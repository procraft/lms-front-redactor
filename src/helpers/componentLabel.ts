import { RedactorComponentObject } from '../RedactorComponent/interfaces'
import { isFormulaNode } from './formula'
import { isVideoPlayerNode } from './videoLink'
import { isLegacyGrid } from './sectionLayout'

type TreeObject = Readonly<RedactorComponentObject>

const COMPONENT_LABELS: Record<string, string> = {
  LandingLayout: 'Сайт',
  LayoutRoot: 'Каркас сайта',
  LayoutHeader: 'Шапка — видна на всех страницах',
  LayoutFooter: 'Подвал — виден на всех страницах',
  LayoutBody: 'Общая часть сайта (на всех страницах)',
  LandingRouter: 'Содержимое этой страницы',
  CourseOrder: 'Запись на курс',
  CourseProlongation: 'Продление курса',
  Courses: 'Список курсов',
  ContentEditor: 'Текстовый блок',
  Head: 'Служебные теги',
  Slider: 'Слайдер',
}

const TAG_LABELS: Record<string, string> = {
  h1: 'Заголовок',
  h2: 'Подзаголовок',
  h3: 'Подзаголовок',
  h4: 'Подзаголовок',
  h5: 'Подзаголовок',
  h6: 'Подзаголовок',
  p: 'Текст',
  span: 'Текст',
  b: 'Текст',
  strong: 'Текст',
  i: 'Текст',
  em: 'Текст',
  u: 'Текст',
  s: 'Текст',
  img: 'Картинка',
  picture: 'Картинка',
  svg: 'Картинка',
  video: 'Видео',
  iframe: 'Вставка',
  button: 'Кнопка',
  a: 'Ссылка',
  ul: 'Список',
  ol: 'Список',
  li: 'Пункт списка',
  table: 'Таблица',
  thead: 'Шапка таблицы',
  tbody: 'Строки таблицы',
  tfoot: 'Итоги таблицы',
  tr: 'Строка',
  td: 'Ячейка',
  th: 'Ячейка',
  form: 'Форма',
  'soho-form': 'Форма заявки',
  input: 'Поле формы',
  textarea: 'Поле формы',
  select: 'Поле формы',
  style: 'Стили',
  script: 'Скрипт',
  link: 'Служебный тег',
  meta: 'Служебный тег',
  title: 'Служебный тег',
  br: 'Перенос строки',
  hr: 'Разделитель',
}

const ROLE_LABELS: Record<string, string> = {
  'text-block-widget': 'Текстовый блок',
  contentButton: 'Кнопка',
  accordion: 'Раскрывающийся блок',
  /**
   * Пункт раскрывающегося блока и его части
   */
  spoiler: 'Вопрос',
  'spoiler-title': 'Текст вопроса',
  'spoiler-content': 'Ответ',
}

export const PAGE_ROOT_LABEL = 'Страница'

/**
 * Имена, которые редактор пишет сам: это не название от владельца сайта
 */
const TECHNICAL_SECTION_NAMES = new Set(['Section', 'Inline section'])

/**
 * Название секции, которое владелец задал в панели (пишется в object.name).
 * У общего блока (object.id) name — имя шаблона, а не этой секции: не берём.
 */
export function getSectionName(object: TreeObject): string | null {
  if ((object.component !== 'Section' && !isLegacyGrid(object)) || object.id) {
    return null
  }

  const name = typeof object.name === 'string' ? object.name.trim() : ''

  if (
    !name ||
    TECHNICAL_SECTION_NAMES.has(name) ||
    name === object.component
  ) {
    return null
  }

  return name
}

/**
 * Название компонента для владельца сайта: без имён компонентов и тегов
 */
export function getComponentLabel(
  object: TreeObject,
  parent?: TreeObject,
  options?: { parentIsRoot?: boolean }
): string {
  if (parent && isLegacyGrid(parent)) return 'Колонка'
  if (object.component === 'Section' || isLegacyGrid(object)) {
    /**
     * Секция без родителя — корень страницы. Её прямые потомки — секции
     * страницы, а не колонки.
     */
    if (!parent) {
      return PAGE_ROOT_LABEL
    }

    const name = getSectionName(object)

    if (name) {
      return name
    }

    if (parent.component !== 'Section' || options?.parentIsRoot) {
      return 'Секция'
    }

    return 'Колонка'
  }

  if (object.component !== 'HtmlTag') {
    return COMPONENT_LABELS[object.component] ?? 'Блок'
  }

  if (isFormulaNode(object)) {
    return 'Формула'
  }

  if (isVideoPlayerNode(object)) {
    return 'Видео'
  }

  const { role, tag } = object.props ?? {}

  // Формула и таблица из каталога стоят в обёртке текста, но это не текст
  if (role === 'text-block-widget' && object.components.length === 1) {
    const [child] = object.components
    if (isFormulaNode(child) || child.props?.tag === 'table') return getComponentLabel(child, object)
  }

  if (typeof role === 'string' && ROLE_LABELS[role]) {
    return ROLE_LABELS[role]
  }

  if (typeof tag !== 'string') {
    return 'Текст'
  }

  return TAG_LABELS[tag.toLowerCase()] ?? 'Блок'
}

/**
 * Вид выделенного компонента для панели свойств
 */
export type EditorComponentKind =
  | 'img'
  | 'button'
  | 'video'
  | 'text'
  | 'section'
  | `widget:${string}`
  | 'block'

const TEXT_LABELS = new Set(['Заголовок', 'Подзаголовок', 'Текст'])

/**
 * Вид компонента по тем же правилам, что и его название
 */
export function getComponentKind(object: TreeObject): EditorComponentKind {
  if (object.component === 'Section' || isLegacyGrid(object)) {
    return 'section'
  }

  if (object.component === 'ContentEditor') {
    return 'text'
  }

  if (object.component !== 'HtmlTag') {
    return `widget:${object.component}`
  }

  if (isFormulaNode(object)) {
    return 'widget:Formula'
  }

  if (isVideoPlayerNode(object)) {
    return 'video'
  }

  const { role, tag } = object.props ?? {}

  if (role === 'text-block-widget') {
    return 'text'
  }

  if (role === 'contentButton') {
    return 'button'
  }

  if (typeof tag !== 'string') {
    return 'text'
  }

  const label = TAG_LABELS[tag.toLowerCase()]

  switch (label) {
    case 'Картинка':
      return 'img'
    case 'Кнопка':
      return 'button'
    case 'Видео':
      return 'video'
    default:
  }

  return label && TEXT_LABELS.has(label) ? 'text' : 'block'
}

/**
 * В пути не показываем каркас и обёртку, которую редактор создаёт сам
 */
const PATH_HIDDEN_COMPONENTS = new Set(['LandingLayout', 'LayoutRoot'])

const PATH_MAX_SEGMENTS = 4

function isAutoWrapper(object: TreeObject): boolean {
  return (
    object.component === 'HtmlTag' &&
    object.props?.role === 'text-block-widget' &&
    object.components.length === 1
  )
}

/**
 * Путь к выделенному элементу: «Страница › Секция › Текст».
 * chain — сам элемент, затем его предки от ближнего к дальнему.
 */
export function getComponentPath(chain: readonly TreeObject[]): string {
  const labels: string[] = []

  chain.forEach((object, index) => {
    if (
      index > 0 &&
      (PATH_HIDDEN_COMPONENTS.has(object.component) || isAutoWrapper(object))
    ) {
      return
    }

    const parent = chain[index + 1]

    labels.unshift(
      getComponentLabel(object, parent, {
        parentIsRoot: !!parent && chain.length === index + 2,
      })
    )
  })

  if (labels.length > PATH_MAX_SEGMENTS) {
    return ['…', ...labels.slice(-PATH_MAX_SEGMENTS + 1)].join(' › ')
  }

  return labels.join(' › ')
}

const ACCUSATIVE_LABELS: Record<string, string> = {
  Секция: 'секцию',
  Колонка: 'колонку',
  Вопрос: 'вопрос',
  Ответ: 'ответ',
}

/**
 * «Переместить секцию выше»: название в винительном падеже
 */
export function getComponentLabelAccusative(label: string): string {
  return ACCUSATIVE_LABELS[label] ?? 'блок'
}

/**
 * Тексты, с которыми элементы приходят из каталога. Пока текст такой, при входе
 * в правку он выделяется целиком: набранное сразу заменяет заготовку.
 */
const PLACEHOLDER_TEXTS = new Set([
  'Заголовок',
  'Подзаголовок',
  'Напишите здесь текст…',
])

const PLACEHOLDER_PATTERN = /^(Вопрос|Ответ на вопрос) \d+$/

export function isPlaceholderText(text: string | null | undefined): boolean {
  const value = (text ?? '').trim()

  return PLACEHOLDER_TEXTS.has(value) || PLACEHOLDER_PATTERN.test(value)
}
