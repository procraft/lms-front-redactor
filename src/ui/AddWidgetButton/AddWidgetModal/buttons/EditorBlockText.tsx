import React, { useMemo } from 'react'
import { CustomBlockButton } from './CustomBlock'
import { AddWidgetButtonButtonProps } from './interfaces'
import { RedactorComponentObject } from '../../../..'
import { PLACEHOLDER_NODE_PROP } from '../../../../helpers/placeholderNode'
import { IconText } from './buttonIcons'

export const EditorBlockText = (props: AddWidgetButtonButtonProps) => {
  const title = useMemo(
    () => (
      <>
        <IconText /> Текст
      </>
    ),
    []
  )

  const component: RedactorComponentObject = {
    name: 'HtmlTag',
    component: 'HtmlTag',
    props: {
      tag: 'div',
      role: 'text-block-widget',
    },
    components: [
      {
        name: 'HtmlTag',
        component: 'HtmlTag',
        props: {
          tag: 'p',
          [PLACEHOLDER_NODE_PROP]: 'Напишите здесь текст…',
          style: {
            fontSize: '16px',
            fontWeight: '400',
          }
        },
        components: [],
      },
    ],
  }

  return <CustomBlockButton {...props} title={title} component={component} />
}
