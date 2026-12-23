import React, { useCallback, useContext } from 'react'
import FunctionsIcon from '@mui/icons-material/Functions'
import { LmsFrontRedactorContext } from '../../../../../../Context'
import { createFormulaElement, FORMULA_PROP } from '../../../../../../helpers/formula'
import { ToolbarButtonProps } from '../interfaces'

/**
 * Выделенное, с которого начинается формула: набранный текст или готовая
 * формула. Формула целая: если выделение её задело, правится только она, а текст
 * рядом остаётся. range сужается до того, что заменит новая формула.
 */
function takeSource(range: Range, container: HTMLElement) {
  const formula = Array.from(container.querySelectorAll(`[${FORMULA_PROP}]`)).find((node) =>
    range.intersectsNode(node)
  )

  if (!formula) return { text: range.toString().trim() }

  range.selectNode(formula)
  return { tex: formula.getAttribute(FORMULA_PROP) ?? '' }
}

/**
 * «Формула»: выделенный текст открывается в окне и заменяется формулой.
 * null — приложение не дало окна.
 */
export function useFormulaButton(
  container: HTMLElement | null,
  enabled: boolean
): ToolbarButtonProps | null {
  const pickFormula = useContext(LmsFrontRedactorContext)?.pickFormula

  const onClick = useCallback(async () => {
    const selection = document.getSelection()
    if (!pickFormula || !container || !selection?.rangeCount) return

    const range = selection.getRangeAt(0).cloneRange()
    if (!container.contains(range.commonAncestorContainer)) return

    const formula = await pickFormula(takeSource(range, container))

    // Пока окно открыто, правка могла закончиться: её узлов на странице уже нет
    if (!container.isConnected || !container.isContentEditable) return

    container.focus({ preventScroll: true })

    if (formula) {
      const element = createFormulaElement(formula)
      range.deleteContents()
      range.insertNode(element)
      range.setStartAfter(element)
      range.collapse(true)
    }

    selection.removeAllRanges()
    selection.addRange(range)
  }, [container, pickFormula])

  return pickFormula
    ? {
        name: 'formula',
        title: 'Формула',
        disabled: !enabled,
        icon: <FunctionsIcon />,
        onClick,
      }
    : null
}
