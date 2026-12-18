import { useEffect, useState } from 'react'
import {
  EditorSelection,
  EditorSelectionStore,
  editorSelectionStore,
} from './store'

/**
 * Текущее выделение редактора. React 17: без useSyncExternalStore.
 */
export function useEditorSelection(
  store: EditorSelectionStore = editorSelectionStore
): EditorSelection | null {
  const [selection, selectionSetter] = useState(store.getSnapshot)

  useEffect(() => {
    const update = () => selectionSetter(store.getSnapshot())

    const unsubscribe = store.subscribe(update)

    /**
     * Снимок мог смениться между рендером и подпиской
     */
    update()

    return unsubscribe
  }, [store])

  return selection
}
