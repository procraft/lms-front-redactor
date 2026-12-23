import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { VideoLinkField } from '../VideoLinkField'

const link = 'https://youtu.be/dQw4w9WgXcQ'

function open(current = '') {
  const onChange = jest.fn()
  render(<VideoLinkField link={current} onChange={onChange} />)
  return { onChange, input: screen.getByRole('textbox') }
}

it('applies a pasted link at once and a typed one on Enter or blur', () => {
  const { input, onChange } = open()

  fireEvent.input(input, { target: { value: link }, inputType: 'insertText' })
  expect(onChange).not.toHaveBeenCalled()
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(onChange).toHaveBeenCalledTimes(1)

  fireEvent.input(input, { target: { value: `${link}?t=5` }, inputType: 'insertFromPaste' })
  expect(onChange).toHaveBeenCalledTimes(2)
})

it('explains which links fit and leaves the video as it was', () => {
  const { input, onChange } = open(link)

  fireEvent.change(input, { target: { value: 'https://example.com' } })
  expect(screen.queryByRole('alert')).toBeNull()
  fireEvent.blur(input)

  expect(screen.getByRole('alert').textContent).toContain('YouTube')
  expect(onChange).not.toHaveBeenCalled()
})

it('clears the video when the link is removed', () => {
  const { input, onChange } = open(link)

  fireEvent.change(input, { target: { value: '' } })
  fireEvent.blur(input)
  expect(onChange).toHaveBeenCalledTimes(1)
})
