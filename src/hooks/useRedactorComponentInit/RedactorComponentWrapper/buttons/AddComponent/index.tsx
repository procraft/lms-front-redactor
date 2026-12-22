import React, { useCallback, useState } from 'react'
import { Button } from '@procraft/ui/dist/Button'
import { SvgIconPlus } from '../../../../../ui/SvgIcon/Plus'

import { RedactorComponentWrapperAddComponentButtonProps } from './interfaces'
import { AddWidgetModal } from '../../../../../ui/AddWidgetButton/AddWidgetModal'
import { RedactorComponentWrapperAddComponentButtonStyled } from './styles'
import { resolveInsertPlace } from '../../../../../helpers/componentsTree'
import { InsertPlace } from '../../../../useAddComponent/interfaces'

/**
 * Кнопка вывода окна вставки компонента
 */
export const RedactorComponentWrapperAddComponentButton: React.FC<
  RedactorComponentWrapperAddComponentButtonProps
> = ({ object, updateObject, parent, updateParent, allowChildComponents }) => {
  const place = resolveInsertPlace(object, {
    allowChildComponents: allowChildComponents ?? true,
    hasParent: !!parent && !!updateParent,
  })

  const [opened, openedSetter] = useState(false)

  const openModal = useCallback((event: MouseEvent) => {
    event.stopPropagation()

    openedSetter(true)
  }, [])

  const closeHandler = useCallback(() => {
    openedSetter(false)
  }, [])

  /**
   * Вставить некуда: элемент не принимает дочерние и у него нет родителя
   */
  if (place === null) {
    return null
  }

  const tooltip =
    object.component === 'LayoutHeader'
      ? 'Добавить в шапку'
      : object.component === 'LayoutFooter'
      ? 'Добавить в подвал'
      : place === InsertPlace.Child
      ? 'Добавить элемент внутрь'
      : 'Добавить элемент ниже'

  return (
    <RedactorComponentWrapperAddComponentButtonStyled>
      <Button
        className="vidget"
        role="addComponent"
        aria-label={tooltip}
        data-tooltip={tooltip}
        onClick={openModal}
      >
        <SvgIconPlus />
      </Button>

      {opened ? (
        <AddWidgetModal
          closeHandler={closeHandler}
          object={object}
          updateObject={updateObject}
          parent={parent}
          updateParent={updateParent}
          allowChildComponents={allowChildComponents}
        />
      ) : null}
    </RedactorComponentWrapperAddComponentButtonStyled>
  )
}
