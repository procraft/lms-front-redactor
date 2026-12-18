/**
 * @jest-environment jsdom
 */
import React from 'react'
import { renderToString } from 'react-dom/server'
import { render, waitFor } from '@testing-library/react'
import { ApolloClient, ApolloProvider, InMemoryCache } from '@apollo/client'
import { MockedProvider } from '@apollo/client/testing'
import { TemplateDocument } from '../../../../gql/template'
import { SavedBlock } from '..'
import type { RedactorComponent } from '../../../../RedactorComponent/interfaces'

const Content: RedactorComponent = ({ object }) => (
  <div data-test-block>
    {(object.components ?? []).map((n, i) => (
      <span key={i}>{String(n.props?.text ?? '')}</span>
    ))}
  </div>
)

const embedded = {
  id: 'block-1',
  name: 'ContentEditor',
  component: 'ContentEditor',
  props: {},
  components: [
    { name: 'HtmlTag', component: 'HtmlTag', props: { text: 'Встроенная' }, components: [] },
  ],
}

const element = (object: typeof embedded) => (
  <SavedBlock
    id={object.id}
    Component={Content}
    object={object}
    updateObject={jest.fn()}
    inEditMode={false}
    parent={undefined}
    updateParent={jest.fn()}
    tagsDisabled={new Set()}
    wrapperContainer={undefined}
  />
)

const variables = { where: { id: 'block-1' } }

describe('SavedBlock', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('renders the embedded copy on the server when the block is not found', () => {
    const client = new ApolloClient({ cache: new InMemoryCache(), ssrMode: true })

    client.writeQuery({ query: TemplateDocument, variables, data: { template: null } })

    const html = renderToString(
      <ApolloProvider client={client}>{element(embedded)}</ApolloProvider>
    )

    expect(html).toContain('Встроенная')
  })

  it('renders the embedded copy in the browser after the query returns null', async () => {
    const { container } = render(
      <MockedProvider
        addTypename={false}
        mocks={[{ request: { query: TemplateDocument, variables }, result: { data: { template: null } } }]}
      >
        {element(embedded)}
      </MockedProvider>
    )

    expect(container.textContent).toBe('')

    await waitFor(() => expect(container.textContent).toBe('Встроенная'))
  })

  it('renders nothing for a missing block without an embedded copy', async () => {
    const { container } = render(
      <MockedProvider
        addTypename={false}
        mocks={[{ request: { query: TemplateDocument, variables }, result: { data: { template: null } } }]}
      >
        {element({ ...embedded, components: [] })}
      </MockedProvider>
    )

    await new Promise((resolve) => setTimeout(resolve, 20))

    expect(container.querySelector('[data-test-block]')).toBeNull()
  })
})
