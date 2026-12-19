import React, { useEffect, useRef } from 'react'
import styled from 'styled-components'
import { RedactorComponentProps } from '../../../RedactorComponent/interfaces'
import { appendAccordionItem } from '../../../helpers/accordion'
import { requestSelectObject } from '../../../FrontEditor/Context'
import { EDITOR_ONLY_ATTRIBUTE } from '../../../styles'

const AccordionAddItemStyled = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-sizing: border-box;
  width: 100%;
  margin: 12px 0 0;
  padding: 8px;
  border: 1px dashed #93c5fd;
  border-radius: 6px;
  background: rgba(239, 246, 255, 0.85);
  color: #1d4ed8;
  font: 500 14px/1.3 'Inter', sans-serif;
  text-transform: none;
  letter-spacing: normal;
  cursor: pointer;

  > span {
    font-size: 18px;
    line-height: 1;
  }

  &:hover,
  &:focus-visible {
    background: #dbeafe;
    border-color: #2563eb;
  }
`

export type AccordionAddItemProps = Pick<
  RedactorComponentProps,
  'object' | 'updateObject'
>

/**
 * «+ Добавить вопрос» после последнего пункта раскрывающегося блока. Только в
 * правке: помечена EDITOR_ONLY_ATTRIBUTE, при разборе DOM в дерево её нет,
 * посетитель её не получает.
 */
export const AccordionAddItem: React.FC<AccordionAddItemProps> = ({
  object,
  updateObject,
}) => {
  const ref = useRef<HTMLButtonElement>(null)

  const propsRef = useRef({ object, updateObject })

  propsRef.current = { object, updateObject }

  /**
   * Свой обработчик на элементе: клик не должен дойти до обработчика
   * выделения самого блока (он висит на DOM-узле, раньше React)
   */
  useEffect(() => {
    const button = ref.current

    if (!button) {
      return
    }

    const onClick = (event: MouseEvent) => {
      event.preventDefault()
      event.stopPropagation()

      const { object, updateObject } = propsRef.current
      const result = appendAccordionItem(object.components ?? [])

      if (!result) {
        return
      }

      updateObject(object, { components: result.components })
      requestSelectObject(result.item.components[0] ?? result.item)
    }

    button.addEventListener('click', onClick)

    return () => {
      button.removeEventListener('click', onClick)
    }
  }, [])

  return (
    <AccordionAddItemStyled
      ref={ref}
      type="button"
      contentEditable={false}
      {...{ [EDITOR_ONLY_ATTRIBUTE]: 'true' }}
    >
      <span aria-hidden="true">+</span> Добавить вопрос
    </AccordionAddItemStyled>
  )
}
