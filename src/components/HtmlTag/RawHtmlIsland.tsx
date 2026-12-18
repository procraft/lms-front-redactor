import React, { useEffect, useRef } from 'react'

/**
 * Атрибут ставится только в серверной разметке. React при гидрации не исправляет атрибуты,
 * поэтому он остаётся у узлов из SSR и отсутствует у созданных в браузере.
 */
const SSR_ATTRIBUTE = 'data-raw-html-ssr'

type RawHtmlIslandProps = {
  html: string
  className?: string
  executeScripts?: boolean
}

export function RawHtmlIsland({
  html,
  className,
  executeScripts = false,
}: RawHtmlIslandProps) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const initialHtmlRef = useRef(html)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    // Если нужны <script> внутри пользовательского HTML:
    // script из innerHTML сам по себе обычно не исполняется,
    // поэтому заменяем их на реальные DOM script-элементы.
    // Скрипты из серверного HTML браузер уже выполнил при разборе страницы,
    // повторное выполнение дублирует счётчики, виджеты и обработчики.
    const fromSsr =
      root.hasAttribute(SSR_ATTRIBUTE) && html === initialHtmlRef.current

    if (executeScripts && !fromSsr) {
      const scripts = Array.from(root.querySelectorAll('script'))

      for (const oldScript of scripts) {
        const newScript = document.createElement('script')

        for (const attr of Array.from(oldScript.attributes)) {
          newScript.setAttribute(attr.name, attr.value)
        }

        newScript.textContent = oldScript.textContent
        oldScript.parentNode?.replaceChild(newScript, oldScript)
      }
    }
  }, [html, executeScripts])

  return (
    <div
      ref={rootRef}
      className={className}
      {...{ [SSR_ATTRIBUTE]: typeof window === 'undefined' ? '' : undefined }}
      dangerouslySetInnerHTML={{ __html: html }}
      suppressHydrationWarning
    />
  )
}
