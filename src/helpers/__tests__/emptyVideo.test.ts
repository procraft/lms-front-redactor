import { nodeToEditorComponentObject } from '../../components/ContentEditor/ContentProxy/hooks/useContentEditable/helpers/nodeToEditorComponentObject'
import { CATALOG_VIDEO_PROP, EMPTY_VIDEO_PROPS, isEmptyVideoNode } from '../emptyVideo'

const video = (props: Record<string, unknown> = {}, components: unknown[] = [], id?: string) =>
  ({ id, name: 'HtmlTag', component: 'HtmlTag', props: { tag: 'video', ...props }, components } as never)
const source = (props: Record<string, unknown> = {}) =>
  ({ name: 'HtmlTag', component: 'HtmlTag', props: { tag: 'source', ...props }, components: [] })
const catalog = { [CATALOG_VIDEO_PROP]: 'true', controls: true }

it('recognizes a catalog video without a file', () => {
  expect(isEmptyVideoNode(video(catalog))).toBe(true)
  expect(isEmptyVideoNode(video(catalog, [source(), null]))).toBe(true)
})

it('keeps a video with a file, saved blocks and videos from the site HTML', () => {
  expect(isEmptyVideoNode(video({ ...catalog, src: '/a.mp4' }))).toBe(false)
  expect(isEmptyVideoNode(video(catalog, [source({ src: '/a.mp4' })]))).toBe(false)
  expect(isEmptyVideoNode(video(catalog, [source({ 'data-src': '/a.mp4' })]))).toBe(false)
  expect(isEmptyVideoNode(video(catalog, [], 'saved'))).toBe(false)
  expect(isEmptyVideoNode(video({ autoPlay: true }))).toBe(false)
  expect(isEmptyVideoNode(null)).toBe(false)
})

it('does not save the canvas look when the text around the video is edited', () => {
  const element = document.createElement('video')
  element.setAttribute(CATALOG_VIDEO_PROP, 'true')
  Object.entries(EMPTY_VIDEO_PROPS).forEach(([name, value]) => element.setAttribute(name, value))
  expect(nodeToEditorComponentObject(element)?.props).toEqual({ ...catalog, tag: 'video' })
})
