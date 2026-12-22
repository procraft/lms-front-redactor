import { normalizeStyleProp } from '../components/HtmlTag/helpers'
import { RedactorComponentObject } from '../RedactorComponent/interfaces'

type TreeObject = RedactorComponentObject

/**
 * Текстовые теги, в которых браузер не допускает блоков: `<ul>` внутри `<p>`
 * HTML-парсер закрывает абзац раньше, и разметка посетителя расходится с
 * деревом React (предупреждение гидратации)
 */
const PARAGRAPH_TAGS = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'])

const LIST_TAGS = new Set(['ul', 'ol'])

/**
 * Строки, которые браузер оборачивает в `div`/`p` внутри редактируемого
 * абзаца: становятся отдельными абзацами с тем же оформлением
 */
const LINE_TAGS = new Set(['div', 'p'])

const BLOCK_TAGS = new Set([
  ...LIST_TAGS,
  ...LINE_TAGS,
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'table',
  'blockquote',
  'pre',
  'section',
  'hr',
])

function getTag(object: TreeObject): string | undefined {
  const tag = object.props?.tag

  return typeof tag === 'string' ? tag.toLowerCase() : undefined
}

export function isParagraphNode(object: TreeObject): boolean {
  return object.component === 'HtmlTag' && PARAGRAPH_TAGS.has(getTag(object) ?? '')
}

function isBlockNode(object: TreeObject): boolean {
  return object.component === 'HtmlTag' && BLOCK_TAGS.has(getTag(object) ?? '')
}

/**
 * Пустой остаток строки: пробелы и переводы строк
 */
function isBlankInline(components: TreeObject[]): boolean {
  return components.every((node) => {
    const tag = getTag(node)

    if (tag === 'br') {
      return true
    }

    if (!tag && node.component === 'HtmlTag') {
      return !String(node.props?.text ?? '').trim()
    }

    return false
  })
}

function paragraphCopy(host: TreeObject, components: TreeObject[]): TreeObject {
  const copy = { ...host, props: { ...host.props }, components }

  delete copy.id

  return copy
}

// Enter and paste may introduce div/p/list nodes inside a question. A list
// requires exactly one title followed by exactly one answer. Keep line breaks
// inline so an edit cannot create extra spoiler-title or spoiler-content nodes.
function questionLines(components: TreeObject[]): TreeObject[] {
  const lines: TreeObject[] = []
  let previousBlock = false
  for (const part of components) {
    const block = isBlockNode(part) || getTag(part) === 'li'
    if ((block || previousBlock) && lines.length && getTag(lines[lines.length - 1]) !== 'br') {
      lines.push({ name: 'HtmlTag', component: 'HtmlTag', props: { tag: 'br' }, components: [] })
    }
    if (block) lines.push(...questionLines(part.components ?? []))
    else lines.push(part)
    previousBlock = block
  }
  return lines
}

/**
 * Новое содержимое абзаца после правки текста. Если в нём появились блоки
 * (список из тулбара, строки-div), абзац разбивается: строчное содержимое до
 * и после блока остаётся абзацами с тем же тегом и оформлением (после заголовка —
 * обычным текстом, см. lineHosts), список встаёт
 * между ними на том же уровне. null — блоков нет, абзац сохраняется как есть.
 *
 * Абзац, целиком ставший списком, заменяется списком. Якорь (props.id)
 * остаётся только у первой части: иначе на странице было бы два одинаковых id.
 */
export function splitParagraphByBlocks(
  host: TreeObject,
  components: TreeObject[]
): TreeObject[] | null {
  if (!isParagraphNode(host) || !components.some(isBlockNode)) {
    return null
  }

  if (host.props.role === 'spoiler-title' || host.props.role === 'spoiler-content') {
    return [paragraphCopy(host, questionLines(components))]
  }

  const { id: anchor, ...props } = host.props
  const parts = splitLines(lineHosts({ ...host, props }), components)

  if (anchor && parts.length && !parts[0].props.id) {
    parts[0] = { ...parts[0], props: { ...parts[0].props, id: anchor } }
  }

  return parts
}

/**
 * Оформление очередной строки. После заголовка идёт обычный текст, как в Word:
 * тег заголовка остаётся только у первой строки, выравнивание — у всех.
 */
function lineHosts(host: TreeObject): () => TreeObject {
  if (!/^h[1-6]$/.test(getTag(host) ?? '')) return () => host

  let first = true

  return () => {
    if (first) {
      first = false
      return host
    }

    const { textAlign } = (normalizeStyleProp(host.props.style) ?? {}) as React.CSSProperties

    return {
      name: 'HtmlTag',
      component: 'HtmlTag',
      props: {
        tag: 'p',
        style: {
          fontSize: '16px',
          fontWeight: '400',
          ...(textAlign ? { textAlign } : {}),
        },
      },
      components: [],
    }
  }
}

function splitLines(nextHost: () => TreeObject, components: TreeObject[]): TreeObject[] {
  const result: TreeObject[] = []
  let inline: TreeObject[] = []

  const flushInline = () => {
    if (inline.length && !isBlankInline(inline)) {
      result.push(paragraphCopy(nextHost(), inline))
    }

    inline = []
  }

  for (const node of components) {
    if (!isBlockNode(node)) {
      inline.push(node)
      continue
    }

    flushInline()

    const tag = getTag(node) ?? ''

    if (LINE_TAGS.has(tag)) {
      /**
       * Строка-div может сама содержать список
       */
      result.push(...splitLines(nextHost, node.components ?? []))
      continue
    }

    result.push(node)
  }

  flushInline()

  return result
}
