import React, { useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { EditorShell } from '../../../../../editorChrome/types'
import { Button } from '@procraft/ui/dist/Button'
import { SvgIconCode } from '../../../../../ui/SvgIcon/Code'
import { RedactorComponentWrapperAddComponentButton } from '../../buttons/AddComponent'
// import { RedactorComponentWrapperSaveButton } from '../../buttons/Save'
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

/**
 * Выводить дополнительные отладочные инструменты
 */
const debug = false

type RedactorComponentWrapperToolbarProps = {
  actions?: BlockActions
  addPosition?: CatalogPosition
  addLayout: boolean
  addObjectHandler: (event: React.MouseEvent) => void
  showContentHandler: () => void
  allowChildComponents: boolean
  object: RedactorComponentWrapperProps['object']
  updateObject: RedactorComponentWrapperProps['updateObject']
  canEditHTML: RedactorComponentWrapperProps['canEditHTML']
  parent: RedactorComponentWrapperProps['parent']
  updateParent: RedactorComponentWrapperProps['updateParent']
  isDirty: RedactorComponentWrapperProps['isDirty']
  updateTemplate: RedactorComponentWrapperProps['updateTemplate']
  closeEditor: RedactorComponentWrapperProps['closeEditor']
  openHtmlEditor: (event: MouseEvent) => void
  removeObjectHandler: (event: MouseEvent) => void

  /**
   * Каркас сайта: без удаления, перестановки и дублирования
   */
  structural: boolean
  /**
   * Задан, если у компонента есть окно настроек
   */
  openSettingsHandler: ((event: MouseEvent) => void) | undefined
  /**
   * Что сдвинется по кнопке: «Переместить выше», «Переместить секцию выше».
   * null — двигать некуда, кнопка неактивна
   */
  moveUpLabel: string | null
  moveDownLabel: string | null
  /**
   * «Выделить родительский блок: Секция». null — выделять нечего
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
   * Сколько колонок у секции (или у секции выделенной колонки). null — не секция.
   */
  layoutColumns?: number | null
  changeLayout?: (count: SectionColumnCount) => void

  /**
   * v2: «Изменить HTML» в меню «⋯», без кнопки «Снять выделение» (снимает Esc)
   */
  shell?: EditorShell
}

/**
 * Подпись кнопки: видна сразу по наведению и фокусу (data-tooltip, см. styles)
 * и читается скринридером. Нативный title появляется с задержкой, его не ставим.
 */
const label = (text: string) => ({
  'aria-label': text,
  'data-tooltip': text,
})

/**
 * Кнопки во враппере
 */
export const RedactorComponentWrapperToolbar: React.FC<
  RedactorComponentWrapperToolbarProps
> = ({
  actions,
  addPosition,
  addLayout,
  addObjectHandler,
  showContentHandler,
  allowChildComponents,
  object,
  canEditHTML,
  updateObject,
  openHtmlEditor,
  parent,
  updateParent,
  removeObjectHandler,
  closeEditor,
  structural,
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
  shell = 'v1',
}) => {
  const canChangeOrder = actions ? !!actions.target : !!parent && !structural

  const v2 = shell === 'v2'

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
  const canPaste =
    !!clipboard && (!actions || canPasteBlock(actions, clipboard.component))
  const pasteLabel = actions?.horizontal
    ? clipboard?.column
      ? 'Вставить колонку после'
      : 'Вставить внутрь колонки'
    : 'Вставить'
  const accordion = actions?.accordion
  const addLabel = accordion
    ? 'Добавить вопрос'
    : actions?.pageRoot
    ? 'Добавить секцию'
    : 'Добавить'
  const insert = () => {
    if (accordion) accordion.addQuestion(updateObject)
    else if (addPosition)
      requestOpenCatalog(
        object,
        addPosition,
        actions?.pageRoot ? 'layouts' : undefined
      )
  }

  const hasMore =
    !!copyHandler ||
    !!pasteHandler ||
    (!!changeLayout && layoutColumns !== null) ||
    (v2 &&
      (canEditHTML ||
        !!openSettingsHandler ||
        !!selectParentLabel ||
        canChangeOrder ||
        addLayout))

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

  if (v2 && !addPosition && !accordion && !hasMore) return null

  const toggleStudioMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    toggleMore(event.nativeEvent)
  }

  return (
    <RedactorComponentWrapperStyled role="redactor-wrapper">
      <RedactorComponentWrapperButtonsStyled
        role="redactor-wrapper-buttons"
        data-redactor-properties={v2 || undefined}
        className={v2 ? 'studio-toolbar' : undefined}
      >
        {v2 ? (
          <>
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
                aria-label={actions?.duplicateHint}
                title={actions?.horizontal ? undefined : actions?.duplicateHint}
                data-tooltip={
                  actions?.horizontal ? actions.duplicateHint : undefined
                }
                onClick={fromMore(duplicateHandler)}
              >
                {icon('copy')}
              </button>
            )}
          </>
        ) : (
          <>
            {debug ? (
              <button onClick={addObjectHandler} role="addBlock">
                Add block
              </button>
            ) : null}
            {debug ? (
              <button onClick={showContentHandler} role="showState">
                Show state
              </button>
            ) : null}

            {openSettingsHandler ? (
              <Button
                className="vidget"
                onClick={openSettingsHandler}
                role="openSettings"
                {...label('Настройки')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"
                    fill="white"
                  />
                </svg>
              </Button>
            ) : null}

            {/* Вставка элемента: внутрь контейнера или сразу после текущего */}
            <RedactorComponentWrapperAddComponentButton
              object={object}
              updateObject={updateObject}
              parent={parent}
              updateParent={updateParent}
              allowChildComponents={allowChildComponents}
            />

            {canChangeOrder ? (
              <Button
                className="vidget"
                onClick={addSectionHandler}
                role="addSection"
                {...label('Добавить секцию ниже')}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M2.5 2.5H13.5V7H2.5V2.5ZM3.8 3.8V5.7H12.2V3.8H3.8ZM7.35 8.6H8.65V10.6H10.65V11.9H8.65V13.9H7.35V11.9H5.35V10.6H7.35V8.6Z"
                    fill="white"
                    fillRule="evenodd"
                  />
                </svg>
              </Button>
            ) : null}

            {selectParentLabel ? (
              <Button
                className="vidget"
                onClick={selectParentHandler}
                role="selectParent"
                {...label(selectParentLabel)}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M2.5 2.5H13.5V13.5H2.5V2.5ZM3.8 3.8V12.2H12.2V3.8H3.8ZM5.5 5.5H10.5V10.5H5.5V5.5Z"
                    fill="white"
                    fillRule="evenodd"
                  />
                </svg>
              </Button>
            ) : null}

            {canChangeOrder ? (
              <>
                <Button
                  className="vidget"
                  onClick={moveUpHandler}
                  role="moveUp"
                  disabled={!moveUpLabel}
                  {...label(moveUpLabel ?? 'Выше двигать некуда')}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M8 3.2L12.6 7.8L11.7 8.7L8.65 5.65V12.8H7.35V5.65L4.3 8.7L3.4 7.8L8 3.2Z"
                      fill="white"
                    />
                  </svg>
                </Button>
                <Button
                  className="vidget"
                  onClick={moveDownHandler}
                  role="moveDown"
                  disabled={!moveDownLabel}
                  {...label(moveDownLabel ?? 'Ниже двигать некуда')}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M8 12.8L3.4 8.2L4.3 7.3L7.35 10.35V3.2H8.65V10.35L11.7 7.3L12.6 8.2L8 12.8Z"
                      fill="white"
                    />
                  </svg>
                </Button>
                <Button
                  className="vidget"
                  onClick={duplicateHandler}
                  role="duplicateComponent"
                  disabled={!canDuplicate}
                  {...label(
                    canDuplicate
                      ? 'Дублировать'
                      : 'Общий блок нельзя дублировать'
                  )}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M5.5 5.5V3.25C5.5 2.84 5.84 2.5 6.25 2.5H12.75C13.16 2.5 13.5 2.84 13.5 3.25V9.75C13.5 10.16 13.16 10.5 12.75 10.5H10.5V12.75C10.5 13.16 10.16 13.5 9.75 13.5H3.25C2.84 13.5 2.5 13.16 2.5 12.75V6.25C2.5 5.84 2.84 5.5 3.25 5.5H5.5ZM3.75 6.75V12.25H9.25V6.75H3.75ZM6.75 5.5H9.75C10.16 5.5 10.5 5.84 10.5 6.25V9.25H12.25V3.75H6.75V5.5Z"
                      fill="white"
                    />
                  </svg>
                </Button>
              </>
            ) : null}

            {canEditHTML ? (
              <Button
                className="vidget"
                onClick={openHtmlEditor}
                role="openHtmlEditor"
                {...label('Изменить HTML (для разработчика)')}
              >
                <SvgIconCode />
              </Button>
            ) : null}
            {parent && !structural ? (
              <Button
                className="vidget"
                onClick={removeObjectHandler}
                role="removeComponent"
                {...label('Удалить')}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M11.125 4.25H14.25V5.5H13V13.625C13 13.7908 12.9342 13.9497 12.8169 14.0669C12.6997 14.1842 12.5408 14.25 12.375 14.25H3.625C3.45924 14.25 3.30027 14.1842 3.18306 14.0669C3.06585 13.9497 3 13.7908 3 13.625V5.5H1.75V4.25H4.875V2.375C4.875 2.20924 4.94085 2.05027 5.05806 1.93306C5.17527 1.81585 5.33424 1.75 5.5 1.75H10.5C10.6658 1.75 10.8247 1.81585 10.9419 1.93306C11.0592 2.05027 11.125 2.20924 11.125 2.375V4.25ZM11.75 5.5H4.25V13H11.75V5.5ZM6.125 7.375H7.375V11.125H6.125V7.375ZM8.625 7.375H9.875V11.125H8.625V7.375ZM6.125 3V4.25H9.875V3H6.125Z"
                    fill="white"
                  />
                </svg>
              </Button>
            ) : null}
          </>
        )}
        {hasMore ? (
          <ToolbarMoreStyled>
            {v2 ? (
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
            ) : (
              <Button
                className="vidget"
                onClick={toggleMore}
                role="toolbarMore"
                aria-haspopup="menu"
                aria-expanded={moreOpened}
                {...label('Ещё')}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M3.5 9.25a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Zm4.5 0a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Zm4.5 0a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z"
                    fill="white"
                  />
                </svg>
              </Button>
            )}
            {moreOpened ? (
              <ToolbarMoreMenuStyled role="menu" ref={menuRef}>
                {v2 &&
                  openSettingsHandler &&
                  command('settings', 'Настройки', openSettingsHandler)}
                {v2 &&
                  selectParentLabel &&
                  command('parent', selectParentLabel, selectParentHandler)}
                {accordion &&
                  addPosition &&
                  command('section', 'Добавить блок рядом', () =>
                    requestOpenCatalog(object, addPosition)
                  )}
                {v2 &&
                  !accordion &&
                  addLayout &&
                  command('section', 'Добавить секцию ниже', addSectionHandler)}
                {v2 && canChangeOrder && (
                  <>
                    <hr />
                    {command(
                      actions?.horizontal ? 'left' : 'up',
                      actions?.moveUpLabel || 'Переместить выше',
                      moveUpHandler,
                      !moveUpLabel
                    )}
                    {command(
                      actions?.horizontal ? 'right' : 'down',
                      actions?.moveDownLabel || 'Переместить ниже',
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
                    {v2 && icon('copy')}
                    {canCopy
                      ? actions?.isQuestion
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
                    {v2 && icon('paste')}
                    {actions?.isQuestion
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
                {v2 &&
                canEditHTML &&
                (object.component === 'Section' ||
                  object.component === 'HtmlTag') &&
                hasStructuredContent(object) ? (
                  <div className="menu-group html-hint">
                    Чтобы сохранить колонки и виджеты, меняйте HTML отдельно у
                    вложенного текста или другого элемента.
                  </div>
                ) : v2 && canEditHTML ? (
                  <>
                    <hr />
                    {command('html', 'Изменить HTML', openHtmlEditor)}
                  </>
                ) : null}
                {v2 && canChangeOrder && (
                  <>
                    <hr />
                    {command(
                      'remove',
                      actions?.removeLabel ?? 'Удалить',
                      removeObjectHandler,
                      actions && !actions.canRemove
                    )}
                  </>
                )}
              </ToolbarMoreMenuStyled>
            ) : null}
          </ToolbarMoreStyled>
        ) : null}
        {v2 ? null : (
          <Button
            className="vidget"
            onClick={closeEditor}
            role="close"
            {...label('Снять выделение')}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M7.99996 7.11624L11.0937 4.02249L11.9775 4.90624L8.88371 7.99999L11.9775 11.0937L11.0937 11.9775L7.99996 8.88374L4.90621 11.9775L4.02246 11.0937L7.11621 7.99999L4.02246 4.90624L4.90621 4.02249L7.99996 7.11624Z"
                fill="white"
              />
            </svg>
          </Button>
        )}
      </RedactorComponentWrapperButtonsStyled>
    </RedactorComponentWrapperStyled>
  )
}
