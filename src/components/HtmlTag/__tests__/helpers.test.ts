import { isValidTagName, normalizeStyleProp } from '../helpers'

describe('isValidTagName', () => {
  it('accepts html and svg tag names', () => {
    expect(isValidTagName('div')).toBe(true)
    expect(isValidTagName('my-widget')).toBe(true)
    expect(isValidTagName('linearGradient')).toBe(true)
  })

  it('rejects names React can not create', () => {
    expect(isValidTagName('div class="a"')).toBe(false)
    expect(isValidTagName('<div>')).toBe(false)
    expect(isValidTagName('1div')).toBe(false)
    expect(isValidTagName('')).toBe(false)
    expect(isValidTagName(42)).toBe(false)
  })
})

describe('normalizeStyleProp', () => {
  it('parses a css string into a React style object', () => {
    expect(
      normalizeStyleProp(
        'color: red; background-image: url(http://a/b.png); -webkit-transform: none; --gap: 4px;;bad'
      )
    ).toEqual({
      color: 'red',
      backgroundImage: 'url(http://a/b.png)',
      WebkitTransform: 'none',
      '--gap': '4px',
    })
  })

  it('keeps objects and drops other values', () => {
    const style = { color: 'red' }
    expect(normalizeStyleProp(style)).toBe(style)
    expect(normalizeStyleProp(5)).toBeUndefined()
    expect(normalizeStyleProp(['a'])).toBeUndefined()
    expect(normalizeStyleProp(null)).toBeUndefined()
  })
})
