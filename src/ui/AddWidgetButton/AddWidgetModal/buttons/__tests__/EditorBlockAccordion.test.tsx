/**
 * @jest-environment jsdom
 */
import React from 'react'
import { render } from '@testing-library/react'
import type { RedactorComponentObject } from '../../../../..'

let captured: RedactorComponentObject | null = null

jest.mock('../CustomBlock', () => ({
  CustomBlockButton: (props: { component: RedactorComponentObject }) => {
    captured = props.component
    return null
  },
}))

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { EditorBlockAccordionButton } = require('../EditorBlockAccordion')

const collect = (
  object: RedactorComponentObject,
  out: RedactorComponentObject[] = []
): RedactorComponentObject[] => {
  out.push(object)
  ;(object.components ?? []).forEach((n) => collect(n, out))
  return out
}

const textOf = (tag: string) =>
  collect(captured as RedactorComponentObject).find((n) => n.props?.tag === tag)
    ?.props?.text as string

describe('EditorBlockAccordion', () => {
  beforeAll(() => {
    render(<EditorBlockAccordionButton />)
  })

  it('uses only lms-accordion classes, never the old spoiler ones', () => {
    const classes = collect(captured as RedactorComponentObject)
      .map((n) => n.props?.class)
      .filter(Boolean)

    expect(classes.length).toBeGreaterThan(0)
    classes.forEach((name) => expect(name).toMatch(/^lms-accordion/))
    expect(textOf('style')).not.toMatch(/\.(accordion|spoiler)/)
  })

  it('the script toggles its own titles and ignores old jQuery blocks', () => {
    document.body.innerHTML = `
      <div class="accordion"><p class="spoiler-title">Старый</p></div>
      <div class="lms-accordion"><p class="lms-accordion__title">Новый</p></div>
    `
    // eslint-disable-next-line no-new-func
    new Function(textOf('script'))()

    const old = document.querySelector('.spoiler-title') as HTMLElement
    const own = document.querySelector('.lms-accordion__title') as HTMLElement

    old.click()
    own.click()

    expect(old.classList.contains('active')).toBe(false)
    expect(own.classList.contains('active')).toBe(true)
  })
})
