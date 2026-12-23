import { requestSelectObject } from './actions'
import type { EditorSelection } from './store'

/**
 * Правка, после которой узел выводится другим DOM-элементом (смена тега),
 * снимает выделение: компонент теряет активность вместе с элементом. Узел
 * выделяется снова по месту у родителя — родитель кладёт туда новый объект
 * ({ ...current, ...data }), и ссылку на него знает только дерево.
 */
export function updateKeepingSelection(
  { object, parentOps }: Pick<EditorSelection, 'object' | 'parentOps'>,
  update: () => void
) {
  const index = parentOps ? parentOps.getObject().components.indexOf(object) : -1

  update()

  if (!parentOps || index < 0) {
    return
  }

  /**
   * Родитель перерисуется после обработчика события: объект берём потом
   */
  setTimeout(() => {
    if (!parentOps.isMounted()) {
      return
    }

    const next = parentOps.getObject().components[index]

    if (next) {
      requestSelectObject(next)
    }
  }, 0)
}
