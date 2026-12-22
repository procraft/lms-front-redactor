import { RedactorComponentObject } from '../../RedactorComponent/interfaces'
import {
  getSectionMobileLayout,
  SECTION_MOBILE_PROP,
  withNewSectionMobileLayout,
  withSectionMobileLayout,
} from '../sectionLayout'
import { SECTION_LAYOUTS } from '../../hooks/useRedactorComponentInit/RedactorComponentWrapper/AddBlockModal2/layouts'

function grid(
  gridTemplateColumns: string | undefined,
  extra: Record<string, unknown> = {}
): RedactorComponentObject {
  return {
    name: 'Section',
    component: 'Section',
    props: {
      ...(gridTemplateColumns ? { style: { display: 'grid', gridTemplateColumns } } : {}),
      ...extra,
    },
    components: [],
  }
}

describe('section mobile layout', () => {
  it('без атрибута повторяет прежнее правило CSS', () => {
    expect(getSectionMobileLayout(grid('repeat(3, 4fr)'))).toBe('stack')
    expect(getSectionMobileLayout(grid('repeat(4, 3fr)'))).toBe('stack')
    expect(getSectionMobileLayout(grid('repeat(2, 6fr)'))).toBe('row')
    expect(getSectionMobileLayout(grid('2fr 8fr 2fr'))).toBe('row')
    expect(getSectionMobileLayout(grid(undefined))).toBe('row')
  })

  it('старая div-сетка без атрибута стоит рядом: правило SectionStyled на неё не действует', () => {
    const legacy = { ...grid('repeat(3, 4fr)'), component: 'HtmlTag', name: 'HtmlTag' }
    legacy.props = { ...legacy.props, tag: 'div' }

    expect(getSectionMobileLayout(legacy)).toBe('row')
    expect(getSectionMobileLayout({ ...legacy, props: { ...legacy.props, [SECTION_MOBILE_PROP]: 'stack' } })).toBe('stack')
  })

  it('атрибут перекрывает число колонок', () => {
    expect(getSectionMobileLayout(grid('repeat(2, 6fr)', { [SECTION_MOBILE_PROP]: 'stack' }))).toBe('stack')
    expect(getSectionMobileLayout(grid('repeat(4, 3fr)', { [SECTION_MOBILE_PROP]: 'row' }))).toBe('row')
    expect(getSectionMobileLayout(grid('repeat(3, 4fr)', { [SECTION_MOBILE_PROP]: 'junk' }))).toBe('stack')
  })

  it('withSectionMobileLayout сохраняет остальные props', () => {
    const section = grid('repeat(2, 6fr)', { id: 'about' })
    const props = withSectionMobileLayout(section.props, 'row')

    expect(props).toEqual({ ...section.props, [SECTION_MOBILE_PROP]: 'row' })
    expect(section.props[SECTION_MOBILE_PROP]).toBeUndefined()
  })

  it('новая секция с колонками получает stack, без сетки остаётся как есть', () => {
    const plain = grid(undefined)

    expect(withNewSectionMobileLayout(plain)).toBe(plain)
    expect(withNewSectionMobileLayout(grid('repeat(2, 6fr)')).props[SECTION_MOBILE_PROP]).toBe('stack')
  })

  it('все раскладки каталога с колонками ставятся в столбик', () => {
    SECTION_LAYOUTS.forEach(({ title, component }) => {
      const hasGrid = typeof component.props.style?.gridTemplateColumns === 'string'

      expect([title, component.props[SECTION_MOBILE_PROP]]).toEqual([
        title,
        hasGrid ? 'stack' : undefined,
      ])
      component.components.forEach((column) =>
        expect(column.props[SECTION_MOBILE_PROP]).toBeUndefined()
      )
    })
  })
})
