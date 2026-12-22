import React from 'react'

export const HtmlTextarea = (
  { value, onChange }: { value: string, onChange: (content: string) => void }
) => (
  <textarea
    aria-label="Исходный код"
    spellCheck={false}
    value={value}
    onChange={event => onChange(event.currentTarget.value)}
    style={{ display: 'block', width: '100%', height: 'calc(100% - 32px)', minHeight: 140, boxSizing: 'border-box', fontFamily: 'monospace' }}
  />
)
