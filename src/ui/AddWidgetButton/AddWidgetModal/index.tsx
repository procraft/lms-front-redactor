import React, { useCallback, useContext, useMemo, useState } from 'react'
import ReactDOM from 'react-dom'
import { RedactorComponentObject } from '../../..'
import { InsertPlace } from '../../../hooks/useAddComponent/interfaces'
import {
  insertComponent,
  getSelectionTarget,
  resolveInsertPlace,
} from '../../../helpers/componentsTree'
import {
  resolveOperationTarget,
  useParentOperations,
} from '../../../hooks/useRedactorRenderComponents/ParentContext'
import { requestSelectObject } from '../../../FrontEditor/Context'
// import { AddHeadWidgetButton } from './buttons/AddHead'
import { AddButtonWidgetButton } from './buttons/AddButton'
import { AddWidgetButtonCourse } from './buttons/AddWidgetButtonCourse'
import { AddImageWidgetButton } from './buttons/AddImageWidgetButton'
import { AddVideoWidgetButton } from './buttons/AddVideoWidgetButton'
import { AddWidgetModalContext } from './Context'
import { AddWidgetModalProps } from './interfaces'
import { AddWidgetModalStyled } from './styles'
import { AddWidgetModalSavedBlocks } from './tabs/Saved'
import { EditorBlockTitleH1 } from './buttons/EditorBlockTitleH1'
import { EditorBlockTitleH2 } from './buttons/EditorBlockTitleH2'
import { EditorBlockText } from './buttons/EditorBlockText'
import { EditorBlockAccordionButton } from './buttons/EditorBlockAccordion'

enum TabState {
  default = 'default',
  saved = 'saved',
}

/**
 * Модалка выбора и вставки виджета
 */
export const AddWidgetModal: React.FC<AddWidgetModalProps> = ({
  object,
  updateObject,
  closeHandler,
  parent,
  updateParent,
  allowChildComponents = true,
}) => {
  const context = useContext(AddWidgetModalContext)

  /**
   * Добавляем дочерний компонент
   */
  const parentOperations = useParentOperations(parent, updateParent)

  const addComponent = useCallback(
    (component: RedactorComponentObject) => {
      const place = resolveInsertPlace(object, {
        allowChildComponents,
        hasParent: !!parentOperations,
      })

      if (place === null) {
        return
      }

      /**
       * Новый элемент сразу выделяем и прокручиваем к нему
       */
      requestSelectObject(getSelectionTarget(component))

      if (place === InsertPlace.Child) {
        return updateObject(object, {
          components: insertComponent(object.components, -1, place, component),
        })
      }

      /**
       * В заголовок, текст, кнопку, картинку вкладывать блоки нельзя:
       * новый элемент встаёт сразу после них на том же уровне
       */
      const target = resolveOperationTarget(object, parentOperations)

      if (!target) {
        return
      }

      return target.operations.setComponents(
        insertComponent(
          target.operations.getObject().components,
          target.index,
          place,
          component
        )
      )
    },
    [allowChildComponents, object, parentOperations, updateObject]
  )

  const buttons = useMemo(() => {
    return context?.buttons.map((Button, index) => {
      return (
        <Button
          key={index}
          closeHandler={closeHandler}
          object={object}
          // updateObject={updateObject}
          addComponent={addComponent}
        />
      )
    })
  }, [addComponent, closeHandler, context?.buttons, object])

  const [tab] = useState<TabState>(TabState.default)

  // const onTabClick = useCallback<NonNullable<ButtonProps['onClick']>>(
  //   (event) => {
  //     if (event.target instanceof HTMLButtonElement) {
  //       tabSetter(event.target.value as TabState)
  //     }
  //   },
  //   []
  // )

  const tabs = useMemo(() => {
    let tabContent: JSX.Element | null = null
    const props = { addComponent, object, closeHandler }

    switch (tab) {
      case TabState.default:
        tabContent = (
          <div role="secondaryButtons" className="vidgets">
            <EditorBlockTitleH1 {...props} />
            <EditorBlockTitleH2 {...props} />
            <EditorBlockText {...props} />
            <AddImageWidgetButton {...props} />
            <AddVideoWidgetButton {...props} />
            {/* убрала возможность добавлять компонент Head, т.к. он добавлялся пустым */}
            {/* <AddHeadWidgetButton {...props} /> */}
            <AddButtonWidgetButton {...props} />
            <AddWidgetButtonCourse {...props} />
            <EditorBlockAccordionButton {...props} />
            {/* Slider убран из списка: компонент — заглушка */}
            {/* Элементы приложения (например, «Список курсов») */}
            {buttons}
          </div>
        )
        break

      case TabState.saved:
        tabContent = (
          <AddWidgetModalSavedBlocks
            closeHandler={closeHandler}
            object={object}
            addComponent={addComponent}
          />
        )
        break
    }

    return (
      <>
        {/*
        <Tabs value={tab}>
          {[
            {
              value: TabState.default,
              label: 'Системные',
            },
            {
              value: TabState.saved,
              label: 'Блоки',
            },
          ].map((n) => {
            return (
              <Button
                key={n.value}
                value={n.value}
                onClick={onTabClick}
                className={tab === n.value ? 'btn active' : 'btn'}
              >
                {n.label}
              </Button>
            )
          })}
        </Tabs>
        */}
        {tabContent}
      </>
    )
  }, [
    addComponent,
    buttons,
    closeHandler,
    object,
    // onTabClick,
    tab,
  ])

  return useMemo(() => {
    return ReactDOM.createPortal(
      <AddWidgetModalStyled
        modal
        preventClickEvent
        title="Добавить элемент"
        closeHandler={closeHandler}
        moveable
        role="redactor--modal"
      >
        {tabs}
      </AddWidgetModalStyled>,
      document.body
    )
  }, [closeHandler, tabs])
}
