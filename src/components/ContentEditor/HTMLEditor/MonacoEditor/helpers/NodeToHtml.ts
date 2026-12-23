import { getRedactorComponentObjectFromHtmlNode } from '../../../../../helpers/ReactFiber'
import { EMPTY_VIDEO_PROPS, getEmptyVideoTarget } from '../../../../../helpers/emptyVideo'
import { unwrapPlayer } from '../../../../../helpers/videoLink'
import { ReactComponentTagName } from '../../interfaces'

/**
 * Рекурсивное клонирование ноды с пользовательскими свойствами
 * с преобразованием Реакт-компонентов в кастомные теги
 */
function nodeDeepCloneWithReactComponents(node: ChildNode) {
  const redactorObject = getRedactorComponentObjectFromHtmlNode(node)

  // redactorObject &&
  //   console.log(
  //     'nodeDeepCloneWithReactComponents redactorObject',
  //     redactorObject,
  //     node
  //   )

  /**
   * Если это редактор-компонент, создаем кастомную ноду.
   */
  if (redactorObject) {
    const { component } = redactorObject

    switch (component) {
      case 'Section':
      case 'HtmlTag':
        break

      default: {
        const redactorTag = document.createElement(ReactComponentTagName)

        Object.keys(redactorObject).forEach((name) => {
          let attrValue = redactorObject[name as keyof typeof redactorObject]

          // console.log('attrValue', attrValue)

          if (attrValue !== undefined && attrValue !== null) {
            const attr = document.createAttribute(name)

            switch (name) {
              // Может залететь свойство из аполло-клиента
              case '__typename':
                return

              case 'components':
              case 'props':
                attrValue = JSON.stringify(attrValue)
                break
            }

            attr.value = attrValue.toString()

            redactorTag.attributes.setNamedItem(attr)
          }
        })

        return redactorTag
      }
    }
  }

  /**
   * Делаем клон узла
   */
  const player = unwrapPlayer(node)
  const clone = player ?? node.cloneNode()

  /**
   * Копируем все пользовательские свойства
   */
  // Object.assign(clone, { ...node })

  /**
   * Если есть дочерние элементы, клонируем и их
   */
  if (!player && node.childNodes.length) {
    node.childNodes.forEach((child) => {
      const childClone = nodeDeepCloneWithReactComponents(child)

      clone.appendChild(childClone)
    })
  }

  /**
   * Чистим атрибуты
   */

  if (clone instanceof HTMLElement) {
    const emptyVideo =
      node instanceof HTMLElement ? getEmptyVideoTarget(node) : undefined

    /**
     * Вид пустого видео — не данные. Кнопки проигрывателя на холсте выключены,
     * в коде они нужны
     */
    if (emptyVideo && node instanceof HTMLElement && node.dataset.lmsUnconfigured) {
      Object.keys(EMPTY_VIDEO_PROPS).forEach((name) => clone.removeAttribute(name))
      if (emptyVideo.props.controls) clone.setAttribute('controls', '')
    }

    clone.getAttributeNames().forEach((name) => {
      // console.log('attribute name', name)

      const value: string | Record<string, unknown> | boolean | undefined =
        clone.attributes.getNamedItem(name)?.value ?? undefined

      value

      /**
       * Пропускаем технические атрибуты редактора
       */
      // if (name.startsWith('data-redactor--')) {
      //   return null
      // }

      switch (name) {
        case 'contenteditable':
          clone.attributes.removeNamedItem(name)
          break

        case 'class':
          /**
           * Надо удалять все сгенерированные стили
           */
          break

        default:
        // clone.attributes.removeNamedItem(name);
      }
    })
  }

  return clone
}

/**
 * Преобразуем HTML-узел в HTML-текст.
 * Внутренние реакт-компоненты (которые не HtmlTag) должны стать спецтегами.
 * Так же надо вычистить технические стили и атрибуты.
 */
export function NodeToHtml(element: HTMLElement, contentsOnly = false) {
  // element;

  /**
   * Делаем клон узла с преобразованием компонентов
   */
  const clone = nodeDeepCloneWithReactComponents(element)

  // console.log('NodeToHtml clone', clone)

  if (!(clone instanceof HTMLElement)) {
    return ''
  }

  const html = (contentsOnly ? clone.innerHTML : clone.outerHTML).replace(/ data-redactor--.+?=".*?"+/g, '')

  // const html = element.outerHTML.replace(/ data-redactor--.+?=".*?"+/g, '')

  // const html = `<sdfsdfsdf>wefwefwef</sdfsdfsdf>`;

  return html
}
