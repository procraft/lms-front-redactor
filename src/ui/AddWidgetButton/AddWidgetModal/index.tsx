import React, { useCallback, useMemo } from 'react'
import ReactDOM from 'react-dom'
import { RedactorComponentObject } from '../../..'
import { InsertPlace } from '../../../hooks/useAddComponent/interfaces'
import {
  insertComponent,
  getSelectionTarget,
  resolveInsertPlace,
} from '../../../helpers/componentsTree'
import {
  resolveOperationTarget,
  useParentOperations,
} from '../../../hooks/useRedactorRenderComponents/ParentContext'
import { requestSelectObject } from '../../../FrontEditor/Context'
import { AddWidgetModalProps } from './interfaces'
import { AddWidgetModalStyled } from './styles'
import { AddWidgetCatalog } from './AddWidgetCatalog'
import type { CatalogItem } from '../../../catalog/insertPlace'

/**
 * Модалка выбора и вставки виджета
 */
export const AddWidgetModal: React.FC<AddWidgetModalProps> = ({
  object,
  updateObject,
  closeHandler,
  parent,
  updateParent,
  allowChildComponents = true,
}) => {
  /**
   * Добавляем дочерний компонент
   */
  const parentOperations = useParentOperations(parent, updateParent)

  const addComponent = useCallback(
    (component: RedactorComponentObject) => {
      const place = resolveInsertPlace(object, {
        allowChildComponents,
        hasParent: !!parentOperations,
      })

      if (place === null) {
        return
      }

      /**
       * Новый элемент сразу выделяем и прокручиваем к нему
       */
      requestSelectObject(getSelectionTarget(component), 'catalog')

      if (place === InsertPlace.Child) {
        return updateObject(object, {
          components: insertComponent(object.components, -1, place, component),
        })
      }

      /**
       * В заголовок, текст, кнопку, картинку вкладывать блоки нельзя:
       * новый элемент встаёт сразу после них на том же уровне
       */
      const target = resolveOperationTarget(object, parentOperations)

      if (!target) {
        return
      }

      return target.operations.setComponents(
        insertComponent(
          target.operations.getObject().components,
          target.index,
          place,
          component
        )
      )
    },
    [allowChildComponents, object, parentOperations, updateObject]
  )

  const onPick = useCallback(
    (item: CatalogItem) => addComponent(item.component),
    [addComponent]
  )

  const tabs = useMemo(
    () => (
      <AddWidgetCatalog
        layout="modal"
        object={object}
        closeHandler={closeHandler}
        onPick={onPick}
      />
    ),
    [closeHandler, object, onPick]
  )

  return useMemo(() => {
    return ReactDOM.createPortal(
      <AddWidgetModalStyled
        modal
        preventClickEvent
        title="Добавить элемент"
        closeHandler={closeHandler}
        moveable
        role="redactor--modal"
      >
        {tabs}
      </AddWidgetModalStyled>,
      document.body
    )
  }, [closeHandler, tabs])
}
