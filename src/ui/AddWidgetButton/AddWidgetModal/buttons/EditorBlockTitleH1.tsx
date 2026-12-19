import React, { useMemo } from 'react'
import { CustomBlockButton } from './CustomBlock'
import { AddWidgetButtonButtonProps } from './interfaces'
import { RedactorComponentObject } from '../../../..'
import { PLACEHOLDER_NODE_PROP } from '../../../../helpers/placeholderNode'
import { IconTitleH1 } from './buttonIcons'

export const EditorBlockTitleH1 = (props: AddWidgetButtonButtonProps) => {
  const title = useMemo(() => (
    <><IconTitleH1/> Заголовок</>
  ), [])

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
          tag: 'h1',
          [PLACEHOLDER_NODE_PROP]: 'Заголовок',
        },
        components: [],
      },
    ],
  }

  return <CustomBlockButton {...props} title={title} component={component} />
}

