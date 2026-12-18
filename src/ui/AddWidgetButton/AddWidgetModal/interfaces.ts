import { RedactorComponentProps } from '../../..'

export type AddWidgetModalProps = {
  object: RedactorComponentProps['object']
  updateObject: RedactorComponentProps['updateObject']
  closeHandler: () => void

  /**
   * Родитель нужен, чтобы вставлять новый элемент рядом с текущим, а не внутрь него
   */
  parent?: RedactorComponentProps['parent']
  updateParent?: RedactorComponentProps['updateParent']

  /**
   * Принимает ли текущий компонент дочерние. По умолчанию — да (прежнее поведение).
   */
  allowChildComponents?: boolean
}
