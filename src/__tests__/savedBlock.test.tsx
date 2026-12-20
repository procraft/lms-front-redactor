/**
 * @jest-environment jsdom
 */
import React from 'react'
import { act, fireEvent, render } from '@testing-library/react'
import { SavedBlock } from '../hooks/useRedactorRenderComponents/SavedBlock'
import { BlockDraftsContext } from '../hooks/useRedactorRenderComponents/SavedBlock/drafts'
import type { RedactorComponent } from '../RedactorComponent/interfaces'

const mockMutate = jest.fn()
const mockTemplate = {
  id: 'shared',
  component: 'Section',
  name: 'original',
  props: {},
  components: [],
}

jest.mock('../gql/template', () => ({
  useTemplateQuery: () => ({ data: { template: mockTemplate } }),
}))
jest.mock('../gql/updateLandingTemplate', () => ({
  useUpdateLandingTemplateMutation: () => [
    mockMutate,
    { client: { resetStore: () => Promise.resolve() } },
  ],
}))

const Block: RedactorComponent = ({ object, updateObject }) => (
  <button onClick={() => updateObject(object, { name: object.name + '!' })}>
    {object.name}
  </button>
)

const block = (index: number, edit = true) => (
  <SavedBlock
    key={index}
    id="shared"
    Component={Block}
    object={{ ...mockTemplate, props: {} }}
    updateObject={jest.fn()}
    inEditMode={edit}
    wrapperContainer={undefined}
  />
)

it('checks visibility on the resolved template, not just its reference', () => {
  mockTemplate.props = { 'data-lms-hidden': true }
  const view = render(block(0, false))
  expect(view.queryByText('original')).toBeNull()
  view.rerender(block(0))
  expect(view.getByText('original')).toBeTruthy()
  mockTemplate.props = {}
})

it('preserves edits across remount and while saving, submitting once per revision', async () => {
  const drafts = new Map()
  const tree = (index: number) => (
    <BlockDraftsContext.Provider value={drafts}>
      {block(index)}
    </BlockDraftsContext.Provider>
  )
  const started = jest.fn()
  const save = () => document.dispatchEvent(
    new CustomEvent('redactorComponentSaveAllEvent', { detail: { started } })
  )
  const result = jest.fn()
  document.addEventListener('redactorTemplateSaveResultEvent', result)
  const success = { data: { updateLandingTemplate: {} } }
  let resolve!: (value: typeof success) => void
  mockMutate.mockReturnValueOnce(new Promise((done) => { resolve = done }))
    .mockResolvedValue(success)
  const view = render(tree(0))
  fireEvent.click(view.getByText('original'))
  view.rerender(tree(1))
  save()
  expect(started).toHaveBeenCalledWith('shared')
  fireEvent.click(view.getByText('original!'))
  view.rerender(tree(2))
  save()
  expect(mockMutate).toHaveBeenCalledTimes(1)
  await act(async () => { resolve(success) })
  expect(result.mock.calls[0][0].detail).toEqual({ key: 'shared' })
  expect(view.getByText('original!!')).toBeTruthy()
  await act(async () => { save() })
  expect(mockMutate.mock.calls[1][0].variables.input.patch.name).toBe('original!!')
  save()
  expect(mockMutate).toHaveBeenCalledTimes(2)
  document.removeEventListener('redactorTemplateSaveResultEvent', result)
})
