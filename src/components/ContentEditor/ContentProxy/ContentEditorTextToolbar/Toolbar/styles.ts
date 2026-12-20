import styled from 'styled-components'
import { Modal2 } from '../../../../../ui/Modal2'
import { Modal2ContentStyled } from '../../../../../ui/Modal2/styles'

// export const TagEditorToolbarStyled = styled(Modal2Styled)`
// export const TagEditorToolbarStyled = styled.div`
export const TagEditorToolbarModalStyled = styled(Modal2)`
  &[data-format-toolbar='studio'] {
    padding: 6px;
    margin: 0;
    border-radius: 12px;
    border: 1px solid #dfe5f1;
    color: #1e293b;
    box-shadow: 0 6px 24px rgba(30, 41, 59, .14);

    h1 { font-size: 14px; margin: 0 8px; }
    button { min-width: 32px; min-height: 32px; }
    button:hover, button:focus-visible { background: #eaf0ff; color: #244ec4; }
  }

  /* margin: 5px 0;
  border: 1px solid #ddd;

  */

  ${Modal2ContentStyled} {
    > .buttons {
      display: flex;
      flex-wrap: wrap;

      .TagEditorToolbar--iconButton {
        height: 34px;
        width: 34px;

        .icon {
          height: 1rem;
          width: 1rem;
          position: absolute;
          &.disabled {
            color: rgba(0, 0, 0, 0.26);
            fill: rgba(0, 0, 0, 0.26);
          }
        }

        .svg-icon {
          * {
            fill: rgba(0, 0, 0, 0.54);
          }
        }

        &:disabled {
          .svg-icon {
            * {
              fill: rgba(0, 0, 0, 0.26);
            }
          }
        }
      }

      i {
        display: flex;
        flex-direction: column;
        align-items: center;
      }
    }
  }
`
