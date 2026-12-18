// import styled from 'styled-components'

// className.push("redactor--redactor-component");
// className.push("redactor--inEditMode");

// export const redactor2ComponentClasses = {
//   // component: 'redactor--redactor-component',
//   hovered: 'hovered',
// }

export const redactor2ComponentAttributes = {
  component: 'data-redactor--component',
  tag: 'data-redactor--component-tag',
  active: 'data-redactor--component-active',

  /**
   * @deprecated Теперь не класс задается, а создается враппер
   */
  hovered: 'data-redactor--component-hovered',
} as const

// export const LmsFrontRedactorStyled = styled.div``

/**
 * Узел, который редактор выводит только для себя (кнопка в пустой секции):
 * при разборе DOM обратно в дерево он пропускается
 */
export const EDITOR_ONLY_ATTRIBUTE = 'data-redactor--editor-only'

/**
 * Индекс компонента среди детей его родителя. Только в режиме правки: по нему
 * приложение сопоставляет DOM-узлы секций с object.components (линия
 * «+ Добавить секцию»). При разборе DOM в дерево пропускается, как все data-redactor--.
 */
export const REDACTOR_INDEX_ATTRIBUTE = 'data-redactor--index'
