import React, { useCallback, useContext, useMemo, useState } from 'react'
import { RedactorComponentObject } from '../../../RedactorComponent/interfaces'
import type { CatalogItem } from '../../../catalog/insertPlace'
import { AddButtonWidgetButton } from './buttons/AddButton'
import { AddWidgetButtonCourse } from './buttons/AddWidgetButtonCourse'
import { AddImageWidgetButton } from './buttons/AddImageWidgetButton'
import { AddVideoWidgetButton } from './buttons/AddVideoWidgetButton'
import { EditorBlockTitleH1 } from './buttons/EditorBlockTitleH1'
import { EditorBlockTitleH2 } from './buttons/EditorBlockTitleH2'
import { EditorBlockText } from './buttons/EditorBlockText'
import { EditorBlockAccordionButton } from './buttons/EditorBlockAccordion'
import { AddWidgetModalContext } from './Context'
import { AddWidgetButtonButtonProps } from './buttons/interfaces'
import { SECTION_LAYOUTS } from '../../../hooks/useRedactorComponentInit/RedactorComponentWrapper/AddBlockModal2/layouts'
import { AddBlockModal2ButtonStyled } from '../../../hooks/useRedactorComponentInit/RedactorComponentWrapper/AddBlockModal2/Button/styles'
import { LayoutPreview } from '../../../hooks/useRedactorComponentInit/RedactorComponentWrapper/AddBlockModal2/LayoutPreview'
import { AddWidgetCatalogStyled } from './styles'

export type AddWidgetCatalogProps = {
  /**
   * Выбран элемент или раскладка. Вставляет вызывающий: окно v1 — своим
   * addComponent, панель v2 — insertFromCatalog(resolveCatalogInsertPlace(…))
   */
  onPick: (item: CatalogItem) => void

  /**
   * Выделенный компонент: кнопкам каталога (их проп object)
   */
  object?: RedactorComponentObject

  /**
   * Кнопки каталога вызывают его после выбора (окно v1 закрывается)
   */
  closeHandler?: () => void

  /**
   * panel (по умолчанию) — вкладки «Элементы» и «Раскладки», сетка по 2 для
   * панели 292 px; modal — только элементы списком, разметка окна v1
   */
  layout?: 'panel' | 'modal'

  /**
   * Открытая вкладка, управляемо. Задан — каталог показывает её и сообщает о
   * нажатии через onTabChange, свою вкладку не хранит. Так приложение открывает
   * «Раскладки» у уже открытой панели (линия «+ Добавить секцию»).
   */
  tab?: CatalogTabName

  /**
   * Вкладка при монтировании, если tab не задан
   */
  initialTab?: CatalogTabName

  /**
   * Нажата вкладка (и в управляемом, и в неуправляемом режиме)
   */
  onTabChange?: (tab: CatalogTabName) => void
}

export type CatalogTabName = 'elements' | 'layouts'

const CatalogTab = {
  elements: 'elements',
  layouts: 'layouts',
} as const

const noop = () => undefined

/**
 * Стрелки переводят фокус между пунктами меню каталога (role="menu")
 */
function onMenuKeyDown(event: React.KeyboardEvent<HTMLElement>) {
  const step =
    event.key === 'ArrowDown' || event.key === 'ArrowRight'
      ? 1
      : event.key === 'ArrowUp' || event.key === 'ArrowLeft'
      ? -1
      : 0

  if (!step) {
    return
  }

  const items = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]')
  )
  const index = items.indexOf(document.activeElement as HTMLElement)
  const next = items[(index + step + items.length) % items.length]

  if (next) {
    event.preventDefault()
    next.focus()
  }
}

const EMPTY_OBJECT: RedactorComponentObject = {
  name: 'Section',
  component: 'Section',
  props: {},
  components: [],
}

/**
 * Тело каталога «Добавить»: без окна. Окно v1 (AddWidgetModal) и левая
 * панель v2 выводят один и тот же каталог.
 */
export const AddWidgetCatalog: React.FC<AddWidgetCatalogProps> = ({
  onPick,
  object = EMPTY_OBJECT,
  closeHandler = noop,
  layout = 'panel',
  tab: controlledTab,
  initialTab = CatalogTab.elements,
  onTabChange,
}) => {
  const context = useContext(AddWidgetModalContext)

  const addComponent = useCallback(
    (component: RedactorComponentObject) =>
      onPick({ kind: 'element', component }),
    [onPick]
  )

  const elements = useMemo(() => {
    const props: AddWidgetButtonButtonProps = {
      addComponent,
      object,
      closeHandler,
    }

    return (
      <div
        role="menu"
        aria-label="Элементы"
        className="vidgets"
        onKeyDown={onMenuKeyDown}
      >
        <EditorBlockTitleH1 {...props} />
        <EditorBlockTitleH2 {...props} />
        <EditorBlockText {...props} />
        <AddImageWidgetButton {...props} />
        <AddVideoWidgetButton {...props} />
        {/* убрала возможность добавлять компонент Head, т.к. он добавлялся пустым */}
        <AddButtonWidgetButton {...props} />
        <AddWidgetButtonCourse {...props} />
        <EditorBlockAccordionButton {...props} />
        {/* Slider убран из списка: компонент — заглушка */}
        {/* Элементы приложения (например, «Список курсов») */}
        {context?.buttons.map((Button, index) => (
          <Button key={index} {...props} />
        ))}
      </div>
    )
  }, [addComponent, closeHandler, context?.buttons, object])

  const [ownTab, ownTabSetter] = useState<CatalogTabName>(initialTab)

  const tab = controlledTab ?? ownTab

  const onTabClick = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const value = event.currentTarget.value as CatalogTabName

      ownTabSetter(value)
      onTabChange?.(value)
    },
    [onTabChange]
  )

  const onLayoutClick = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const layout = SECTION_LAYOUTS[Number(event.currentTarget.value)]

      if (layout) {
        onPick({ kind: 'layout', component: layout.component })
      }
    },
    [onPick]
  )

  const layouts = useMemo(() => {
    if (layout === 'modal' || tab !== CatalogTab.layouts) {
      return null
    }

    return (
      <div
        className="layouts"
        role="menu"
        aria-label="Раскладки"
        onKeyDown={onMenuKeyDown}
      >
        {SECTION_LAYOUTS.map(({ title, component }, index) => (
          <AddBlockModal2ButtonStyled
            key={index}
            as="button"
            type="button"
            title={title}
            role="menuitem"
            value={index}
            onClick={onLayoutClick}
          >
            <span className="caption">{title}</span>
            <LayoutPreview component={component} />
          </AddBlockModal2ButtonStyled>
        ))}
      </div>
    )
  }, [layout, onLayoutClick, tab])

  if (layout === 'modal') {
    return elements
  }

  return (
    <AddWidgetCatalogStyled lang="ru">
      <div role="tablist" className="tabs">
        {[
          { value: CatalogTab.elements, label: 'Элементы' },
          { value: CatalogTab.layouts, label: 'Раскладки' },
        ].map(({ value, label }) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={tab === value}
            value={value}
            className={tab === value ? 'tab active' : 'tab'}
            onClick={onTabClick}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === CatalogTab.elements ? elements : layouts}
    </AddWidgetCatalogStyled>
  )
}
