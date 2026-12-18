import { useContentEditable2Props } from '../../../hooks/useRedactorComponentInit/useContentEditable2/interfaces'

export type HtmlTagContentEditableProps = {
  element: useContentEditable2Props['element']
  canContentEditable: useContentEditable2Props['canContentEditable']
  active: useContentEditable2Props['active']
  activeSetter: useContentEditable2Props['activeSetter']
  object?: useContentEditable2Props['object']
  updateObject?: useContentEditable2Props['updateObject']
}
