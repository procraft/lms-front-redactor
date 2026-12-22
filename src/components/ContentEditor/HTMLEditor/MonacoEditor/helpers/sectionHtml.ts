import isEqual from 'lodash/isEqual'
import { isAccordionItem, isAccordionList } from '../../../../../helpers/accordion'
import type { RedactorComponentObject } from '../../../../../RedactorComponent/interfaces'
import { nodeChildsToEditorComponentObjectComponents } from '../../../ContentProxy/hooks/useContentEditable/helpers/nodeToEditorComponentObject'
import { NodeToHtml } from './NodeToHtml'

type Block = Readonly<RedactorComponentObject>

// A widget's rendered markup is not its editable model.
export function hasStructuredContent(object: Block): boolean {
  return (
    String(object.props?.tag) === 'soho-form' ||
    isAccordionList(object) || isAccordionItem(object) ||
    (object.components ?? []).some(child =>
      child.component !== 'HtmlTag' || !!child.id || hasStructuredContent(child)
    )
  )
}

export function sectionHtmlSource(object: Block, element: HTMLElement): string | null {
  if (hasStructuredContent(object)) return null
  if (!object.components?.length) return ''

  return NodeToHtml(element, true)
}

type Nodes = RedactorComponentObject[]
const sameData = (a: Nodes, b: Nodes) =>
  isEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)))

/**
 * DOM can differ from the stored tree: a link button is an anchor, CSS values
 * get normalized, and block names never appear in HTML. Apply inner changes to
 * the original model and reject edits which would discard this information.
 */
function mergeContent(stored: Nodes, before: Nodes, after: Nodes): Nodes {
  if (isEqual(before, after)) return stored
  if (sameData(stored, before)) return after

  const unsafe = new Error('Сохраните структуру блоков и их атрибуты. Можно изменить текст и его разметку.')
  if (stored.length !== before.length || before.length !== after.length) throw unsafe

  return stored.map((node, index) => {
    const from = before[index]
    const to = after[index]
    if (isEqual(from, to)) return node

    if (typeof from.props.text === 'string') {
      if (node.props.text !== from.props.text || typeof to.props.text !== 'string') throw unsafe
      return { ...node, props: { ...node.props, text: to.props.text } }
    }

    if (!isEqual(from.props, to.props)) throw unsafe
    if (node.props.tag !== from.props.tag &&
      !(node.props.tag === 'button' && from.props.tag === 'a')) throw unsafe

    if (typeof node.props.children === 'string') {
      if (from.components.length !== 1 || from.components[0].props.text !== node.props.children ||
          to.components.length !== 1 || typeof to.components[0].props.text !== 'string') throw unsafe
      return { ...node, props: { ...node.props, children: to.components[0].props.text } }
    }

    return {
      ...node,
      components: mergeContent(node.components ?? [], from.components, to.components),
    }
  })
}

export function sectionHtmlChanges(object: Block, source: string, components: Nodes): Nodes {
  if (hasStructuredContent(object) || components.some(child => child.component !== 'HtmlTag' || hasStructuredContent(child))) {
    throw new Error('Измените виджеты и колонки отдельно в редакторе.')
  }
  const template = document.createElement('template')
  template.innerHTML = source
  const before = nodeChildsToEditorComponentObjectComponents(template.content).components ?? []
  return mergeContent(object.components ?? [], before, components)
}
