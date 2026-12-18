import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
} from 'react'
import { useState } from 'react'
import {
  RedactorComponentUpdatedObjectEventDetail,
  RedactorComponentUpdateObjectEventDetail,
} from '../../../FrontEditor/Context'
import { useTemplateQuery } from '../../../gql/template'
import { useUpdateLandingTemplateMutation } from '../../../gql/updateLandingTemplate'
import { RedactorComponentProps } from '../../../RedactorComponent/interfaces'
import { SavedBlockProps } from './interfaces'

/**
 * Событие результата сохранения шаблона. Имя совпадает с TEMPLATE_SAVE_RESULT_EVENT лендинга
 * (src/components/Landing/RootTemplate/RedactorHelpers/editorMessages.ts): кнопка «Сохранить»
 * ждёт результат от каждого сохраняемого шаблона.
 */
export const TEMPLATE_SAVE_RESULT_EVENT = 'redactorTemplateSaveResultEvent'

function dispatchTemplateSaveResult(detail: { error?: unknown }) {
  document.dispatchEvent(
    new CustomEvent(TEMPLATE_SAVE_RESULT_EVENT, { detail })
  )
}

/**
 * Предел вложенности сохранённых блоков, как LINKED_TEMPLATES_MAX_DEPTH в лендинге
 */
export const SAVED_BLOCK_MAX_DEPTH = 5

/**
 * id сохранённых блоков-предков текущего узла
 */
const SavedBlockAncestorsContext = createContext<readonly string[]>([])

/**
 * Блок, вложенный сам в себя (напрямую или через другие блоки), рендерился бы бесконечно.
 * Такой блок и блок глубже SAVED_BLOCK_MAX_DEPTH не выводим.
 */
export const SavedBlock: React.FC<SavedBlockProps> = (props) => {
  const ancestors = useContext(SavedBlockAncestorsContext)
  const id = String(props.id)

  const nextAncestors = useMemo(() => [...ancestors, id], [ancestors, id])

  if (ancestors.includes(id) || ancestors.length >= SAVED_BLOCK_MAX_DEPTH) {
    // eslint-disable-next-line no-console
    console.error('SavedBlock: cyclic or too deep saved block', id, ancestors)

    return props.inEditMode ? (
      <div
        data-redactor-saved-block-cycle
        style={{
          padding: 8,
          border: '1px dashed #d32f2f',
          color: '#d32f2f',
          fontSize: 12,
        }}
      >
        {ancestors.includes(id)
          ? 'Блок вложен сам в себя'
          : 'Слишком глубокая вложенность блоков'}
      </div>
    ) : null
  }

  return (
    <SavedBlockAncestorsContext.Provider value={nextAncestors}>
      <SavedBlockContent {...props} />
    </SavedBlockAncestorsContext.Provider>
  )
}

const SavedBlockContent: React.FC<SavedBlockProps> = ({
  id,
  Component,
  object,
  ...other
}) => {
  const [dirty, dirtySetter] = useState<typeof object>()

  const unsetDirty = useCallback(() => {
    /**
     * При сбросе измененных данных надо выкинуть событие,
     * чтобы в самом лендинге удалить шаблон из списка измененных в кнопке "Сохранить все"
     */
    const updateEvent =
      new CustomEvent<RedactorComponentUpdatedObjectEventDetail>(
        'redactorComponentUpdatedObjectEvent',
        {
          detail: {
            object,
          },
        }
      )

    global.document.dispatchEvent(updateEvent)

    dirtySetter(undefined)
  }, [object])

  const onSave = unsetDirty

  const updateObject = useCallback<RedactorComponentProps['updateObject']>(
    (current, data) => {
      const updateEvent =
        new CustomEvent<RedactorComponentUpdateObjectEventDetail>(
          'redactorComponentUpdateObjectEvent',
          {
            detail: {
              object: current,
              data,
            },
          }
        )

      global.document.dispatchEvent(updateEvent)

      dirtySetter({
        ...(dirty ?? current),
        ...data,
      })
    },
    [dirty]
  )

  const response = useTemplateQuery({
    variables: {
      where: {
        id,
      },
    },
    // onCompleted: (r) => {
    //   if (r.template) {
    //     dirtySetter(r.template)
    //   }
    // },
  })

  const savedBlock = useMemo(() => {
    return dirty || response.data?.template || object
  }, [dirty, object, response.data?.template])

  const [updateTemplateMutation, { client }] = useUpdateLandingTemplateMutation(
    {}
  )

  const updateTemplate = useCallback(() => {
    if (!object.id || !dirty) {
      return
    }

    const { component, components, name, props, description, uri } = dirty

    const request = updateTemplateMutation({
      variables: {
        input: {
          id: object.id,
          patch: {
            component,
            name,
            description,
            uri,
            props: JSON.stringify(props),
            components: JSON.stringify(components),
          },
        },
      },
    }).then(async (r) => {
      if (r.errors?.length) {
        throw r.errors[0]
      }

      if (!r.data?.updateLandingTemplate) {
        throw new Error('updateLandingTemplate returned no data')
      }

      await client.resetStore().catch(console.error)
      onSave()
      dispatchTemplateSaveResult({})

      return r
    })

    /**
     * Результат — для кнопки «Сохранить и опубликовать»: без него она ждёт вечно
     */
    request.catch((error) => {
      // eslint-disable-next-line no-console
      console.error('Saved block save failed', error)
      dispatchTemplateSaveResult({ error })
    })

    return request
  }, [client, dirty, object.id, onSave, updateTemplateMutation])

  /**
   * В @procraft/landing у нас есть единая кнопка сохранения всех измененных шаблонов.
   * src/components/Landing/RootTemplate/RedactorHelpers/ControlsModal/Controls/SaveTemplates/index.tsx
   * При клике по ней надо сохранить шаблон, если он изменный, так как кнопку самостоятельную не видно.
   */
  useEffect(() => {
    const onCallSave = () => {
      updateTemplate()?.catch(() => undefined)
    }

    document.addEventListener('redactorComponentSaveAllEvent', onCallSave)

    return () => {
      document.removeEventListener('redactorComponentSaveAllEvent', onCallSave)
    }
  }, [updateTemplate])

  /**
   * Запрос ответил, а блока нет (не найден или недоступен) — выводим копию,
   * встроенную в узел страницы, если она есть. Пока запрос идёт, ничего:
   * на сервере кэш уже заполнен (prefetchLinkedTemplates лендинга, в том
   * числе null), так что SSR и гидратация совпадают.
   */
  const showEmbedded =
    !response.data?.template &&
    !response.loading &&
    !!object.components?.length

  return useMemo(() => {
    if (!response.data?.template && !showEmbedded) {
      return null
    }

    return (
      <Component
        {...other}
        object={savedBlock}
        updateObject={updateObject}
        isDirty={!!dirty}
        updateTemplate={updateTemplate}
      />
    )
  }, [
    dirty,
    other,
    response.data?.template,
    savedBlock,
    showEmbedded,
    updateObject,
    updateTemplate,
  ])
}
