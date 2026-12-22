import * as Types from '../modules/gql/generated/types'

import { gql } from '@apollo/client'
export type LandingTemplateFrFragment = {
  __typename?: 'LandingTemplate__Fragment'
  id: string
  name: string
  description?: Types.Maybe<string>
  uri?: Types.Maybe<string>
  component: string
  components: any
  props: any
}

/**
 * Текст фрагмента (с точностью до пробелов) совпадает с генерированным
 * `landingTemplateFr` лендинга: иначе graphql-tag пишет посетителю в консоль
 * «fragment with name landingTemplateFr already exists»
 */
export const LandingTemplateFrFragmentDoc = gql`
  fragment landingTemplateFr on LandingTemplate__Fragment {
    id
    name
    description
    uri
    component
    components
    props
    favicon {
      url
    }
  }
`
