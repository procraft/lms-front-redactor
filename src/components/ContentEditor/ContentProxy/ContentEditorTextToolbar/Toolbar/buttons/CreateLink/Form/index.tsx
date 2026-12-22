import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import { LinkFormProps } from './interfaces'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import { LmsFrontRedactorContext } from '../../../../../../../../Context'
import {
  LinkFormLinksListStyled,
  LinkFormLinkWrapperStyled,
  LinkFormStyled,
} from './styles'
import { Button } from '@procraft/ui/dist/Button'
import { useUploader } from '../../../../../../../../hooks/useUploader'
import {
  showFileNotApplied,
  useMountedRef,
} from '../../../../../../../../hooks/useApplyFile'
import { applyLinkTarget } from '../../../../../../../../helpers/linkTarget'
import { PickSiteFileButton } from '../../../../../../../../ui/PickSiteFileButton'

/**
 * Форма создания/редактирования ссылки
 */
export const LinkForm: React.FC<LinkFormProps> = ({ opened, closePopover }) => {
  const context = useContext(LmsFrontRedactorContext)

  /**
   * Пока открыта медиатека, клики в её окне не закрывают форму ссылки
   */
  const pickingFile = useRef(false)

  const onPickOpenChange = useCallback((open: boolean) => {
    if (open) {
      pickingFile.current = true
      return
    }

    /**
     * Окно закрывается кликом по файлу, и этот же клик ещё дойдёт до документа:
     * снимаем флаг после него
     */
    setTimeout(() => {
      pickingFile.current = false
    }, 0)
  }, [])

  // TODO Надо проработать обрыв события.
  // Сейчас если кликать внутри редактора, то не закрывается окошко
  useEffect(() => {
    if (!opened) {
      return
    }

    /**
     * Если всплывашка открыта, то навешиваем на документ ивент закрытия по клику в любом месте
     */
    const onDocumentClick = () => {
      if (!pickingFile.current) {
        closePopover()
      }
    }

    document.addEventListener('click', onDocumentClick)

    return () => {
      document.removeEventListener('click', onDocumentClick)
    }
  }, [closePopover, opened])

  /**
   * В момент фокуса в текстовое поле у нас снимается выделение в тексте.
   * Чтобы это обойти, запоминаем текущий ранж, чтобы потом выставить выделение
   */
  const [range, rangeSetter] = useState<Range | undefined>(undefined)

  useEffect(() => {
    // console.log('LinkForm useEffect range', range)

    const s = document.getSelection()

    if (s && s.rangeCount > 0) {
      const r = s.getRangeAt(0)
      // Проверка на наличие ссылки в выбранном тексте. Если она есть - в поле ввода отобразить ссылку
      if (s.anchorNode) {
        const anchor = s.anchorNode.parentElement?.closest(
          'a'
        ) as HTMLAnchorElement | null
        if (anchor) {
          /**
           * Адрес как он записан: anchor.href превращает /about в абсолютный
           */
          linkSetter(anchor.getAttribute('href'))
        }
      }
      rangeSetter(r)
    }

    // return () => {
    //   console.log('LinkForm useEffect return range', range)
    // }
  }, [range])

  const [link, linkSetter] = useState<string | null>(null)

  /**
   * Сохранение ссылки
   */
  const saveLink = useCallback(() => {
    if (!link || !range) {
      return
    }

    /**
     * Восстанавливаем исходный ранж
     */
    const selection = document.getSelection()

    if (!selection) {
      console.error('Can not get selection')
      return
    }

    if (selection.rangeCount > 0) {
      selection.removeAllRanges()
    }

    selection.addRange(range)

    const result = document.execCommand('createLink', false, link)

    if (result) {
      /**
       * Страницы этого сайта открываются в той же вкладке,
       * внешние адреса — в новой с rel="noopener"
       */
      const anchor = selection.anchorNode?.parentElement?.closest('a')

      if (anchor instanceof HTMLAnchorElement) {
        applyLinkTarget(anchor, global.location?.origin)
      }
      /**
       * Снимаем все селекшены.
       * Действие не обязательное, но вроде так юзабельней.
       */
      selection.removeAllRanges()

      /**
       * Закрываем окошко
       */
      closePopover()
    } else {
      console.error('Can not create link')
    }

    return result
  }, [closePopover, link, range])

  /**
   * На изменение ссылки
   */
  const onChangeLink = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      linkSetter(event.target.value)
    },
    []
  )

  // const onClickLink = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
  //   linkSetter(event.currentTarget.dataset.link || null)
  // }, [])

  /**
   * Список ссылок
   */
  const [listElement, listElementRef] = useState<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!listElement) {
      return
    }

    const onClick = (event: MouseEvent) => {
      event.stopPropagation()

      if (event.target instanceof HTMLElement) {
        const item = event.target.closest<HTMLElement>('[data-link]')

        linkSetter(item?.dataset.link || null)
      }
    }

    listElement.addEventListener('click', onClick)

    return () => {
      listElement.removeEventListener('click', onClick)
    }
  }, [listElement])

  const mounted = useMountedRef()
  const inSiteFiles = !!context?.uploadSiteFile

  /**
   * Пока файл грузился, форму могли закрыть: ссылку ставить уже некуда
   */
  const onUpload = useCallback(
    (url: string) => {
      if (mounted.current) {
        linkSetter(url)
      } else {
        showFileNotApplied(inSiteFiles)
      }
    },
    [inSiteFiles, mounted]
  )

  const { uploader } = useUploader({
    onUpload,
    toSiteFiles: true,
  })

  return (
    <>
      <LinkFormStyled>
        <Grid
          container
          spacing={1}
          style={{
            margin: '0',
          }}
        >
          <Grid
            item
            xs={12}
            // onMouseDown={onMouseDown}
          >
            <LinkFormLinkWrapperStyled>
              <TextField
                variant="standard"
                value={link || ''}
                onChange={onChangeLink}
                label="Куда ведёт ссылка"
                placeholder="/about или https://…"
                fullWidth
                style={{
                  minWidth: '250px',
                  maxWidth: '350px',
                  marginRight: '20px',
                }}
              />{' '}
              {uploader}
              <PickSiteFileButton
                accept="any"
                current={link}
                onPick={onUpload}
                onOpenChange={onPickOpenChange}
                title="Из файлов"
              />
            </LinkFormLinkWrapperStyled>

            <LinkFormLinksListStyled ref={listElementRef}>
              {context?.linksList?.length ? (
                <div className="links-title">Страницы сайта</div>
              ) : null}
              {context?.linksList?.map((n) => {
                if (!n.uri) {
                  return null
                }

                return (
                  <div
                    key={n.id}
                    className="links-item"
                    data-link={n.uri}
                    role="button"
                  >
                    <span className="links-item-name">{n.name || n.uri}</span>{' '}
                    <span className="links-item-uri">{n.uri}</span>
                  </div>
                )
              })}
            </LinkFormLinksListStyled>
          </Grid>
          <Grid item xs={12}></Grid>
          <Button
            size="small"
            disabled={!link || !range}
            onClick={saveLink}
            variant="raised"
          >
            Сохранить
          </Button>

          {/* <Button
            size="small"
            disabled={!link || !range}
            onClick={saveLink}
            variant="raised"
          >
            Сохранить
          </Button> */}
        </Grid>
      </LinkFormStyled>
    </>
  )
}
