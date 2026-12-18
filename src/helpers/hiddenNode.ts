/**
 * Признак «Скрыть» редактора v2. Узел с ним посетитель не получает совсем.
 *
 * Это не HTML-атрибут `hidden`: разбор HTML кладёт его в `props.hidden`, и на
 * сайтах есть такие узлы, которые скрипты показывают через `el.hidden = false`.
 * Узел с обычным `hidden` выводится как раньше.
 */
export const HIDDEN_NODE_PROP = 'data-lms-hidden'

type NodeWithProps = { props?: Record<string, unknown> | null } | null | undefined

export function isHiddenNode(object: NodeWithProps): boolean {
  return !!object?.props?.[HIDDEN_NODE_PROP]
}
