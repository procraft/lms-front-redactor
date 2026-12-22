import { useCallback, useContext, useEffect, useRef } from 'react'
import { LmsFrontRedactorContext } from '../../Context'
import {
  RedactorComponentObject,
  RedactorComponentProps,
} from '../../RedactorComponent/interfaces'
import { updateLatestNode } from '../../helpers/latestNode'
import { showUndoToast } from '../../ui/UndoToast'
import {
  RedactorParentContext,
  RedactorParentContextValue,
} from '../useRedactorRenderComponents/ParentContext'

type TreeObject = RedactorComponentProps['object']

export function useMountedRef() {
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true

    return () => {
      mounted.current = false
    }
  }, [])

  return mounted
}

/**
 * Файл загружен, но подставить его уже некуда
 */
export function showFileNotApplied(inSiteFiles: boolean) {
  showUndoToast({
    message: inSiteFiles
      ? 'Файл сохранён в «Файлы сайта»'
      : 'Файл загружен, но элемента на странице уже нет',
    waitForAction: true,
  })
}

type UseApplyFileProps = {
  object: TreeObject
  updateObject: RedactorComponentProps['updateObject']
  /**
   * Правая панель v2 стоит вне дерева и передаёт операции родителя сама
   */
  parentOps?: RedactorParentContextValue | null
  /**
   * Файл уходит в файлы сайта, если приложение дало загрузчик
   */
  toSiteFiles?: boolean
  onApplied?: () => void
}

/**
 * Подставляет файл в элемент, для которого его выбрали. Файл приходит через
 * секунды: за это время элемент и соседей правят, двигают, удаляют, а форму
 * закрывают. Поэтому `patch` получает актуальный узел, а не снимок `object`.
 */
export function useApplyFile({
  object,
  updateObject,
  parentOps,
  toSiteFiles = false,
  onApplied,
}: UseApplyFileProps) {
  const contextOps = useContext(RedactorParentContext)
  const inSiteFiles =
    !!useContext(LmsFrontRedactorContext)?.uploadSiteFile && toSiteFiles
  const ops = parentOps ?? contextOps
  const mounted = useMountedRef()

  const latest = useRef({ object, updateObject, onApplied })
  latest.current = { object, updateObject, onApplied }

  return useCallback(
    (patch: (node: TreeObject) => Partial<RedactorComponentObject>) => {
      let applied = false

      if (ops && !object.id) {
        applied = updateLatestNode(object, ops, patch)
      } else if (mounted.current && latest.current.object.id === object.id) {
        /**
         * Корень или общий блок: его черновик живёт вне дерева страницы,
         * актуальны только пропсы открытой формы
         */
        const current = latest.current

        current.updateObject(current.object, patch(current.object))
        applied = true
      }

      if (!applied) {
        showFileNotApplied(inSiteFiles)
      } else if (mounted.current) {
        latest.current.onApplied?.()
      }
    },
    [inSiteFiles, mounted, object, ops]
  )
}
