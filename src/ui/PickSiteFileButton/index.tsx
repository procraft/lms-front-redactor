import React, { useCallback, useContext, useState } from 'react'
import styled from 'styled-components'
import { LmsFrontRedactorContext, RedactorPickFile } from '../../Context'
import { useMountedRef } from '../../hooks/useApplyFile'

type PickSiteFileButtonProps = {
  accept: NonNullable<Parameters<RedactorPickFile>[0]>['accept']
  /**
   * Адрес, который элемент использует сейчас
   */
  current?: string | null
  onPick: (url: string) => void
  title?: string
  className?: string
  /**
   * Окно медиатеки открыто или закрыто: форме ссылки нужно не закрываться,
   * пока владелец выбирает файл
   */
  onOpenChange?: (open: boolean) => void
  /**
   * Медиатека; без неё берётся из контекста редактора
   */
  pickFile?: RedactorPickFile
}

const PickSiteFileButtonStyled = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  padding: 4px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  background: #fff;
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  color: #1d4ed8;
  white-space: nowrap;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background: #eff6ff;
    border-color: #93c5fd;
  }

  &:disabled {
    cursor: default;
    color: #94a3b8;
  }

  svg {
    flex: none;
  }
`

/**
 * «Из файлов сайта»: открывает медиатеку приложения (`context.pickFile`).
 * Без медиатеки кнопки нет.
 */
export const PickSiteFileButton: React.FC<PickSiteFileButtonProps> = ({
  accept,
  current,
  onPick,
  title = 'Из файлов сайта',
  className,
  onOpenChange,
  pickFile: pickFileProp,
}) => {
  const contextPickFile = useContext(LmsFrontRedactorContext)?.pickFile
  const pickFile = pickFileProp ?? contextPickFile
  const [waiting, waitingSetter] = useState(false)
  const mounted = useMountedRef()

  const onClick = useCallback(
    (event: React.MouseEvent) => {
      /**
       * Окна ссылки закрываются по клику в документе
       */
      event.stopPropagation()

      if (!pickFile) {
        return
      }

      waitingSetter(true)
      onOpenChange?.(true)
      pickFile({ accept, current })
        .then((url) => {
          if (url) {
            onPick(url)
          }
        })
        .finally(() => {
          if (mounted.current) {
            waitingSetter(false)
          }
          onOpenChange?.(false)
        })
    },
    [accept, current, mounted, onOpenChange, onPick, pickFile]
  )

  if (!pickFile) {
    return null
  }

  return (
    <PickSiteFileButtonStyled
      type="button"
      className={className}
      onClick={onClick}
      disabled={waiting}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M4 5h6l2 2h8a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm0 2v10h16V9h-8.83l-2-2H4z"
        />
      </svg>
      {title}
    </PickSiteFileButtonStyled>
  )
}
