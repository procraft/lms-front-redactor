import styled from 'styled-components'

export const LinkFormLinkWrapperStyled = styled.div`
  display: flex;
  align-items: center;
`

export const LinkFormLinksListStyled = styled.div`
  margin-top: 15px;
  overflow-y: auto;
  max-height: 150px;

  > div {
    margin: 10px 0;
  }

  .links-title {
    font-size: 12px;
    color: #64748b;
  }

  .links-item {
    cursor: pointer;

    &:hover .links-item-name {
      text-decoration: underline;
    }
  }

  .links-item-uri {
    color: #64748b;
    font-size: 12px;
  }
`

export const LinkFormStyled = styled.div`
  /**
  MUI Grid margins compability
  */
  padding: 4px;
`
