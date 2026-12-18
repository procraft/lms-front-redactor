import { RedactorComponentProps } from '../RedactorComponent/interfaces'
import { RedactorParentContextValue } from '../hooks/useRedactorRenderComponents/ParentContext'
import { EditorComponentKind } from '../helpers/componentLabel'

export type { EditorComponentKind } from '../helpers/componentLabel'

/**
 * Выделенный в редакторе компонент
 */
export type EditorSelection = {
  /**
   * Корневой DOM-элемент компонента
   */
  element: HTMLElement
  object: RedactorComponentProps['object']
  updateObject: RedactorComponentProps['updateObject']
  /**
   * Операции родителя: удаление, перестановка, дублирование. null — у
   * компонента нет родителя (корень страницы).
   */
  parentOps: RedactorParentContextValue | null
  kind: EditorComponentKind
  /**
   * Название для владельца сайта (getComponentLabel)
   */
  label: string
}

export type EditorSelectionListener = () => void

export type EditorSelectionStore = {
  subscribe: (listener: EditorSelectionListener) => () => void
  getSnapshot: () => EditorSelection | null
  set: (selection: EditorSelection) => void
  /**
   * Снимает выделение. С element — только если выделен именно он: компонент,
   * потерявший активность позже соседа, не стирает чужой снимок.
   */
  clear: (element?: HTMLElement) => void
}

export function createEditorSelectionStore(): EditorSelectionStore {
  let snapshot: EditorSelection | null = null
  const listeners = new Set<EditorSelectionListener>()

  const emit = () => {
    listeners.forEach((listener) => listener())
  }

  return {
    subscribe: (listener) => {
      listeners.add(listener)

      return () => {
        listeners.delete(listener)
      }
    },
    getSnapshot: () => snapshot,
    set: (selection) => {
      snapshot = selection
      emit()
    },
    clear: (element) => {
      if (!snapshot || (element && snapshot.element !== element)) {
        return
      }

      snapshot = null
      emit()
    },
  }
}

/**
 * Выделение редактора на странице. Публикует его useRedactorComponentInit
 * (v1 и v2), читают панели оболочки v2 через useEditorSelection.
 */
export const editorSelectionStore = createEditorSelectionStore()
