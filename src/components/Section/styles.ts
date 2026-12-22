import styled, { createGlobalStyle, css } from 'styled-components'

const stackedColumns = css`
  grid-template-columns: 1fr !important;
  grid-template-rows: auto !important;

  > * {
    grid-column: auto !important;
    grid-row: auto !important;
  }
`

const sectionMobileLayout = css`
  &[style*='grid-template-columns:repeat(3,']:not([data-lms-mobile='row']),
  &[style*='grid-template-columns: repeat(3,']:not([data-lms-mobile='row']),
  &[style*='grid-template-columns:repeat(4,']:not([data-lms-mobile='row']),
  &[style*='grid-template-columns: repeat(4,']:not([data-lms-mobile='row']),
  &[data-lms-mobile='stack'] {
    ${stackedColumns}
  }
`

/**
 * «В столбик» для любого элемента с атрибутом, не только для Section: старая
 * сетка конструктора — это HtmlTag div (isLegacyGrid), правило SectionStyled на
 * неё не действует. Без атрибута div-сетка у посетителя остаётся рядом, как
 * всегда; "row" тоже ничего не меняет. HtmlTag выводит этот стиль, только когда
 * у него стоит data-lms-mobile="stack".
 */
export const MobileStackStyle = createGlobalStyle`
  @media (max-width: 600px) {
    [data-lms-mobile='stack'] {
      ${stackedColumns}
    }
  }
  html[data-lms-phone-canvas] [data-lms-mobile='stack'] {
    ${stackedColumns}
  }
`

/**
 * componentId задан явно: пакет собирается tsc без babel-плагина, и
 * автоматический id (счётчик) на сервере и в браузере расходится, когда модули
 * загружаются в разном порядке (чанк хрома редактора) — React предупреждает о
 * несовпадении className при гидратации
 */
export const SectionStyled = styled.div.withConfig({
  componentId: 'LmsRedactorSection',
  displayName: 'SectionStyled',
})`
  /**
   * Раскладка колонок хранится в style секции (каталог «Добавить секцию» пишет
   * gridTemplateColumns: 'repeat(3, 4fr)' или 'repeat(4, 3fr)'). На телефоне три и
   * четыре равные колонки не помещаются: ставим их друг под другом. Две колонки остаются.
   *
   * Селектор проверяет именно grid-template-columns и запятую после числа колонок:
   * repeat(3 в grid-template-rows или repeat(30, … не совпадают. SSR React пишет
   * свойство без пробела после двоеточия, браузер при изменении style — с пробелом.
   *
   * Ручная раскладка детей (grid-row/grid-column «на две колонки») сбрасывается только
   * внутри такой секции: в одной колонке номер второй-третьей колонки создал бы лишние
   * неявные колонки, и блоки снова встали бы рядом.
   *
   * Настройка секции «На телефоне» (SECTION_MOBILE_PROP) перекрывает правило:
   * data-lms-mobile="stack" ставит в столбик любые колонки, "row" оставляет рядом.
   * Без атрибута (все секции, созданные раньше) — как описано выше.
   */
  @media (max-width: 600px) {
    ${sectionMobileLayout}
  }
  html[data-lms-phone-canvas] & {
    ${sectionMobileLayout}
  }

  /* Поля плашки ровные: отступы темы у крайних элементов не прибавляются */
  &[data-lms-box] > :first-child,
  &[data-lms-box] > :first-child > :first-child {
    margin-top: 0;
  }
  &[data-lms-box] > :last-child,
  &[data-lms-box] > :last-child > :last-child {
    margin-bottom: 0;
  }
`

/**
 * Только в режиме редактирования: посетителям пустая секция не выводит ничего
 */
export const SectionEmptyPlaceholderStyled = styled.button.withConfig({
  componentId: 'LmsRedactorSectionEmpty',
  displayName: 'SectionEmptyPlaceholderStyled',
})`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  min-height: 72px;
  margin: 0;
  padding: 8px;
  border: 1px dashed #93c5fd;
  border-radius: 6px;
  background: rgba(239, 246, 255, 0.85);
  color: #1d4ed8;
  font: 500 14px/1.3 'Inter', sans-serif;
  text-transform: none;
  letter-spacing: normal;
  cursor: pointer;

  > span {
    font-size: 18px;
    line-height: 1;
  }

  &:hover,
  &:focus-visible {
    background: #dbeafe;
    border-color: #2563eb;
  }
`
