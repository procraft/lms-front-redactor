import React, { useEffect, useMemo, useState } from 'react'
import { Section } from '../../../../../components/Section'
import { AddBlockModal2ButtonStyled } from './styles'
import { AddBlockModal2ButtonProps } from './interfaces'
import {
  resolveOperationTarget,
  useParentOperations,
} from '../../../../useRedactorRenderComponents/ParentContext'
import {
  cloneComponent,
  insertComponent,
} from '../../../../../helpers/componentsTree'
import { InsertPlace } from '../../../../useAddComponent/interfaces'

/**
 * Кнопка добавления блока
 */
export const AddBlockModal2Button: React.FC<AddBlockModal2ButtonProps> = ({
  object,
  newObject,
  updateParent,
  parent,
  direction,
  closeHandler,
  title,
  ...other
}) => {
  const elementState = useState<HTMLDivElement | null>()

  const operations = useParentOperations(parent, updateParent)

  useEffect(() => {
    if (!elementState[0]) {
      return
    }

    const button = elementState[0]

    const onClick = (event: MouseEvent) => {
      event.stopPropagation()

      /**
       * Добавляем блок
       */
      /**
       * У единственного элемента обёртки текстового блока секция встаёт
       * рядом с обёрткой, а не внутрь неё
       */
      const target = resolveOperationTarget(object, operations)

      if (!target) {
        console.error('Can not get object index')
        return
      }

      target.operations.setComponents(
        insertComponent(
          target.operations.getObject().components,
          target.index,
          direction === 'Top' ? InsertPlace.Before : InsertPlace.After,
          cloneComponent(newObject)
        )
      )

      /**
       * Закрываем блок.
       */

      closeHandler()
    }

    button.addEventListener('click', onClick)

    return () => {
      button.removeEventListener('click', onClick)
    }
  }, [
    closeHandler,
    direction,
    elementState,
    object,
    newObject,
    operations,
  ])

  return useMemo(() => {
    return (
      <AddBlockModal2ButtonStyled
        title={title}
        {...other}
        ref={elementState[1]}
      >
        <span className="caption">{title}</span>
        <Section
          inEditMode={false}
          // eslint-disable-next-line no-console
          updateObject={console.log}
          wrapperContainer={undefined}
          object={newObject}
          isDirty={undefined}
          updateTemplate={undefined}
        />
      </AddBlockModal2ButtonStyled>
    )
  }, [elementState, newObject, title, other])
}
