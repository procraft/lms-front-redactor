import React from 'react'
import styled from 'styled-components'
import {
  FormControlElementStyled,
  FormControlLabelStyled,
  FormControlStyled,
} from '@procraft/ui/dist/form/FormControl/styles'

/**
 * Форма в панели: поля в одну колонку на всю ширину, подписи над полями,
 * длинные значения не распирают форму
 */
export const PropertiesPanelStyled = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  color: #1e293b;
  overflow-wrap: anywhere;

  * {
    box-sizing: border-box;
    min-width: 0;
  }

  .controls {
    display: flex;
    flex-direction: column;
    gap: 16px;
    margin-top: 16px;
  }

  .image-block img {
    display: block;
    max-width: 100%;
    margin-bottom: 8px;
  }

  .pick-site-file {
    width: 100%;
    justify-content: center;
    margin-top: 8px;
  }

  .pick-site-file,
  .btn-pick-file {
    max-width: 100%;
  }

  .image-inputs,
  .video-inputs,
  .btn-width {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
  }

  .img-input,
  .video-input,
  .btn-input,
  .btn-width {
    width: 100%;

    & label {
      position: static;
      transform: none;
      display: block;
      margin-bottom: 6px;
      color: #1e293b;
      font-size: 12px;
    }

    & input {
      width: 100%;
      max-width: 100%;
      text-overflow: ellipsis;
      color: #1e293b;
      border-width: 1px;
      padding: 8px;

      &::placeholder {
        color: #94a3b8;
      }
    }
  }

  .btn-new-tab {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #1e293b;
    font-size: 13px;
    cursor: pointer;

    & input {
      margin: 0;
    }
  }

  .video-link {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 16px;
    font-size: 12px;

    & input {
      width: 100%;
      height: 36px;
      padding: 0 8px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      background: #fff;
      color: #1e293b;
      font: inherit;
      font-size: 14px;
      text-overflow: ellipsis;

      &:focus {
        outline: 2px solid #2563eb;
        outline-offset: 1px;
      }

      &[aria-invalid='true'] {
        border-color: #b91c1c;
      }
    }

    & [role='alert'] {
      color: #b91c1c;
      font-size: 13px;
    }

    & .hint {
      color: #64748b;
      font-size: 13px;
    }
  }

  .btn-page-select {
    display: flex;
    flex-direction: column;
    gap: 6px;
    color: #1e293b;
    font-size: 12px;

    & select {
      width: 100%;
      max-width: 100%;
      padding: 8px;
      border: 1px solid #cbd5e1;
      border-radius: 4px;
      background: #fff;
      color: #1e293b;
      font: inherit;
      font-size: 14px;
      text-overflow: ellipsis;
    }
  }

  .btn-colors {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 8px;

    & .color-input {
      width: calc(50% - 4px);

      & label {
        display: block;
        margin-bottom: 6px;
        font-size: 12px;
      }

      & .color-block {
        height: 32px;
        width: 100%;
        border: 1px solid #e2e8f0;
        border-radius: 4px;
        cursor: pointer;
      }
    }

    /* В панели палитра раскрывается в потоке, а не поверх соседей */
    & .color-picker-popover {
      position: static !important;
      width: 100%;
    }
  }

  /**
   * Замеры панели v2: подпись 15/20 500, до поля 4px, поля одной высоты 36px,
   * от заголовка панели до первой подписи — только отступ панели
   */
  .controls:first-child {
    margin-top: 0;
  }

  && ${FormControlLabelStyled},
  && .btn-page-select,
  && .color-input label {
    margin: 0;
    color: #1e293b;
    font-size: 15px;
    font-weight: 500;
    line-height: 20px;
  }

  && ${FormControlElementStyled} {
    margin-top: 4px;
  }

  /**
   * TextField с классом группы (.btn-width) — сам FormControl: gap группы
   * (16px между полями) внутри поля разносил подпись и поле
   */
  && ${FormControlStyled} {
    gap: 0;
  }

  && .btn-page-select {
    gap: 4px;
  }

  && input:not([type='checkbox']):not([type='radio']),
  && select {
    height: 36px;
    line-height: 20px;
  }

  && .pick-site-file,
  && .btn-pick-file {
    font-size: 14px;
  }
`

type PropertiesLayoutProps = {
  className: string
}

/**
 * Поля в одну колонку на всю ширину контейнера: левая панель 316 px,
 * лист на телефоне 390 px
 */
export const PropertiesLayout: React.FC<PropertiesLayoutProps> = ({
  className,
  children,
}) => React.createElement(PropertiesPanelStyled, { className }, children)
