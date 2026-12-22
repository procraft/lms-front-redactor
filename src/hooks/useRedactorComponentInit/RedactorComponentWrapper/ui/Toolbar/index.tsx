import React, { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { RedactorComponentWrapperProps } from '../../interfaces'
import {
  RedactorComponentWrapperButtonsStyled,
  RedactorComponentWrapperStyled,
} from '../../styles'
import { ToolbarMoreMenuStyled, ToolbarMoreStyled } from './styles'
import {
  SECTION_COLUMN_COUNTS,
  SectionColumnCount,
} from '../../../../../helpers/sectionLayout'
import { requestOpenCatalog } from '../../../../../selection/actions'
import type { CatalogPosition } from '../../../../../catalog/insertPlace'
import { readCanvasInsets } from '../../../../../ui/Modal2/shellPosition'
import { hasStructuredContent } from '../../../../../components/ContentEditor/HTMLEditor/MonacoEditor/helpers/sectionHtml'
import { readEditorClipboardEntry } from '../../../../../clipboard/editorClipboard'
import { canPasteBlock } from '../../../../../clipboard/paste'
import type { BlockActions } from '../../../../../selection/blockActions'

const COLUMN_LABELS: Record<SectionColumnCount, string> = {
  1: '1 колонка',
  2: '2 колонки',
  3: '3 колонки',
  4: '4 колонки',
}

const icons = {
  settings:
    'M3 5h4m4 0h10M3 12h10m4 0h4M3 19h2m4 0h12M7 3h4v4H7zM13 10h4v4h-4zM5 17h4v4H5z',
  parent: 'M4 13V5h8M4 5l7 7M10 19h10V9M4 17v2h2M18 5h2v1',
  section: 'M3 4h18v8H3zM12 15v6m-3-3h6',
  up: 'M12 20V4m-7 7 7-7 7 7',
  left: 'M20 12H4m7-7-7 7 7 7',
  right: 'M4 12h16m-7-7 7 7-7 7',
  down: 'M12 4v16m-7-7 7 7 7-7',
  duplicate: 'M3 3h13v13H3zM8 16v5h13V8h-5M6.5 9.5h6M9.5 6.5v6',
  copy: 'M8 8h13v13H8zM16 5V3H3v13h2',
  paste: 'M9 5H5v16h14V5h-4M9 3h6v4H9zM9 12h6m-6 4h4',
  html: 'M7 7l-5 5 5 5m10-10 5 5-5 5m-3-13-4 16',
  remove: 'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15m-9 4v7m4-7v7',
}

function icon(name: keyof typeof icons) {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  )
}

type RedactorComponentWrapperToolbarProps = {
  actions: BlockActions
  addPosition?: CatalogPosition
  addLayout: boolean
  object: RedactorComponentWrapperProps['object']
  updateObject: RedactorComponentWrapperProps['updateObject']
  canEditHTML: RedactorComponentWrapperProps['canEditHTML']
  openHtmlEditor: (event: MouseEvent) => void
  removeObjectHandler: (event: MouseEvent) => void

  /**
   * Задан, если у компонента есть окно настроек
   */
  openSettingsHandler: ((event: MouseEvent) => void) | undefined
  /**
   * Подпись перемещения из getBlockActions. null — двигать некуда, пункт неактивен
   */
  moveUpLabel: string | null
  moveDownLabel: string | null
  /**
   * «Выбрать секцию», «Выбрать родительский блок». null — выбирать нечего
   */
  selectParentLabel: string | null
  selectParentHandler: (event: MouseEvent) => void
  addSectionHandler: (event: MouseEvent) => void
  moveUpHandler: (event: MouseEvent) => void
  moveDownHandler: (event: MouseEvent) => void
  duplicateHandler: (event: MouseEvent) => void
  /**
   * Общий (сохранённый) блок не дублируется: копии с тем же id не различить
   * при удалении и перестановке
   */
  canDuplicate: boolean

  /**
   * «Копировать» в меню «⋯» и Ctrl/Cmd+C. Нет у каркаса сайта.
   */
  copyHandler?: () => void
  /**
   * false — общий блок, копировать нельзя
   */
  canCopy?: boolean
  /**
   * «Вставить»: задан, если рядом или внутрь можно вставить
   */
  pasteHandler?: () => void

  /**
   * Сколько колонок у выбранной секции. null — раскладку не меняют.
   */
  layoutColumns?: number | null
  changeLayout?: (count: SectionColumnCount) => void
}

/**
 * Тулбар выделенного блока: «Добавить», «Дублировать» и меню «⋯»
 */
export const RedactorComponentWrapperToolbar: React.FC<
  RedactorComponentWrapperToolbarProps
> = ({
  actions,
  addPosition,
  addLayout,
  object,
  canEditHTML,
  updateObject,
  openHtmlEditor,
  removeObjectHandler,
  openSettingsHandler,
  moveUpLabel,
  moveDownLabel,
  selectParentLabel,
  selectParentHandler,
  moveUpHandler,
  moveDownHandler,
  duplicateHandler,
  canDuplicate,
  addSectionHandler,
  copyHandler,
  canCopy = false,
  pasteHandler,
  layoutColumns = null,
  changeLayout,
}) => {
  const canChangeOrder = !!actions.target

  const [moreOpened, moreOpenedSetter] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const menu = menuRef.current
    const anchor = menu?.parentElement
    if (!moreOpened || !menu || !anchor) return

    const placeMenu = () => {
      const { top, bottom, right } = anchor.getBoundingClientRect()
      const insets = readCanvasInsets()
      const above = Math.max(0, top - insets.top - 10)
      const below = Math.max(
        0,
        window.innerHeight - insets.bottom - bottom - 10
      )
      menu.style.right = `${Math.min(
        0,
        right - menu.offsetWidth - insets.left - 4
      )}px`
      const openAbove = below < menu.scrollHeight + 2 && above > below
      menu.style.top = openAbove ? 'auto' : ''
      menu.style.bottom = openAbove ? 'calc(100% + 6px)' : ''
      menu.style.maxHeight = (openAbove ? above : below) + 'px'
    }
    placeMenu()
    const dismiss = (event: Event) => {
      if (event.target instanceof Node && !anchor.contains(event.target))
        moreOpenedSetter(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      moreOpenedSetter(false)
      anchor.querySelector('button')?.focus({ preventScroll: true })
    }
    document.addEventListener('mousedown', dismiss, true)
    document.addEventListener('focusin', dismiss, true)
    document.addEventListener('keydown', onKey, true)
    window.addEventListener('resize', placeMenu)
    window.addEventListener('scroll', placeMenu, true)
    return () => {
      document.removeEventListener('mousedown', dismiss, true)
      document.removeEventListener('focusin', dismiss, true)
      document.removeEventListener('keydown', onKey, true)
      window.removeEventListener('resize', placeMenu)
      window.removeEventListener('scroll', placeMenu, true)
    }
  }, [moreOpened])

  const toggleMore = useCallback((event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()

    moreOpenedSetter((opened) => !opened)
  }, [])

  /**
   * Пункт меню закрывает меню и выполняет действие
   */
  const fromMore = useCallback(
    (action: (event: MouseEvent) => void) =>
      (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault()
        event.stopPropagation()
        moreOpenedSetter(false)
        action(event.nativeEvent)
      },
    []
  )

  /**
   * Буфер читается при открытии меню: копировать могли в другой вкладке
   */
  const clipboard = moreOpened ? readEditorClipboardEntry() : null
  const canPaste = !!clipboard && canPasteBlock(actions, clipboard.component)
  const pasteLabel = actions.horizontal
    ? clipboard?.column
      ? 'Вставить колонку после'
      : 'Вставить внутрь колонки'
    : 'Вставить'
  const accordion = actions.accordion
  const addLabel = accordion
    ? 'Добавить вопрос'
    : actions.pageRoot
    ? 'Добавить секцию'
    : 'Добавить'
  const insert = () => {
    if (accordion) accordion.addQuestion(updateObject)
    else if (addPosition)
      requestOpenCatalog(
        object,
        addPosition,
        actions.pageRoot ? 'layouts' : undefined
      )
  }

  const hasMore =
    !!copyHandler ||
    !!pasteHandler ||
    (!!changeLayout && layoutColumns !== null) ||
    canEditHTML ||
    !!openSettingsHandler ||
    !!selectParentLabel ||
    canChangeOrder ||
    addLayout

  const command = (
    name: keyof typeof icons,
    text: string,
    handler: (event: MouseEvent) => void,
    disabled = false
  ) => (
    <button
      type="button"
      role="menuitem"
      data-command={name}
      disabled={disabled}
      onClick={fromMore(handler)}
    >
      {icon(name)}
      {text}
    </button>
  )

  if (!addPosition && !accordion && !hasMore) return null

  const toggleStudioMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    toggleMore(event.nativeEvent)
  }

  return (
    <RedactorComponentWrapperStyled role="redactor-wrapper">
      <RedactorComponentWrapperButtonsStyled
        role="redactor-wrapper-buttons"
        data-redactor-properties
        className="studio-toolbar"
      >
        {(addPosition || accordion) && (
          <button
            type="button"
            className="studio-insert"
            title={addLabel === 'Добавить' ? 'Добавить блок' : addLabel}
            onClick={fromMore(insert)}
          >
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
            >
              <path
                d="M8 3v10M3 8h10"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            {addLabel}
          </button>
        )}
        {canChangeOrder && canDuplicate && (
          <button
            type="button"
            className="studio-duplicate"
            aria-label={actions.duplicateHint}
            title={actions.horizontal ? undefined : actions.duplicateHint}
            data-tooltip={
              actions.horizontal ? actions.duplicateHint : undefined
            }
            onClick={fromMore(duplicateHandler)}
          >
            {icon('copy')}
          </button>
        )}
        {hasMore ? (
          <ToolbarMoreStyled>
            <button
              type="button"
              className="studio-more"
              onClick={toggleStudioMenu}
              aria-haspopup="menu"
              aria-expanded={moreOpened}
              aria-label="Ещё"
              title="Ещё"
            >
              ⋯
            </button>
            {moreOpened ? (
              <ToolbarMoreMenuStyled role="menu" ref={menuRef}>
                {openSettingsHandler &&
                  command('settings', 'Настройки', openSettingsHandler)}
                {selectParentLabel &&
                  command('parent', selectParentLabel, selectParentHandler)}
                {accordion &&
                  addPosition &&
                  command('section', 'Добавить блок рядом', () =>
                    requestOpenCatalog(object, addPosition)
                  )}
                {!accordion &&
                  addLayout &&
                  command('section', 'Добавить секцию ниже', addSectionHandler)}
                {canChangeOrder && (
                  <>
                    <hr />
                    {command(
                      actions.horizontal ? 'left' : 'up',
                      actions.moveUpLabel || 'Переместить выше',
                      moveUpHandler,
                      !moveUpLabel
                    )}
                    {command(
                      actions.horizontal ? 'right' : 'down',
                      actions.moveDownLabel || 'Переместить ниже',
                      moveDownHandler,
                      !moveDownLabel
                    )}
                    <hr />
                    {!canDuplicate &&
                      command(
                        'duplicate',
                        'Общий блок нельзя дублировать',
                        duplicateHandler,
                        true
                      )}
                  </>
                )}
                {copyHandler ? (
                  <button
                    type="button"
                    role="menuitem"
                    disabled={!canCopy}
                    onClick={fromMore(copyHandler)}
                  >
                    {icon('copy')}
                    {canCopy
                      ? actions.isQuestion
                        ? 'Копировать вопрос с ответом'
                        : 'Копировать'
                      : 'Общий блок нельзя копировать'}
                    <kbd>Ctrl+C</kbd>
                  </button>
                ) : null}
                {pasteHandler ? (
                  <button
                    type="button"
                    role="menuitem"
                    disabled={!canPaste}
                    onClick={fromMore(pasteHandler)}
                  >
                    {icon('paste')}
                    {actions.isQuestion
                      ? 'Вставить вопрос с ответом'
                      : canPaste
                      ? pasteLabel
                      : clipboard
                      ? 'Сюда вставить нельзя'
                      : 'Вставить (буфер пуст)'}
                    <kbd>Ctrl+V</kbd>
                  </button>
                ) : null}
                {changeLayout && layoutColumns !== null ? (
                  <>
                    <div className="menu-group" role="presentation">
                      Раскладка секции
                    </div>
                    {SECTION_COLUMN_COUNTS.map((count) => (
                      <button
                        key={count}
                        type="button"
                        role="menuitemradio"
                        aria-checked={layoutColumns === count}
                        onClick={fromMore(() => changeLayout(count))}
                      >
                        {COLUMN_LABELS[count]}
                      </button>
                    ))}
                  </>
                ) : null}
                {canEditHTML &&
                (object.component === 'Section' ||
                  object.component === 'HtmlTag') &&
                hasStructuredContent(object) ? (
                  <div className="menu-group html-hint">
                    Чтобы сохранить колонки и виджеты, меняйте HTML отдельно у
                    вложенного текста или другого элемента.
                  </div>
                ) : canEditHTML ? (
                  <>
                    <hr />
                    {command('html', 'Изменить HTML', openHtmlEditor)}
                  </>
                ) : null}
                {canChangeOrder && (
                  <>
                    <hr />
                    {command(
                      'remove',
                      actions.removeLabel ?? 'Удалить',
                      removeObjectHandler,
                      !actions.canRemove
                    )}
                  </>
                )}
              </ToolbarMoreMenuStyled>
            ) : null}
          </ToolbarMoreStyled>
        ) : null}
      </RedactorComponentWrapperButtonsStyled>
    </RedactorComponentWrapperStyled>
  )
}
