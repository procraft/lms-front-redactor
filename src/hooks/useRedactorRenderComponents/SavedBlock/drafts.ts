import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import type { RedactorComponentProps } from '../../../RedactorComponent/interfaces'

type Draft = {
  dirty?: RedactorComponentProps['object']
  saving?: boolean
  listeners: Set<() => void>
}

export type BlockDrafts = Map<string, Draft>
export const BlockDraftsContext = createContext<BlockDrafts | null>(null)

export function clearDraft(draft: Draft) {
  const object = draft.dirty

  if (!object) {
    return
  }

  draft.dirty = undefined
  document.dispatchEvent(
    new CustomEvent('redactorComponentUpdatedObjectEvent', { detail: { object } })
  )
  draft.listeners.forEach((notify) => notify())
}

/**
 * Перестановка секции может перемонтировать всё поддерево. Черновик и замок
 * публикации принадлежат id в пределах редактора, а не позиции в дереве.
 */
export function useBlockDraft(id: string): Draft {
  const drafts = useContext(BlockDraftsContext)
  const [, notify] = useReducer((version: number) => version + 1, 0)
  const draft = useMemo(() => {
    const existing = drafts?.get(id)

    if (existing) {
      return existing
    }

    const created: Draft = { listeners: new Set() }
    drafts?.set(id, created)
    return created
  }, [drafts, id])

  useEffect(() => {
    draft.listeners.add(notify)

    return () => {
      draft.listeners.delete(notify)
      // Дождаться подписки нового экземпляра в том же цикле React.
      Promise.resolve().then(() => {
        if (!draft.listeners.size) {
          drafts?.delete(id)
          clearDraft(draft)
        }
      })
    }
  }, [draft, drafts, id])

  return draft
}
