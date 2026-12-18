import { useCallback } from 'react'
import { findComponentInParent } from '../../helpers/findComponentInParent'
import { insertComponent } from '../../helpers/componentsTree'
import { InsertPlace, useAddComponentProps } from './interfaces'

/**
 * Вставка дочерних компонентов
 */
export const useAddComponent = () => {
  return useCallback(
    ({
      place,
      componentData,
      object,
      updateObject,
      parent,
      updateParent,
    }: useAddComponentProps) => {
      if (!componentData) {
        return
      }

      if (place === InsertPlace.Child) {
        /**
         * Добавляем новый компонент в текущий
         */
        updateObject(object, {
          components: insertComponent(
            object.components,
            -1,
            place,
            componentData.template
          ),
        })
      } else if (parent && updateParent) {
        /**
         * Иначе До или После текущего, в родительский компонент
         */
        const currentComponentIndex = findComponentInParent(
          [...parent.components],
          object
        )

        if (currentComponentIndex === undefined) {
          throw new Error('Can not find current object')
        }

        updateParent(parent, {
          components: insertComponent(
            parent.components,
            currentComponentIndex,
            place,
            componentData.template
          ),
        })
      }
    },
    []
  )
}
