import React, { useCallback, useContext, useEffect, useMemo } from 'react'
import NextHead from 'next/head'
import useRedactorComponentInit from '../../hooks/useRedactorComponentInit'
import { useRedactorComponentRef } from '../../hooks/useRedactorComponentRef'
import useRedactorRenderComponents from '../../hooks/useRedactorRenderComponents'
import { RedactorComponent } from '../../RedactorComponent/interfaces'
import { redactor2ComponentAttributes } from '../../styles'
import { RawHtmlTag } from './RawHtmlTag'
import { isValidTagName, mergeClassNames, normalizeStyleProp } from './helpers'
import { LmsFrontRedactorContext } from '../../Context'
import { PLACEHOLDER_NODE_PROP } from '../../helpers/placeholderNode'
import {
  getLinkButtonAttributes,
  isLinkButton,
  omitLinkButtonProps,
} from '../../helpers/buttonLink'
import { isAccordionList, isAccordionNode } from '../../helpers/accordion'

export const HtmlTag: RedactorComponent = ({
  object,
  updateObject,
  inEditMode,
  wrapperContainer,
  children: _children,
  parent,
  updateParent,
  isDirty,
  updateTemplate,
  tagsDisabled,
  // ...other
}) => {
  _children

  /**
   * Редакторский хром из контекста. Без него (просмотр сайта, хром ещё не
   * загружен) выводится только содержимое тега.
   */
  const context = useContext(LmsFrontRedactorContext)
  const chrome = context?.editorChrome
  const shell = context?.shell
  const editors = useMemo(
    () => ({
      ...chrome?.HtmlTagEditors,
      ContentEditable: chrome?.HtmlTagContentEditable,
    }),
    [chrome]
  )

  const {
    tag: Tag,
    text,
    className: ownClassName,
    /**
     * HTML-атрибут `class` из старых данных: React ждёт className и
     * ругается на class. В DOM тот же атрибут class.
     */
    class: classAttribute,
    query: _query,
    first: _first,
    [PLACEHOLDER_NODE_PROP]: placeholder,
    ...ownTagProps
  } = object.props

  const componentClassName = useMemo(
    () => mergeClassNames(ownClassName, classAttribute),
    [ownClassName, classAttribute]
  )

  /**
   * Подсказка пустого текста нужна только в правке (её показывает CSS)
   */
  const rawTagProps = useMemo(
    () =>
      inEditMode && placeholder
        ? { ...ownTagProps, [PLACEHOLDER_NODE_PROP]: placeholder }
        : ownTagProps,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [object.props, inEditMode]
  )

  /**
   * Строковый style из HTML роняет React, поэтому переводим его в объект
   */
  const tagProps = useMemo(
    () =>
      rawTagProps.style === undefined
        ? rawTagProps
        : { ...rawTagProps, style: normalizeStyleProp(rawTagProps.style) },
    [rawTagProps]
  )

  _query
  _first

  const { ref, element, active, activeSetter } =
    useRedactorComponentRef<HTMLElement>()

  const isVideo = typeof Tag === 'string' && Tag.toLowerCase() === 'video'
  const { muted } = object.props

  /**
   * React не выводит атрибут muted у video, а без него браузер не запускает
   * автовоспроизведение. Нужно и при просмотре сайта, поэтому не в хроме.
   */
  useEffect(() => {
    if (!element || !isVideo) {
      return
    }

    if (muted !== undefined) {
      element.setAttribute('muted', muted)
    } else {
      element.removeAttribute('muted')
    }
  }, [element, isVideo, muted])

  const { hoverable, canContentEditable, allowChildComponents } =
    useMemo(() => {
      let hoverable = true
      let canContentEditable = true
      let allowChildComponents = true

      if (inEditMode) {
        if (typeof Tag === 'string') {
          const tagName = Tag.toLowerCase()

          switch (tagName) {
            case 'script':
            case 'style':
            case 'link':
            case 'img':
            case 'video':
            case 'button':
              hoverable = true
              break

            default:
          }

          switch (tagName) {
            case 'script':
            case 'style':
            case 'link':
            case 'img':
            case 'button':
            case 'video':
              canContentEditable = false
              break

            default:
          }

          switch (tagName) {
            case 'script':
            case 'style':
            case 'link':
            case 'img':
            case 'video':
              allowChildComponents = false
              break

            default:
          }
        }
      }

      return { hoverable, canContentEditable, allowChildComponents }
    }, [Tag, inEditMode])

  const {
    wrapperContent,
    hovered: _hovered,
    showHiddenTags,
    ...otherInitProps
    // TODO этот кух не понимает HTMLDivElement | HTMLAnchorElement, а HTMLElement дает ошибку типа при передачи в анкор
  } = useRedactorComponentInit({
    object,
    updateObject,
    wrapperContainer,
    parent,
    updateParent,
    element,
    active,
    activeSetter,
    hoverable,
    canEditHTML: true,
    isDirty,
    updateTemplate,
    allowChildComponents,
    hasSettings:
      inEditMode &&
      typeof Tag === 'string' &&
      ['img', 'button', 'video'].includes(Tag.toLowerCase()),
  })

  _hovered

  const closeHandler = useCallback(() => {
    return activeSetter(false)
  }, [activeSetter])

  const childrenContent = useRedactorRenderComponents({
    object,
    updateObject,
    inEditMode,
    wrapperContainer,
    tagsDisabled,
  })

  const content = useMemo<JSX.Element | null>(() => {
    const { Video: VideoEditor } = editors

    if (!Tag) {
      return <>{text}</>
    }

    /**
     * Невалидное имя тега (например, с пробелом) роняет createElement и всю страницу.
     * Выводим только содержимое.
     */
    if (!isValidTagName(Tag)) {
      // eslint-disable-next-line no-console
      console.error('HtmlTag: invalid tag name', Tag)

      return <>{object.props.children || childrenContent}</>
    }

    const tagLower = Tag.toLowerCase()

    const isRawHtmlBlock = object.props['data-raw-html'] !== undefined

    if (isRawHtmlBlock && !inEditMode) {
      return <RawHtmlTag object={object} />
    }

    const renderSimpleTag = () => {
      const extraProps = (() => {
        if (['link', 'meta'].includes(tagLower)) return null
        let __html = object.components?.[0]?.props.text ?? ''
        // добавила проверку чтобы при создании нового компонента, в него можно было добавлять теги style и script
        if (tagLower === 'style' || tagLower === 'script')
          __html = text ?? __html
        return { dangerouslySetInnerHTML: { __html } }
      })()

      /**
       * Как раньше: собственный className служебные теги не получают,
       * атрибут class из данных — да
       */
      const simpleClassName =
        typeof classAttribute === 'string' ? classAttribute : undefined

      return React.createElement(Tag, {
        ...tagProps,
        className: simpleClassName,
        ...extraProps,
      })
    }

    const tagPropsExt = {
      className: componentClassName,
      controls: undefined,
      ...tagProps,
    }

    // Если нужно что-то отрендерить в <head>, ищем атрибут "data-head"
    const renderToHead = Object.prototype.hasOwnProperty.call(
      tagProps,
      'data-head'
    )

    // Возможность отключить какие-то теги через hash, например '#no-script'
    if (tagsDisabled?.has(tagLower)) {
      return null
    }

    if (renderToHead && !inEditMode) {
      return <NextHead>{renderSimpleTag()}</NextHead>
    }

    switch (tagLower) {
      case 'title':
        return renderSimpleTag()
      case 'script':
        return renderSimpleTag()
      // https://github.com/vercel/next.js/issues/21862
      case 'style':
        return renderSimpleTag()

      case 'video': {
        return (
          <>
            <video
              {...tagPropsExt}
              ref={ref as React.LegacyRef<HTMLVideoElement> | undefined}
              controls={
                inEditMode && !childrenContent
                  ? undefined
                  : tagPropsExt.controls
              }
            >
              {childrenContent}
            </video>
            {VideoEditor ? (
              <VideoEditor
                // {...renderProps}
                ref={undefined}
                // forwardedRef={renderProps.ref}
                forwardedRef={ref}
                object={object}
                updateObject={updateObject}
                active={active}
                closeHandler={closeHandler}
                element={element}
              />
            ) : null}
          </>
        )
      }

      default:
    }

    // TODO надо будет перепроверить логику на предмет ошибок
    /**
     * Если у компонента есть props.children, то выводим props.children
     */

    /**
     * Новая кнопка с адресом — ссылка `<a href>` (см. helpers/buttonLink).
     * В правке новая кнопка — `<a>` и без адреса, служебные признаки остаются.
     */
    const linkButton =
      tagLower === 'button' ? getLinkButtonAttributes(object.props) : null

    if (
      linkButton ||
      (inEditMode && tagLower === 'button' && isLinkButton(object.props))
    ) {
      return (
        <a
          ref={ref as React.LegacyRef<HTMLAnchorElement> | undefined}
          {...(inEditMode ? tagPropsExt : omitLinkButtonProps(tagPropsExt))}
          {...linkButton}
        >
          {object.props.children || childrenContent}
        </a>
      )
    }

    // Добавила пустой обьект для хранения функции
    let clickProp = {}
    // Проверяем тег элемента
    if (tagLower === 'button') {
      // Если элемент кнопка и у него есть аттрибут data-href, то добавляем функцию перехода по ссылке, указанной пользователем
      if (object.props['data-href']) {
        if (!inEditMode) {
          clickProp = {
            onClick: () => {
              window.location.href = object.props['data-href']
            },
          }
        }
      }
    }

    /**
     * «+ Добавить вопрос» после последнего пункта раскрывающегося блока:
     * только в правке, из хрома
     */
    const AccordionAddItem =
      inEditMode &&
      (shell === 'v2' ? isAccordionList(object) : isAccordionNode(object))
        ? chrome?.AccordionAddItem
        : undefined

    return (
      <Tag
        // @ts-expect-error
        ref={ref as (el: any) => void}
        {...tagPropsExt}
        // Добавляем клик
        {...clickProp}
      >
        {AccordionAddItem ? (
          <>
            {object.props.children || childrenContent}
            <AccordionAddItem object={object} updateObject={updateObject} />
          </>
        ) : (
          object.props.children || childrenContent
        )}
      </Tag>
    )
  }, [
    Tag,
    componentClassName,
    classAttribute,
    tagProps,
    ref,
    object,
    childrenContent,
    text,
    inEditMode,
    updateObject,
    active,
    closeHandler,
    element,
    tagsDisabled,
    editors,
    chrome,
    shell,
  ])

  // TODO: Было: Пока отключил этот перехватчик, но надо будет понаблюдать (за кнопками, селектами и т.п.)
  // Стало: Перепроверить, не перехватывается.
  // Цель: video
  const preventDefault = useCallback((event: React.MouseEvent) => {
    if (process.env.NODE_ENV === 'development') {
      // eslint-disable-next-line no-console
      console.log('preventDefault event', event)
    }
    event.preventDefault()
  }, [])

  return useMemo(() => {
    const {
      Img: ImgEditor,
      Button: ButtonEditor,
      Style: StyleEditor,
      Script: ScriptEditor,
      RelStylesheet: RelStylesheetEditor,
      ContentEditable: ContentEditableEditor,
    } = editors

    // return content;

    if (
      !content ||
      // !inEditMode ||
      !object.props.tag ||
      typeof content !== 'object'
    ) {
      return content
    }

    const renderProps = {
      ref,
      ...tagProps,
      ...otherInitProps,
      [redactor2ComponentAttributes.component]: 'HtmlTag',
      [redactor2ComponentAttributes.tag]: object.props.tag,
    }
    if (inEditMode) {
      Object.assign(renderProps, { onClick: preventDefault })
    }

    // let elementContent: JSX.Element = React.cloneElement(content, renderProps)
    let elementContent: JSX.Element = content

    if (inEditMode) {
      switch (object.props.tag) {
        case 'style':
          if (!showHiddenTags) {
            return content
          }

          if (!StyleEditor) {
            break
          }

          elementContent = (
            <StyleEditor
              {...renderProps}
              ref={undefined}
              forwardedRef={renderProps.ref}
              object={object}
              updateObject={updateObject}
              active={active}
              closeHandler={closeHandler}
              element={element}
            >
              {content}
            </StyleEditor>
          )

          break

        case 'script':
          if (!showHiddenTags) {
            return content
          }

          if (!ScriptEditor) {
            break
          }

          elementContent = (
            <>
              <ScriptEditor
                {...renderProps}
                ref={undefined}
                forwardedRef={renderProps.ref}
                object={object}
                updateObject={updateObject}
                active={active}
                closeHandler={closeHandler}
                element={element}
              >
                {content}
              </ScriptEditor>
            </>
          )
          break

        case 'link':
          if (!showHiddenTags) {
            return content
          }

          if (!RelStylesheetEditor) {
            break
          }

          elementContent = (
            <>
              {content}
              <RelStylesheetEditor
                {...renderProps}
                ref={undefined}
                forwardedRef={renderProps.ref}
                object={object}
                updateObject={updateObject}
                active={active}
              />
            </>
          )
          break

        case 'img':
          if (!ImgEditor) {
            break
          }

          elementContent = (
            <>
              <ImgEditor
                {...renderProps}
                ref={undefined}
                forwardedRef={renderProps.ref}
                object={object}
                updateObject={updateObject}
                active={active}
                closeHandler={closeHandler}
                element={element}
              >
                {content}
              </ImgEditor>
            </>
          )
          break

        case 'button':
          if (!ButtonEditor) {
            break
          }

          elementContent = (
            <>
              <ButtonEditor
                {...renderProps}
                ref={undefined}
                forwardedRef={renderProps.ref}
                object={object}
                updateObject={updateObject}
                active={active}
                closeHandler={closeHandler}
                element={element}
              >
                {content}
              </ButtonEditor>
            </>
          )
          break

        // case 'video':
        //   elementContent = (
        //     <>
        //       <VideoWrapper
        //         {...renderProps}
        //         ref={undefined}
        //         forwardedRef={renderProps.ref}
        //         object={object}
        //         updateObject={updateObject}
        //         active={active}
        //         closeHandler={closeHandler}
        //         element={element}
        //       >
        //         {content}
        //       </VideoWrapper>
        //     </>
        //   )
        //   break

        default:
      }
    }

    return (
      <>
        {wrapperContent}
        {elementContent}
        {inEditMode && canContentEditable && ContentEditableEditor ? (
          <ContentEditableEditor
            active={active}
            element={element}
            canContentEditable={canContentEditable}
            activeSetter={activeSetter}
            object={object}
            updateObject={updateObject}
          />
        ) : null}
      </>
    )
  }, [
    content,
    object,
    ref,
    tagProps,
    otherInitProps,
    preventDefault,
    inEditMode,
    wrapperContent,
    canContentEditable,
    showHiddenTags,
    updateObject,
    active,
    closeHandler,
    element,
    activeSetter,
    editors,
  ])
}
