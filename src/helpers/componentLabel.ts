import { RedactorComponentObject } from '../RedactorComponent/interfaces'

type TreeObject = Readonly<RedactorComponentObject>

const COMPONENT_LABELS: Record<string, string> = {
  LandingLayout: 'Сайт',
  LayoutRoot: 'Каркас сайта',
  LayoutHeader: 'Шапка — видна на всех страницах',
  LayoutFooter: 'Подвал — виден на всех страницах',
  LayoutBody: 'Содержимое сайта',
  LandingRouter: 'Содержимое страницы',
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
  form: 'Форма',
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
}

/**
 * Название компонента для владельца сайта: без имён компонентов и тегов
 */
export function getComponentLabel(
  object: TreeObject,
  parent?: TreeObject
): string {
  if (object.component === 'Section') {
    return parent?.component === 'Section' ? 'Колонка' : 'Секция'
  }

  if (object.component !== 'HtmlTag') {
    return COMPONENT_LABELS[object.component] ?? 'Блок'
  }

  const { role, tag } = object.props ?? {}

  if (typeof role === 'string' && ROLE_LABELS[role]) {
    return ROLE_LABELS[role]
  }

  if (typeof tag !== 'string') {
    return 'Текст'
  }

  return TAG_LABELS[tag.toLowerCase()] ?? 'Блок'
}
