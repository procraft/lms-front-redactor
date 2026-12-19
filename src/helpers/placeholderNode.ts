/**
 * Подсказка пустого текста из каталога («Напишите здесь текст…»). Это не
 * текст узла: в правке её показывает CSS (`:empty::before`), посетитель её не
 * видит, а пустой узел с ней не получает вовсе.
 */
export const PLACEHOLDER_NODE_PROP = 'data-lms-placeholder'

type NodeLike =
  | {
      props?: Record<string, unknown> | null
      components?: readonly NodeLike[] | null
    }
  | null
  | undefined

/**
 * Узел без текста: нет детей или только текстовые узлы из пробелов
 */
function hasNoContent(object: NodeLike): boolean {
  return (object?.components ?? []).every(
    (child) =>
      !child?.props?.tag &&
      !(child?.components ?? []).length &&
      !String(child?.props?.text ?? '').trim()
  )
}

/**
 * Узел-заготовка, в который владелец так ничего и не написал: посетителю его
 * не выводим, чтобы пустой абзац или заголовок не добавлял отступов
 */
export function isEmptyPlaceholderNode(object: NodeLike): boolean {
  return !!object?.props?.[PLACEHOLDER_NODE_PROP] && hasNoContent(object)
}
