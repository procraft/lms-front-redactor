import { getLinkTargetAttributes, isSameTabLink } from '../linkTarget'

const origin = 'https://school.example'

describe('isSameTabLink', () => {
  it('keeps site pages, anchors, phone and mail in the same tab', () => {
    for (const href of [
      '/about',
      '#prices',
      'about',
      'tel:+70000000000',
      'mailto:a@b.c',
      'https://school.example/about',
      '',
    ]) {
      expect(isSameTabLink(href, origin)).toBe(true)
    }
  })

  it('treats other sites as external', () => {
    for (const href of [
      'https://example.org/',
      'http://school.example/about',
      '//example.org/a',
    ]) {
      expect(isSameTabLink(href, origin)).toBe(false)
    }
  })

  it('treats an absolute link as external when the origin is unknown', () => {
    expect(isSameTabLink('https://school.example/about')).toBe(false)
  })
})

describe('getLinkTargetAttributes', () => {
  it('opens an external link in a new tab with noopener', () => {
    expect(getLinkTargetAttributes('https://example.org/', origin)).toEqual({
      target: '_blank',
      rel: 'noopener',
    })
  })

  it('leaves an internal link without target and rel', () => {
    expect(getLinkTargetAttributes('/about', origin)).toEqual({
      target: null,
      rel: null,
    })
  })
})
