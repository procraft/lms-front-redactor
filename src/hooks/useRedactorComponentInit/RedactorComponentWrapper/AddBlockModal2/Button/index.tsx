import React, { useEffect, useMemo, useState } from 'react'
import { Section } from '../../../../../components/Section'
import { AddBlockModal2ButtonStyled } from './styles'
import { AddBlockModal2ButtonProps } from './interfaces'
import {
  resolveOperationTarget,
  resolveTopLevelTarget,
  useParentOperations,
} from '../../../../useRedactorRenderComponents/ParentContext'
import {
  cloneComponent,
  insertComponent,
} from '../../../../../helpers/componentsTree'
import { requestSelectObject } from '../../../../../FrontEditor/Context'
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
  topLevel,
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
      const target = topLevel
        ? resolveTopLevelTarget(object, operations)
        : resolveOperationTarget(object, operations)

      if (!target) {
        console.error('Can not get object index')
        return
      }

      const section = cloneComponent(newObject)

      target.operations.setComponents(
        insertComponent(
          target.operations.getObject().components,
          target.index,
          direction === 'Top' ? InsertPlace.Before : InsertPlace.After,
          section
        )
      )

      /**
       * Новая секция сразу выделена и видна: в каждой её пустой колонке —
       * кнопка «Добавить элемент»
       */
      requestSelectObject(section)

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
    topLevel,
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
