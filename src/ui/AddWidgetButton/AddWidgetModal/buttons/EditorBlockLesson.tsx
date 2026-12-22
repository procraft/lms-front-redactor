import React, { useMemo } from 'react'
import { CustomBlockButton } from './CustomBlock'
import { AddWidgetButtonButtonProps } from './interfaces'
import { RedactorComponentObject } from '../../../..'
import { PLACEHOLDER_NODE_PROP } from '../../../../helpers/placeholderNode'
import { withSectionBackground, withSectionFrame } from '../../../../helpers/sectionAppearance'
import { createTable } from '../../../../helpers/table'
import { IconQuote, IconRule, IconTable } from './buttonIcons'

type Style = Record<string, string>

/**
 * Просвет задаёт нижний текст: незаполненный посетителю не выводится, и под
 * верхним не остаётся лишнего места
 */
const textBlock = (
  tag: keyof JSX.IntrinsicElements,
  placeholder: string,
  style?: Style,
  text?: string
): RedactorComponentObject => ({
  name: 'HtmlTag',
  component: 'HtmlTag',
  props: { tag: 'div', role: 'text-block-widget' },
  components: [
    {
      name: 'HtmlTag',
      component: 'HtmlTag',
      props: { tag, [PLACEHOLDER_NODE_PROP]: placeholder, ...(style ? { style } : {}) },
      components: text
        ? [{ name: 'HtmlTag', component: 'HtmlTag', props: { text }, components: [] }]
        : [],
    },
  ],
})

/**
 * Плашка — обычная секция с оформлением: фон, рамку и отступы владелец меняет
 * в тех же полях панели, что и у секции страницы
 */
const ruleBlock: RedactorComponentObject = {
  name: 'Правило',
  component: 'Section',
  props: withSectionFrame(withSectionBackground({}, '#eff6ff'), 'stripe'),
  components: [
    textBlock('h3', 'Подзаголовок', { margin: '0' }, 'Правило'),
    textBlock('p', 'Напишите здесь текст…', { fontSize: '16px', fontWeight: '400', margin: '8px 0 0' }),
  ],
}

const quoteBlock: RedactorComponentObject = {
  name: 'Цитата',
  component: 'Section',
  props: withSectionFrame({}, 'stripe'),
  components: [
    textBlock('p', 'Текст цитаты', { fontSize: '20px', fontStyle: 'italic', margin: '0' }),
    textBlock('p', 'Автор, год', { fontSize: '14px', opacity: '0.7', margin: '8px 0 0' }),
  ],
}

const createButton = (
  Icon: React.FC,
  label: string,
  component: RedactorComponentObject
): React.FC<AddWidgetButtonButtonProps> =>
  function LessonBlockButton(props) {
    const title = useMemo(
      () => (
        <>
          <Icon /> {label}
        </>
      ),
      []
    )
    return <CustomBlockButton {...props} title={title} component={component} />
  }

export const EditorBlockRule = createButton(IconRule, 'Правило', ruleBlock)
export const EditorBlockQuote = createButton(IconQuote, 'Цитата', quoteBlock)
export const EditorBlockTable = createButton(IconTable, 'Таблица', createTable())
