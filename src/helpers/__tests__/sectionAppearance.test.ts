import {
  getSectionBackground,
  getSectionFrame,
  getSectionPadding,
  isDarkColor,
  SECTION_BOX_PROP,
  withSectionBackground,
  withSectionFrame,
  withSectionPadding,
} from '../sectionAppearance'

describe('оформление секции', () => {
  it('фон даёт поля, скругление и просвет; снятие возвращает исходные props', () => {
    const props = withSectionBackground({ id: 'a' }, '#eff6ff')
    expect(props.style).toMatchObject({ backgroundColor: '#eff6ff', borderRadius: '12px', marginTop: '16px' })
    expect(props[SECTION_BOX_PROP]).toBe('true')
    expect(getSectionPadding(props)).toBe('medium')
    expect(withSectionPadding(withSectionBackground(props, ''), 'none')).toEqual({ id: 'a' })
  })

  it('колонка не получает внешних отступов', () => {
    expect(withSectionBackground({}, '#eff6ff', false).style).not.toHaveProperty('marginTop')
  })

  it('раскладка и чужие стили сохраняются', () => {
    const style = { display: 'grid', gridTemplateColumns: 'repeat(2, 6fr)', marginTop: '40px' }
    const props = withSectionFrame(withSectionBackground({ style }, '#1e293b'), 'border')
    expect(props.style).toMatchObject(style)
    expect(withSectionBackground(withSectionFrame(props, 'none'), '').style).toMatchObject(style)
  })

  it('на тёмном фоне текст светлый, на светлом — тёмный, без фона свой', () => {
    const dark = withSectionBackground({}, '#1e293b')
    expect(dark.style).toMatchObject({ color: '#ffffff' })
    expect(withSectionBackground(dark, '#eff6ff').style).toMatchObject({ color: '#1e293b' })
    expect(withSectionBackground(dark, '').style ?? {}).not.toHaveProperty('color')
    expect(withSectionBackground({ style: { color: 'red' } }, '').style).toEqual({ color: 'red' })
    expect(isDarkColor('#fefce8')).toBe(false)
  })

  it('рамка берёт цвет фона и меняется вместе с ним', () => {
    const props = withSectionFrame(withSectionBackground({}, '#ecfdf5'), 'stripe')
    expect(props.style).toMatchObject({ borderLeft: '4px solid #059669' })
    expect(withSectionBackground(props, '#fef2f2').style).toMatchObject({ borderLeft: '4px solid #dc2626' })
    expect(getSectionFrame(withSectionFrame(props, 'none'))).toBe('none')
  })

  it('одна полоса без фона не скругляется', () => {
    const props = withSectionFrame({}, 'stripe')
    expect(props.style).not.toHaveProperty('borderRadius')
    expect(withSectionBackground(props, '#eff6ff').style).toMatchObject({ borderRadius: '12px' })
  })

  it('чужие фон, рамка и отступы не выдаются за варианты палитры', () => {
    const props = { style: { background: 'linear-gradient(red, blue)', borderTop: '1px solid', padding: '7px' } }
    expect(getSectionBackground(props)).toBe('linear-gradient(red, blue)')
    expect(getSectionFrame(props)).toBeNull()
    expect(getSectionPadding(props)).toBeNull()
  })
})

it('сохраняет стиль, записанный строкой', () => {
  const props = { style: 'color: red; max-width: 600px' } as never
  expect(withSectionFrame(props, 'border').style).toMatchObject({ color: 'red', maxWidth: '600px' })
})

it('не трогает рамку, цвет текста и внешние отступы, заданные вручную', () => {
  const blue = (style: Record<string, unknown>) => withSectionBackground({ style }, '#eff6ff').style
  expect(getSectionFrame({ style: { border: 'none' } })).toBe('none')
  expect(blue({ border: '0' })).toMatchObject({ border: '0' })
  expect(getSectionFrame({ style: { border: '3px dashed red' } })).toBeNull()
  expect(blue({ border: '3px dashed red' })).toMatchObject({ border: '3px dashed red' })
  expect(blue({ color: 'red' })).toMatchObject({ color: 'red' })
  expect(blue({ margin: '40px auto' })).not.toHaveProperty('marginTop')
})

it('фоновая картинка не выглядит как «Без фона»', () => {
  expect(getSectionBackground({ style: { backgroundImage: 'url(/a.jpg)' } })).toBe('url(/a.jpg)')
  expect(getSectionBackground({ style: { background: 'transparent url(/a.jpg)' } })).toContain('url')
  const framed = { style: { border: '3px dashed red' } }
  expect(withSectionBackground(framed, '')).toBe(framed)
  expect(getSectionBackground({ style: { backgroundImage: 'none', backgroundColor: 'transparent' } })).toBe('')
})
