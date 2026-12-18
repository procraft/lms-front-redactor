import { RedactorComponentObject } from '../../../../..'
import { useAddBlockButtonProps } from '../../hooks/useAddBlockButton/interfaces'
import { RedactorComponentWrapperProps } from '../../interfaces'

export type AddBlockModal2ButtonProps = {
  /**
   * Исходный объект, относительно которого выполняется действие
   */
  object: RedactorComponentObject

  /**
   * Новый вставляемый объект
   */
  newObject: RedactorComponentObject

  parent: NonNullable<RedactorComponentWrapperProps['parent']>
  updateParent: NonNullable<RedactorComponentWrapperProps['updateParent']>

  direction: useAddBlockButtonProps['direction']

  /**
   * Закрытие модалки
   */
  closeHandler: () => void

  title: string | undefined

  /**
   * Вставлять рядом с секцией верхнего уровня, в которой лежит object
   * (кнопка «Добавить секцию ниже» в тулбаре), а не рядом с самим object
   */
  topLevel?: boolean
}
