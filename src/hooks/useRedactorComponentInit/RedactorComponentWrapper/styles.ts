import { ButtonStyled } from '@procraft/ui/dist/Button/styles'
import styled, { createGlobalStyle } from 'styled-components'
import { useAddBlockButtonProps } from './hooks/useAddBlockButton/interfaces'

export const RedactorComponentWrapperButtonsStyled = styled.div`
  > * {
    margin: 0 2px;
  }

  ${ButtonStyled} {
    min-width: auto;
    min-height: auto;
    width: 24px;
    height: 24px;
    padding: 0;
    border-radius: 50%;
    background: #2563eb;
    border: 1px solid #ffffff;

    &:active {
      background: #1d4ed8;
    }

    svg {
      fill: white;
      width: 18px;
      height: 18px;
    }

    &[color='secondary'] {
      svg {
        fill: red;
      }
    }

    &:disabled {
      background: #a9bef0;
      cursor: default;
    }
  }

  /* Подсказка появляется сразу по наведению и фокусу, без задержки title */
  [data-tooltip] {
    position: relative;
    overflow: visible;

    &:hover::after,
    &:focus-visible::after {
      content: attr(data-tooltip);
      position: absolute;
      top: calc(100% + 6px);
      right: 0;
      z-index: 1;
      padding: 4px 8px;
      border-radius: 4px;
      background: #252424;
      color: #ffffff;
      font: 500 12px/1.3 'Inter', sans-serif;
      text-transform: none;
      letter-spacing: normal;
      white-space: nowrap;
      pointer-events: none;
    }
  }
`

export const NARROW_WRAPPER_ATTRIBUTE = 'data-redactor--wrapper-narrow'

export const RedactorComponentWrapperStyled = styled.div`
  height: 100%;
  white-space: nowrap;

  ${RedactorComponentWrapperButtonsStyled} {
    position: absolute;
    bottom: calc(100% - 5px);
    right: 14px;
    display: flex;
  }

  [${NARROW_WRAPPER_ATTRIBUTE}] & ${RedactorComponentWrapperButtonsStyled} {
    right: auto;
    left: -2px;
    bottom: calc(100% + 26px);

    [data-tooltip]::after {
      right: auto;
      left: 0;
    }
  }

  button {
    pointer-events: all;
    cursor: pointer;
  }
`

const TopDirectionSelector: useAddBlockButtonProps['direction'] = 'Top'
const BottomDirectionSelector: useAddBlockButtonProps['direction'] = 'Bottom'
const buttonHeight = 24

export const GlobalStyled = createGlobalStyle`
  position: relative;
  & .showCodeEditor {
    position: fixed;
    bottom: 32px;
    right: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    width: 80px;
    height: 80px;
    background: #3B82F6;
    box-shadow: 0px 4px 16px rgba(59, 130, 246, 0.24);
    border-radius: 8px;
    color: #ffffff;
    font-family: 'Inter';
    font-style: normal;
    font-weight: 500;
    font-size: 12px;
    line-height: 120%;
    & svg {
      margin-bottom: 4px;
    }
  }
`

export const RedactorComponentWrapperGlobalStyled = createGlobalStyle`
  button.RedactorComponentWrapper--addBlock-button {
    display: block;
    width: ${buttonHeight}px;
    height: ${buttonHeight}px;
    border-radius: 50%;
    border: none;
    background: none;
    color: white;
    transition-duration: 0.3s;
    pointer-events: all;
    cursor: pointer;
    font-family: inherit;
    padding: 0;
    font-size: ${buttonHeight}px;
    line-height: ${buttonHeight - 2}px;
    
    position: absolute;
    left: calc(50% - ${buttonHeight / 2}px);

    > svg {
      fill: white;
      background: rgb(37, 99, 235);
      border-radius: 50%;
      border: 1px solid white;
    }
    
    &:hover {
      transform: scale(1.07);
    }
    
    &.${TopDirectionSelector} {
      top: -${buttonHeight / 2}px;
    }
    
    &.${BottomDirectionSelector} {
      top: auto;
      bottom: -${buttonHeight / 2}px;
    }
  }
`
