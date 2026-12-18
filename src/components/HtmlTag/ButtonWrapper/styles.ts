import styled from 'styled-components'
import { Modal2 } from '../../../ui/Modal2'

export const ButtonWrapperModalStyled = styled(Modal2)`
  max-width: 340px;
  width: 100%;
  overflow: visible !important;

  & div {
    overflow: visible !important;
  }

  .image-block {
    img {
      max-width: 100%;
    }
  }

  & .btn-width {
    display: flex;
    justify-content: space-between;
    color: #1e293b;
    margin-bottom: 16px;

    & label {
      color: #1e293b;
      transform: translate(0px, 4px) scale(1);
    }

    & div {
      margin-top: 24px;
    }

    & div.btn-input {
      margin-top: 0;
    }

    & input {
      color: #1e293b;
      border-width: 1px;
      padding: 8px;

      &::placeholder {
        color: #94a3b8;
      }
    }

    & .btn-input {
      width: 47%;
    }
  }

  & .btn-pick-file {
    margin: -8px 0 16px;
  }

  & .btn-page-select {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: -8px 0 16px;
    color: #1e293b;
    font-size: 12px;

    & select {
      width: 100%;
      padding: 8px;
      border: 1px solid #cbd5e1;
      border-radius: 4px;
      background: #fff;
      color: #1e293b;
      font: inherit;
      font-size: 14px;
    }
  }

  & .btn-colors {
    display: flex;
    justify-content: space-between;
    color: #1e293b;
    position: relative;

    & .color-input {
      width: 45%;
      position: relative;

      & .color-block {
        height: 32px;
        width: 100%;
        border: 1px solid #e2e8f0;
        border-radius: 4px;
        cursor: pointer;
      }

      & .color-block-picker {
        margin: 0 4px 4px;
      }
    }
  }
`
