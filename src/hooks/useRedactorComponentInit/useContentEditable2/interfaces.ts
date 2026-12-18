import { ContentEditorTextToolbarProps } from '../../../components/ContentEditor/ContentProxy/ContentEditorTextToolbar/interfaces'
import { useRedactorComponentInitProps } from '../interfaces'

export type useContentEditable2Props = {
  element: useRedactorComponentInitProps['element']
  canContentEditable: boolean
  active: useRedactorComponentInitProps['active']
  activeSetter: ContentEditorTextToolbarProps['activeSetter']

  /**
   * Объект и его обновление из пропсов компонента. Раньше брались из React fiber
   * DOM-узла, а там бывает предыдущая копия пропсов: правка текста тогда
   * записывалась поверх устаревшего дерева и стирала только что вставленный рядом
   * элемент.
   */
  object?: useRedactorComponentInitProps['object']
  updateObject?: useRedactorComponentInitProps['updateObject']
}
