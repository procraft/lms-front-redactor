import type { RedactorComponentObject } from '../RedactorComponent/interfaces'
import { CATALOG_VIDEO_PROP } from './emptyVideo'
import { normalizeStyleProp } from '../components/HtmlTag/helpers'

type Block = Readonly<RedactorComponentObject>

export type VideoLink = { kind: 'player'; src: string } | { kind: 'file'; src: string }

const FILE = /\.(mp4|m4v|webm|mov|ogv)$/i
/** Проигрыватель из каталога в правке стоит в обёртке: сам он забрал бы клики себе */
const PLAYER_FRAME_PROP = 'data-lms-video-frame'

const player = (src: string, query: Record<string, string | null | undefined> = {}): VideoLink => {
  const url = new URL(src)
  Object.entries(query).forEach(([name, value]) => value && url.searchParams.set(name, value))
  return { kind: 'player', src: url.toString() }
}

/** «90», «90s», «1m30s» → секунды */
function toSeconds(time: string | null): string | undefined {
  const match = time && /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(time)
  const seconds = match ? +(match[1] ?? 0) * 3600 + +(match[2] ?? 0) * 60 + +(match[3] ?? 0) : 0
  return seconds ? String(seconds) : undefined
}

/**
 * Что показать по ссылке, которую вставил владелец: страница ролика, адрес
 * проигрывателя, код вставки <iframe> или файл. null — ссылка не подходит.
 */
export function parseVideoLink(value: string): VideoLink | null {
  const text = value.trim()
  const source = /<iframe[^>]*\ssrc=["']?([^"'\s>]+)/i.exec(text)?.[1].replace(/&amp;/g, '&') ?? text
  let url: URL

  try {
    url = new URL(/^\/\//.test(source) ? `https:${source}` : /^[a-z]+:/i.test(source) ? source : `https://${source}`)
  } catch {
    return null
  }

  if (!/^https?:$/.test(url.protocol)) return null

  const host = url.hostname.replace(/^(www|m|music)\./, '')
  const { pathname: path, searchParams: query } = url

  switch (host) {
    case 'youtu.be':
    case 'youtube.com':
    case 'youtube-nocookie.com': {
      const id =
        host === 'youtu.be' ? path.split('/')[1] : query.get('v') ?? /^\/(?:embed|shorts|live|v)\/([^/]+)/.exec(path)?.[1]
      const start = toSeconds(query.get('t') ?? query.get('start'))
      // videoseries — плейлист, а не ролик
      return id && id !== 'videoseries' && /^[\w-]{11}$/.test(id) ? player(`https://www.youtube-nocookie.com/embed/${id}`, { start }) : null
    }

    case 'rutube.ru': {
      const id = /^\/(?:video(?:\/private)?|play\/embed|shorts)\/([\da-z]+)/i.exec(path)?.[1]
      return id ? player(`https://rutube.ru/play/embed/${id}/`, { p: query.get('p') }) : null
    }

    case 'vk.com':
    case 'vk.ru':
    case 'vkvideo.ru': {
      const [, owner, id] =
        /(?:video|clip)(-?\d+)_(\d+)/.exec(`${path} ${query.get('z') ?? ''}`) ??
        (path === '/video_ext.php' ? ['', query.get('oid'), query.get('id')] : [])
      return owner && id
        ? player('https://vkvideo.ru/video_ext.php', { oid: owner, id, hash: query.get('hash'), hd: '2' })
        : null
    }

    case 'vimeo.com':
    case 'player.vimeo.com': {
      const [, id, hash] = /^\/(?!showcase\/|album\/)(?:.*\/)?(\d+)(?:\/([\da-f]+))?\/?$/.exec(path) ?? []
      return id ? player(`https://player.vimeo.com/video/${id}`, { h: hash ?? query.get('h') }) : null
    }

    case 'kinescope.io': {
      const id = /^\/(?:embed\/)?([\w-]{8,})\/?$/.exec(path)?.[1]
      return id ? player(`https://kinescope.io/embed/${id}`) : null
    }

    default:
      return url.protocol === 'https:' && FILE.test(path) ? { kind: 'file', src: url.toString() } : null
  }
}

/** Видео по ссылке: проигрыватель, который поставил редактор, а не чужой iframe сайта */
export const isVideoPlayerNode = (object: Block | null | undefined): boolean =>
  object?.component === 'HtmlTag' && object.props?.tag === 'iframe' && !!object.props[CATALOG_VIDEO_PROP]

/** Ссылка в том виде, в каком её вставил владелец */
export function getVideoLink(object: Block): string {
  if (isVideoPlayerNode(object)) return object.props[CATALOG_VIDEO_PROP]
  return object.props.src ?? object.components.find(({ props }) => props.src)?.props.src ?? ''
}

/** Свои className и размеры остаются, остальное у файла и проигрывателя разное */
const sharedProps = ({ props }: Block) => ({
  ...(props.className ? { className: props.className } : null),
  ...(props.class ? { class: props.class } : null),
  ...(props.id ? { id: props.id } : null),
})

function withFile(node: Block, src: string | null): Partial<RedactorComponentObject> {
  const components: RedactorComponentObject[] = src
    ? [{ name: 'HtmlTag', component: 'HtmlTag', props: { tag: 'source', src }, components: [] }]
    : []

  if (!isVideoPlayerNode(node)) {
    if (!node.props.src && !node.props['data-src']) return { components }

    // Собственный src важнее source: со старым адресом новый файл не заиграет
    const props = { ...node.props }
    delete props.src
    delete props['data-src']
    return { props, components }
  }

  const style = { ...normalizeStyleProp(node.props.style) }
  delete style.aspectRatio
  delete style.border

  return {
    props: { ...sharedProps(node), tag: 'video', style, controls: true, [CATALOG_VIDEO_PROP]: 'true' },
    components,
  }
}

/** Правка узла: файл вместо прежнего видео */
export const setVideoFile = (src: string) => (node: Block) => withFile(node, src)

/** Правка узла по ссылке. Пустая ссылка возвращает заглушку «Видео не выбрано» */
export const setVideoLink = (link: string, video: VideoLink | null) => (node: Block): Partial<RedactorComponentObject> =>
  video?.kind === 'player'
    ? {
        props: {
          ...sharedProps(node),
          tag: 'iframe',
          src: video.src,
          title: 'Видео',
          loading: 'lazy',
          allow: 'fullscreen; picture-in-picture; encrypted-media',
          allowFullScreen: true,
          // Без адреса страницы YouTube отказывается показывать ролик
          referrerPolicy: 'strict-origin-when-cross-origin',
          style: { width: '100%', aspectRatio: '16 / 9', ...normalizeStyleProp(node.props.style), border: 0 },
          [CATALOG_VIDEO_PROP]: link.trim(),
        },
        components: [],
      }
    : withFile(node, video?.src ?? null)

export const PLAYER_FRAME_PROPS = { [PLAYER_FRAME_PROP]: '' }

/**
 * iframe из обёртки, в которой он стоит в правке. Размеры и класс задаёт
 * обёртка. null — это не обёртка проигрывателя.
 */
export function unwrapPlayer(node: Node): HTMLElement | null {
  const iframe =
    node instanceof HTMLElement && node.hasAttribute(PLAYER_FRAME_PROP) ? node.querySelector('iframe') : null
  if (!iframe) return null

  const clone = iframe.cloneNode() as HTMLElement
  clone.removeAttribute('tabindex')
  for (const name of ['style', 'class']) {
    const value = (node as HTMLElement).getAttribute(name)
    if (value) clone.setAttribute(name, value)
    else clone.removeAttribute(name)
  }

  return clone
}
