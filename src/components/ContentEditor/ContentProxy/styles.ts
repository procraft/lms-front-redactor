import styled, { css } from 'styled-components'

/**
 * Явный componentId — как у SectionStyled: в разметке посетителя className
 * совпадает на сервере и в браузере
 */
export const EditableContentProxyStyled = styled.div.withConfig({
  componentId: 'LmsRedactorContentProxy',
  displayName: 'EditableContentProxyStyled',
})<{ inEditMode: boolean }>`
  ${({ inEditMode }) => {
    if (inEditMode) {
      return css`
        min-height: 1rem;
        outline: none;
      `
    }
  }}
`
