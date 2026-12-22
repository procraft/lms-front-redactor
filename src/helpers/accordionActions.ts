import type {
  RedactorComponentObject,
  RedactorComponentProps,
} from '../RedactorComponent/interfaces'
import type {
  RedactorOperationTarget,
  RedactorParentContextValue,
} from '../hooks/useRedactorRenderComponents/ParentContext'
import { requestSelectObject } from '../FrontEditor/Context'
import { appendAccordionItem, isAccordionItem, isAccordionList } from './accordion'

type TreeObject = RedactorComponentProps['object']
type Update = RedactorComponentProps['updateObject']

/** Текст правят на месте, структурные операции выполняют над всей парой. */
export function resolveAccordionSelection(
  object: TreeObject,
  parentOps: RedactorParentContextValue | null
) {
  let item: RedactorOperationTarget | null = null
  if (!isAccordionList(object)) {
    let child = object
    for (let ops = parentOps; ops; ops = ops.parent) {
      const parent = ops.getObject()
      if (isAccordionList(parent)) {
        const index = parent.components.indexOf(child)
        if (index < 0 || !isAccordionItem(child)) return null
        item = { object: child, operations: ops, index }
        break
      }
      child = parent
    }
    if (!item) return null
  }

  const insert = (updateObject: Update, source?: RedactorComponentObject) => {
    const operations = item?.operations
    if (operations && !operations.isMounted()) return null
    const list = operations?.getObject() ?? object
    const result = appendAccordionItem(list.components ?? [], item?.object, source)
    if (!result) return null
    if (operations) operations.setComponents(result.components)
    else updateObject(list, { components: result.components })
    return result.item
  }

  return {
    item,
    addQuestion(updateObject: Update) {
      const question = insert(updateObject)
      if (question) requestSelectObject(question.components[0], 'catalog')
    },
    pasteQuestion(question: RedactorComponentObject, updateObject: Update) {
      return insert(updateObject, question)
    },
  }
}
