import React, { useCallback, useContext, useMemo, useState } from 'react'
import { TextField } from '@procraft/ui/dist/form/TextField'
import { Button } from '@procraft/ui/dist/Button'
import { ColorResult, SketchPicker } from 'react-color'
import { LmsFrontRedactorContext } from '../../../Context'
import { useOnChangeStyles } from '../../../hooks/useOnChangeStyles'
import { PickSiteFileButton } from '../../../ui/PickSiteFileButton'
import { useUploader } from '../../../hooks/useUploader'
import { useApplyFile } from '../../../hooks/useApplyFile'
import { HtmlTagPropertiesProps } from './interfaces'
import { RedactorComponentObject } from '../../../RedactorComponent/interfaces'
import { ButtonAction } from './ButtonAction'
import { PropertiesLayout } from './styles'
import { isLinkButton, NEW_TAB_PROP } from '../../../helpers/buttonLink'

const PRESET_COLORS = [
  '#2563eb',
  '#7c3aed',
  '#db2777',
  '#dc2626',
  '#f97316',
  '#facc15',
  '#22c55e',
  '#14b8a6',
]

const linkPatch = (
  button: Readonly<RedactorComponentObject>,
  value: string
): Partial<RedactorComponentObject> => ({
  components: [
    {
      name: 'HtmlTag',
      component: 'HtmlTag',
      props: {
        ...button.components[0]?.props,
        href: value,
      },
      components: [],
    },
  ],
  props: {
    ...button.props,
    // Аттрибут для перехода по клику в режиме просмотра
    'data-href': value,
  },
})

/**
 * Свойства кнопки: текст, куда ведёт, размеры и цвета.
 * Текст и адрес лежат в единственном дочернем HtmlTag кнопки.
 */
export const ButtonProperties: React.FC<HtmlTagPropertiesProps> = ({
  object,
  updateObject,
  parentOps,
  pickFile,
  layout = 'panel',
}) => {
  const [backgroundColor, setBackgroundColor] = useState(false)
  const [textColor, setTextColor] = useState(false)

  const childProps = object.components[0]?.props ?? {}

  const toggleBgColor = useCallback((event: MouseEvent) => {
    if (event.target instanceof HTMLButtonElement) {
      setBackgroundColor((backgroundColor) => !backgroundColor)
    }
  }, [])

  const toggleTextColor = useCallback((event: MouseEvent) => {
    if (event.target instanceof HTMLButtonElement) {
      setTextColor((textColor) => !textColor)
    }
  }, [])

  const { onChangeStyles } = useOnChangeStyles({
    object,
    updateObject,
  })

  const onChangeValue = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value
      updateObject(object, {
        components: [
          {
            name: 'HtmlTag',
            component: 'HtmlTag',
            props: {
              ...object.components[0]?.props,
              text: value,
            },
            components: [],
          },
        ],
      })
    },
    [object, updateObject]
  )

  const setLink = useCallback(
    (value: string) => {
      updateObject(object, linkPatch(object, value))
    },
    [object, updateObject]
  )

  const applyFile = useApplyFile({
    object,
    updateObject,
    parentOps,
    toSiteFiles: true,
  })

  const setFile = useCallback(
    (url: string) => applyFile((node) => linkPatch(node, url)),
    [applyFile]
  )

  const onChangeLink = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setLink(event.target.value)
    },
    [setLink]
  )

  /**
   * Выбор страницы сайта из списка
   */
  const onSelectPage = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      if (event.target.value) {
        setLink(event.target.value)
      }
    },
    [setLink]
  )

  const newTab = !!object.props[NEW_TAB_PROP]

  const onChangeNewTab = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const props = { ...object.props }

      delete props[NEW_TAB_PROP]

      updateObject(object, {
        props: event.target.checked ? { ...props, [NEW_TAB_PROP]: 'true' } : props,
      })
    },
    [object, updateObject]
  )

  const context = useContext(LmsFrontRedactorContext)

  /**
   * Файл с компьютера для ссылки кнопки — только в файлы сайта: без загрузчика
   * приложения кнопки нет, как и раньше
   */
  const { uploader } = useUploader({
    onUpload: setFile,
    title: 'Загрузить файл с компьютера',
    toSiteFiles: true,
  })

  const pages = useMemo(
    () => context?.linksList?.filter((n) => !!n.uri) ?? [],
    [context?.linksList]
  )

  const onChangeColor = useCallback(
    (name: string) => (color: ColorResult) => {
      updateObject(object, {
        props: {
          ...object.props,
          style: {
            ...object.props.style,
            [name]: color.hex,
          },
        },
      })
    },
    [object, updateObject]
  )

  const studio = context?.shell === 'v2' && layout === 'panel'
  const href = studio ? object.props['data-href'] ?? childProps.href ?? '' : childProps.href
  const files = (
    <>
        <PickSiteFileButton
          className="btn-pick-file"
          accept="any"
          current={href}
          onPick={setFile}
          title="Файл из файлов сайта"
          pickFile={pickFile}
        />
        {context?.uploadSiteFile ? (
          <div className="btn-upload-file">{uploader}</div>
        ) : null}
    </>
  )
  const pagePicker = pages.length ? (
          <label className="btn-page-select">
            Страница сайта
            <select
              value={pages.find((n) => n.uri === href)?.uri ?? ''}
              onChange={onSelectPage}
            >
              <option value="">Выберите страницу…</option>
              {pages.map((n) => (
                <option key={n.id} value={n.uri ?? ''}>
                  {n.name || n.uri} ({n.uri})
                </option>
              ))}
            </select>
          </label>
        ) : null

  return (
    <PropertiesLayout layout={layout} className="button-properties">
      <div className="controls">
        <TextField
          className="btn-width"
          fullWidth
          value={childProps.text || ''}
          title="Текст кнопки"
          onChange={onChangeValue}
          placeholder="Например, Записаться"
        />
        {studio ? (
          <ButtonAction href={String(href)} setLink={setLink} pages={pages}
            files={files} pagePicker={pagePicker} />
        ) : (
          <>
        <TextField
          className="btn-width"
          fullWidth
          value={childProps.href || ''}
          title="Куда ведёт кнопка"
          onChange={onChangeLink}
          placeholder="/about или https://…"
        />
            {files}
            {pagePicker}
          </>
        )}
        {/* Только у новой кнопки-ссылки: старая выводится <button> с JS */}
        {isLinkButton(object.props) ? (
          <label className="btn-new-tab">
            <input
              type="checkbox"
              checked={newTab}
              onChange={onChangeNewTab}
            />
            Открывать в новой вкладке
          </label>
        ) : null}
        <TextField
          className="btn-width"
          fullWidth
          title="Размер текста"
          name="fontSize"
          value={object.props.style?.fontSize || ''}
          onChange={onChangeStyles}
          placeholder="Например, 16px"
        />
        <div className="btn-width">
          <TextField
            className="btn-input"
            value={object.props.style?.width || ''}
            title="Ширина кнопки"
            name="width"
            onChange={onChangeStyles}
            placeholder="200px или 100%"
          />
          <TextField
            className="btn-input"
            value={object.props.style?.maxWidth || ''}
            title="Макс. ширина"
            name="maxWidth"
            onChange={onChangeStyles}
            placeholder="200px или 100%"
          />
        </div>

        <div className="btn-colors">
          <div className="color-input">
            <label>Цвет фона</label>
            <Button
              style={{
                backgroundColor: object.props.style?.backgroundColor,
              }}
              className="color-block"
              onClick={toggleBgColor}
            />
          </div>
          <div
            className="color-picker-popover"
            style={{
              position: 'absolute',
              zIndex: 550,
              bottom: -260,
              left: -50,
            }}
          >
            {backgroundColor ? (
              <SketchPicker
                className="color-block-picker"
                presetColors={PRESET_COLORS}
                disableAlpha={true}
                color={object.props.style?.backgroundColor}
                onChangeComplete={onChangeColor('backgroundColor')}
              />
            ) : null}
          </div>

          <div className="color-input">
            <label>Цвет текста</label>
            <Button
              style={{
                backgroundColor: object.props.style?.color,
              }}
              className="color-block"
              onClick={toggleTextColor}
            />
          </div>
          <div
            className="color-picker-popover"
            style={{
              position: 'absolute',
              zIndex: 50,
              bottom: -260,
              right: -51,
            }}
          >
            {textColor ? (
              <SketchPicker
                className="color-block-picker"
                presetColors={PRESET_COLORS}
                disableAlpha={true}
                color={object.props.style?.color}
                onChangeComplete={onChangeColor('color')}
              />
            ) : null}
          </div>
        </div>
      </div>
    </PropertiesLayout>
  )
}
