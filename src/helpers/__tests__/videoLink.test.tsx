import React from 'react'
import { render } from '@testing-library/react'
import { HtmlTag } from '../../components/HtmlTag'
import { NodeToHtml } from '../../components/ContentEditor/HTMLEditor/MonacoEditor/helpers/NodeToHtml'
import { nodeToEditorComponentObject } from '../../components/ContentEditor/ContentProxy/hooks/useContentEditable/helpers/nodeToEditorComponentObject'
import type { RedactorComponentObject } from '../../RedactorComponent/interfaces'
import { getComponentKind, getComponentLabel } from '../componentLabel'
import { CATALOG_VIDEO_PROP, isEmptyVideoNode } from '../emptyVideo'
import { getVideoLink, isVideoPlayerNode, parseVideoLink, setVideoFile, setVideoLink } from '../videoLink'

const yt = 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'

it.each([
  ['https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=x', yt],
  ['https://youtu.be/dQw4w9WgXcQ?si=abc&t=1m30s', `${yt}?start=90`],
  ['youtube.com/shorts/dQw4w9WgXcQ', yt],
  ['<iframe width="560" src="https://www.youtube.com/embed/dQw4w9WgXcQ?start=5&amp;x=1" title="a"></iframe>', `${yt}?start=5`],
  ['https://rutube.ru/video/0123456789abcdef0123456789abcdef/', 'https://rutube.ru/play/embed/0123456789abcdef0123456789abcdef/'],
  ['https://rutube.ru/video/private/0123456789abcdef/?p=Ab-1', 'https://rutube.ru/play/embed/0123456789abcdef/?p=Ab-1'],
  ['https://vk.com/video-123_456', 'https://vkvideo.ru/video_ext.php?oid=-123&id=456&hd=2'],
  ['https://vk.com/school?z=video-123_456%2Fpl_-123', 'https://vkvideo.ru/video_ext.php?oid=-123&id=456&hd=2'],
  ['https://vkvideo.ru/playlist/-1_2/video-123_456', 'https://vkvideo.ru/video_ext.php?oid=-123&id=456&hd=2'],
  ['https://vk.com/video_ext.php?oid=-123&id=456&hash=ab', 'https://vkvideo.ru/video_ext.php?oid=-123&id=456&hash=ab&hd=2'],
  ['https://vimeo.com/76979871/ab12cd', 'https://player.vimeo.com/video/76979871?h=ab12cd'],
  ['https://player.vimeo.com/video/76979871?h=ab', 'https://player.vimeo.com/video/76979871?h=ab'],
  ['https://vimeo.com/channels/staffpicks/76979871', 'https://player.vimeo.com/video/76979871'],
  ['https://youtu.be/dQw4w9WgXcQ/', yt],
  ['<iframe src=https://www.youtube.com/embed/dQw4w9WgXcQ></iframe>', yt],
  ['https://kinescope.io/202660000', 'https://kinescope.io/embed/202660000'],
])('opens the player for %s', (link, src) => expect(parseVideoLink(link)).toEqual({ kind: 'player', src }))

it('takes a direct file link', () => {
  expect(parseVideoLink('https://cdn.example.com/a/lesson.MP4?x=1')).toEqual({
    kind: 'file',
    src: 'https://cdn.example.com/a/lesson.MP4?x=1',
  })
})

it.each([
  '',
  'просто текст',
  'https://example.com/page',
  'http://example.com/a.mp4',
  'https://www.youtube.com/@school',
  'https://youtu.be/short',
  'https://www.youtube.com/embed/videoseries?list=PL1',
  'https://vimeo.com/showcase/123456',
  'https://evil.com/youtube.com/watch?v=dQw4w9WgXcQ',
  'javascript:alert(1)//a.mp4',
])('refuses «%s»', (link) => expect(parseVideoLink(link)).toBeNull())

const empty: RedactorComponentObject = {
  name: 'HtmlTag',
  component: 'HtmlTag',
  props: { tag: 'video', style: { width: '50%' }, controls: true, className: 'mine', [CATALOG_VIDEO_PROP]: 'true' },
  components: [],
}
const link = 'https://youtu.be/dQw4w9WgXcQ'
const linked: RedactorComponentObject = { ...empty, ...setVideoLink(link, parseVideoLink(link))(empty) }

it('switches between a link, a file and an empty video', () => {
  expect(isVideoPlayerNode(linked)).toBe(true)
  expect(getVideoLink(linked)).toBe(link)
  expect(linked.props).toMatchObject({ tag: 'iframe', src: yt, className: 'mine', style: { width: '50%' } })
  expect(linked.props.controls).toBeUndefined()
  expect([getComponentKind(linked), getComponentLabel(linked)]).toEqual(['video', 'Видео'])

  const file = { ...linked, ...setVideoFile('https://a.ru/1.mp4')(linked) }
  expect(file.props).toEqual(empty.props)
  expect(getVideoLink(file)).toBe('https://a.ru/1.mp4')

  const cleared = { ...linked, ...setVideoLink('', null)(linked) }
  expect(cleared.props).toEqual(empty.props)
  expect(isEmptyVideoNode(cleared)).toBe(true)
})

it('replaces the own address of an old video', () => {
  const old: RedactorComponentObject = { ...empty, props: { tag: 'video', src: '/old.mp4', id: 'intro' } }
  const file = { ...old, ...setVideoFile('/new.mp4')(old) }

  expect(file.props).toEqual({ tag: 'video', id: 'intro' })
  expect(getVideoLink(file)).toBe('/new.mp4')
})

it('leaves an iframe from the site HTML alone', () => {
  const foreign: RedactorComponentObject = { ...empty, props: { tag: 'iframe', src: yt } }
  expect(isVideoPlayerNode(foreign)).toBe(false)
  expect(getComponentLabel(foreign)).toBe('Вставка')
})

it('keeps the player data in text editing and the HTML code window', () => {
  const { container } = render(
    // @ts-expect-error Дерево редактора здесь не нужно
    <HtmlTag object={linked} updateObject={jest.fn()} inEditMode />
  )
  const frame = container.querySelector('iframe')?.parentElement as HTMLElement

  expect(frame.tagName).toBe('DIV')

  const { props: edited } = nodeToEditorComponentObject(frame.cloneNode(true) as ChildNode) ?? empty
  const host = document.createElement('div')
  host.innerHTML = NodeToHtml(frame)
  expect(host.children).toHaveLength(1)
  const { props: coded } = nodeToEditorComponentObject(host.firstChild as ChildNode) ?? empty

  for (const result of [edited, coded]) {
    expect(result).toMatchObject({
      tag: 'iframe',
      src: yt,
      className: 'mine',
      allow: linked.props.allow,
      allowFullScreen: true,
      referrerPolicy: linked.props.referrerPolicy,
      [CATALOG_VIDEO_PROP]: link,
    })
    expect(result.style).toMatchObject({ width: '50%' })
    expect(result).not.toHaveProperty('data-lms-video-frame')
    expect(result).not.toHaveProperty('tabIndex')
  }
})
