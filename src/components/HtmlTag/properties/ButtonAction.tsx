import React, { useState } from 'react'
import styled from 'styled-components'
import type { RedactorLinkData } from '../../../Context'

const actions = {
  section: 'Перейти к разделу',
  page: 'Открыть страницу',
  link: 'Перейти по ссылке',
  phone: 'Позвонить',
  file: 'Открыть файл',
}

type Action = keyof typeof actions

function intent(href: string, pages: RedactorLinkData[]): Action {
  if (href.startsWith('#')) return 'section'
  if (/^tel:/i.test(href)) return 'phone'
  if (pages.some(page => page.uri === href)) return 'page'
  if (/\/(?:files|storage)\//i.test(href)) return 'file'
  return 'link'
}

function readSections() {
  if (typeof document === 'undefined') return []
  return Array.from(document.querySelectorAll<HTMLElement>('[data-redactor--component][id]'))
    .filter(node => node.id && !node.closest('[data-lms-editor-shell]'))
    .map(node => ({
      href: '#' + node.id,
      title: node.querySelector('h1,h2,h3')?.textContent?.trim().slice(0, 60) || node.id,
    }))
}

const Fields = styled.div`
  display: grid;
  gap: 12px;
  input, select {
    width: 100%;
    padding: 6px 10px;
    background: white;
    color: #1e293b;
    font: 400 14px/20px Inter, sans-serif;
    border: 1px solid #d5dce7;
    border-radius: 8px;
  }
  input:focus, select:focus, button:focus-visible {
    outline: 2px solid #2563eb;
    outline-offset: 1px;
  }
  .destination, [data-editor-check-target] {
    padding: 10px 12px;
    background: #edf2ff;
    border-radius: 8px;
    color: #2448b7;
    font: 400 14px/20px Inter, sans-serif;
    overflow-wrap: anywhere;
  }
  [data-editor-check-target] {
    cursor: pointer;
    border: none;
    font-weight: 600;
    &:hover { background: #dce6ff; }
    &:disabled { cursor: default; background: #f1f5f9; color: #64748b; }
  }
  .btn-pick-file, .btn-upload-file button {
    white-space: normal;
    width: 100%;
    height: auto;
    min-height: 36px;
    justify-content: center;
  }
`

type Props = {
  href: string
  pages: RedactorLinkData[]
  setLink: (value: string) => void
  files: React.ReactNode
  pagePicker: React.ReactNode
}

export const ButtonAction: React.FC<Props> = ({ href, pages, setLink, files, pagePicker }) => {
  const [chosen, choose] = useState<Action>()
  const [sections] = useState(readSections)
  const current = intent(href, pages)
  const action = chosen ?? current
  const matching = current === action || action === 'link' || action === 'file'
  const value = matching ? href : ''
  const section = sections.find(item => item.href === href)
  const isPhone = action === 'phone'

  const check = () => {
    document.dispatchEvent(new CustomEvent('lms-editor-preview-target', { detail: { href } }))
  }

  return (
    <Fields>
      <label className="btn-page-select">
        При нажатии
        <select data-editor-button-action value={action}
          onChange={event => choose(event.currentTarget.value as Action)}>
          {Object.entries(actions).map(([key, title]) =>
            <option key={key} value={key}>{title}</option>
          )}
        </select>
      </label>
      {action === 'section' ? (
        <label className="btn-page-select">
          Раздел страницы
          <select value={value} onChange={event => setLink(event.currentTarget.value)}>
            <option value="">Выберите раздел…</option>
            {value && !section ? <option value={value}>{value}</option> : null}
            {sections.map((item, index) =>
              <option key={index} value={item.href}>{item.title} ({item.href})</option>
            )}
          </select>
        </label>
      ) : null}
      {action === 'page' ? pagePicker || <div>Нет доступных страниц. Можно указать ссылку.</div> : null}
      {action === 'link' || isPhone || action === 'file' ? (
        <label className="btn-page-select">
          {isPhone ? 'Номер телефона' : action === 'file' ? 'Адрес файла' : 'Куда ведёт кнопка'}
          <input
            type={isPhone ? 'tel' : 'text'}
            placeholder={isPhone ? '+7…' : '/about или https://…'}
            value={isPhone ? value.replace(/^tel:/i, '') : value}
            onChange={event => {
              // A partial address such as "#" or "/files/" is still being typed.
              choose(action)
              const input = event.currentTarget.value
              setLink(isPhone && input ? 'tel:' + input.replace(/^tel:/i, '') : input)
            }}
          />
        </label>
      ) : null}
      {action === 'file' ? files : null}
      <div className="destination">
        {!href ? 'Укажите, куда должна вести кнопка.'
          : !matching ? 'Пока действует прежний адрес ' + href
          : action === 'section' && section ? 'Переход к разделу «' + section.title + '» на этой странице.'
          : action === 'section' ? 'Раздел ' + href + ' не найден. Проверьте якорь в свойствах раздела.'
          : isPhone ? 'Посетитель сможет позвонить по номеру ' + value.slice(4)
          : 'Адрес перехода ' + href}
      </div>
      <button type="button" data-editor-check-target onClick={check} disabled={!href.trim()}>
        Проверить переход
      </button>
    </Fields>
  )
}
