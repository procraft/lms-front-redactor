import React, { useMemo } from 'react'
import { CustomBlockButton } from './CustomBlock'
import { AddWidgetButtonButtonProps } from './interfaces'
import { RedactorComponentObject } from '../../../..'
import { IconAccordion } from './buttonIcons'

export const EditorBlockAccordionButton = (
  props: AddWidgetButtonButtonProps
) => {
  const title = useMemo(
    () => (
      <>
        <IconAccordion /> Раскрывающийся блок (вопрос–ответ)
      </>
    ),
    []
  )

  /**
   * Классы с префиксом lms-accordion: старые блоки «Спойлеры» в сохранённых
   * данных используют .accordion/.spoiler-* со своим jQuery-скриптом, и CSS
   * или обработчик нового блока не должны их задевать
   */
  const component: RedactorComponentObject = {
    name: 'HtmlTag',
    component: 'HtmlTag',
    props: {
      tag: 'div',
      role: 'accordion',
      class: 'lms-accordion',
    },
    components: [
      {
        name: 'HtmlTag',
        component: 'HtmlTag',
        props: {
          tag: 'style',
          text: `
          .lms-accordion {
            font-family: Inter;
            padding: 10px;
          }
          .lms-accordion * {
            margin: 0;
          }
          .lms-accordion__item:not(:last-child) {
            margin-bottom: 20px;
          }
          .lms-accordion__title {
            position: relative;
            font-size: 20px;
            border-bottom: 1px solid #000;
            cursor: pointer;
            padding: 10px 50px 10px 10px;
          }
          .lms-accordion__title.active::after {
            transform: translateY(-50%) rotate(90deg);
          }
          .lms-accordion__title::after {
            content: "";
            position: absolute;
            width: 24px;
            height: 24px;
            top: 50%;
            right: 10px;
            transform: translateY(-50%);
            background-image: url("data:image/svg+xml,%3Csvg width='28px' height='28px' viewBox='0 0 28 28' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M9.71069 18.2929C10.1012 18.6834 10.7344 18.6834 11.1249 18.2929L16.0123 13.4006C16.7927 12.6195 16.7924 11.3537 16.0117 10.5729L11.1213 5.68254C10.7308 5.29202 10.0976 5.29202 9.70708 5.68254C9.31655 6.07307 9.31655 6.70623 9.70708 7.09676L13.8927 11.2824C14.2833 11.6729 14.2833 12.3061 13.8927 12.6966L9.71069 16.8787C9.32016 17.2692 9.32016 17.9023 9.71069 18.2929Z' fill='%230F0F0F'/%3E%3C/svg%3E");
            transition: all 0.3s ease 0s;
          }
          div[data-redactor--component="true"] .lms-accordion__content {
            display: inline-block;
          }
          .lms-accordion__content {
            display: none;
            font-size: 18px;
            padding: 10px;
            margin-top: 5px;
          }
          .lms-accordion__title.active + .lms-accordion__content {
            display: block;
          }
          `,
        },
        components: [],
      },
      {
        name: 'HtmlTag',
        component: 'HtmlTag',
        props: {
          tag: 'script',
          text: `
          if (!window.__lmsAccordionClickBound) {
            window.__lmsAccordionClickBound = true
            document.addEventListener("click", function (event) {
              var target = event.target
              var title = target && target.closest ? target.closest(".lms-accordion__title") : null
              if (!title) return
              var accordion = title.closest(".lms-accordion")
              var opened = accordion ? accordion.querySelectorAll(".lms-accordion__title.active") : []
              for (var i = 0; i < opened.length; i++) {
                if (opened[i] !== title) opened[i].classList.remove("active")
              }
              title.classList.toggle("active")
            })
          }
          `,
        },
        components: [],
      },
      {
        name: 'HtmlTag',
        component: 'HtmlTag',
        props: {
          tag: 'div',
          role: 'spoiler',
          class: 'lms-accordion__item',
        },
        components: [
          {
            name: 'HtmlTag',
            component: 'HtmlTag',
            props: {
              tag: 'p',
              role: 'spoiler-title',
              class: 'lms-accordion__title',
            },
            components: [
              {
                name: 'HtmlTag',
                component: 'HtmlTag',
                props: {
                  text: 'Вопрос 1',
                },
                components: [],
              },
            ],
          },
          {
            name: 'HtmlTag',
            component: 'HtmlTag',
            props: {
              tag: 'p',
              role: 'spoiler-content',
              class: 'lms-accordion__content',
            },
            components: [
              {
                name: 'HtmlTag',
                component: 'HtmlTag',
                props: {
                  text: 'Ответ на вопрос 1',
                },
                components: [],
              },
            ],
          },
        ],
      },
      {
        name: 'HtmlTag',
        component: 'HtmlTag',
        props: {
          tag: 'div',
          role: 'spoiler',
          class: 'lms-accordion__item',
        },
        components: [
          {
            name: 'HtmlTag',
            component: 'HtmlTag',
            props: {
              tag: 'p',
              role: 'spoiler-title',
              class: 'lms-accordion__title',
            },
            components: [
              {
                name: 'HtmlTag',
                component: 'HtmlTag',
                props: {
                  text: 'Вопрос 2',
                },
                components: [],
              },
            ],
          },
          {
            name: 'HtmlTag',
            component: 'HtmlTag',
            props: {
              tag: 'p',
              role: 'spoiler-content',
              class: 'lms-accordion__content',
            },
            components: [
              {
                name: 'HtmlTag',
                component: 'HtmlTag',
                props: {
                  text: 'Ответ на вопрос 2',
                },
                components: [],
              },
            ],
          },
        ],
      },
      {
        name: 'HtmlTag',
        component: 'HtmlTag',
        props: {
          tag: 'div',
          role: 'spoiler',
          class: 'lms-accordion__item',
        },
        components: [
          {
            name: 'HtmlTag',
            component: 'HtmlTag',
            props: {
              tag: 'p',
              role: 'spoiler-title',
              class: 'lms-accordion__title',
            },
            components: [
              {
                name: 'HtmlTag',
                component: 'HtmlTag',
                props: {
                  text: 'Вопрос 3',
                },
                components: [],
              },
            ],
          },
          {
            name: 'HtmlTag',
            component: 'HtmlTag',
            props: {
              tag: 'p',
              role: 'spoiler-content',
              class: 'lms-accordion__content',
            },
            components: [
              {
                name: 'HtmlTag',
                component: 'HtmlTag',
                props: {
                  text: 'Ответ на вопрос 3',
                },
                components: [],
              },
            ],
          },
        ],
      },
      {
        name: 'HtmlTag',
        component: 'HtmlTag',
        props: {
          tag: 'div',
          role: 'spoiler',
          class: 'lms-accordion__item',
        },
        components: [
          {
            name: 'HtmlTag',
            component: 'HtmlTag',
            props: {
              tag: 'p',
              role: 'spoiler-title',
              class: 'lms-accordion__title',
            },
            components: [
              {
                name: 'HtmlTag',
                component: 'HtmlTag',
                props: {
                  text: 'Вопрос 4',
                },
                components: [],
              },
            ],
          },
          {
            name: 'HtmlTag',
            component: 'HtmlTag',
            props: {
              tag: 'p',
              role: 'spoiler-content',
              class: 'lms-accordion__content',
            },
            components: [
              {
                name: 'HtmlTag',
                component: 'HtmlTag',
                props: {
                  text: 'Ответ на вопрос 4',
                },
                components: [],
              },
            ],
          },
        ],
      },
      {
        name: 'HtmlTag',
        component: 'HtmlTag',
        props: {
          tag: 'div',
          role: 'spoiler',
          class: 'lms-accordion__item',
        },
        components: [
          {
            name: 'HtmlTag',
            component: 'HtmlTag',
            props: {
              tag: 'p',
              role: 'spoiler-title',
              class: 'lms-accordion__title',
            },
            components: [
              {
                name: 'HtmlTag',
                component: 'HtmlTag',
                props: {
                  text: 'Вопрос 5',
                },
                components: [],
              },
            ],
          },
          {
            name: 'HtmlTag',
            component: 'HtmlTag',
            props: {
              tag: 'p',
              role: 'spoiler-content',
              class: 'lms-accordion__content',
            },
            components: [
              {
                name: 'HtmlTag',
                component: 'HtmlTag',
                props: {
                  text: 'Ответ на вопрос 5',
                },
                components: [],
              },
            ],
          },
        ],
      },
    ],
  }

  return <CustomBlockButton {...props} title={title} component={component} />
}
