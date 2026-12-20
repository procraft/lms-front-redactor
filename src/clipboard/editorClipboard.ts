import { RedactorComponentObject } from '../RedactorComponent/interfaces'
import { cloneComponent } from '../helpers/componentsTree'

type TreeObject = Readonly<RedactorComponentObject>

/**
 * Буфер «Копировать / Вставить» элемента редактора. Память модуля живёт, пока
 * открыт сайт (клиентская навигация по страницам её не сбрасывает), копия в
 * localStorage — для другой вкладки или перезагрузки. localStorage у каждого
 * домена свой, поэтому буфер не уходит на чужой сайт.
 */
export const EDITOR_CLIPBOARD_STORAGE_KEY = 'lms-editor-clipboard'

const CLIPBOARD_VERSION = 1

type ClipboardPayload = {
  version: number
  component: RedactorComponentObject
}

type ClipboardStorage = Pick<Storage, 'getItem' | 'setItem'>

let preferMemory = false
let memory: RedactorComponentObject | null = null

/**
 * Общий (сохранённый) блок не копируется, как и не дублируется: копия с тем же
 * id неотличима от оригинала при удалении и перестановке
 */
export function canCopyComponent(object: TreeObject | null | undefined): boolean {
  return !!object && !object.id
}

export function serializeClipboard(component: TreeObject): string {
  const payload: ClipboardPayload = {
    version: CLIPBOARD_VERSION,
    component: cloneComponent(component) as RedactorComponentObject,
  }

  return JSON.stringify(payload)
}

/**
 * null — пусто, чужая версия или испорченные данные
 */
export function parseClipboard(
  value: string | null | undefined
): RedactorComponentObject | null {
  if (!value) {
    return null
  }

  try {
    const payload = JSON.parse(value) as Partial<ClipboardPayload>
    const component = payload?.component

    if (
      payload?.version !== CLIPBOARD_VERSION ||
      !component ||
      typeof component.component !== 'string' ||
      !Array.isArray(component.components) ||
      typeof component.props !== 'object'
    ) {
      return null
    }

    return component
  } catch (_error) {
    return null
  }
}

function getStorage(): ClipboardStorage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch (_error) {
    return null
  }
}

/**
 * false — копировать нельзя (общий блок)
 */
export function copyToEditorClipboard(
  object: TreeObject,
  storage: ClipboardStorage | null = getStorage()
): boolean {
  if (!canCopyComponent(object)) {
    return false
  }

  const value = serializeClipboard(object)

  memory = (JSON.parse(value) as ClipboardPayload).component

  try {
    storage?.setItem(EDITOR_CLIPBOARD_STORAGE_KEY, value)
    preferMemory = !storage
  } catch (_error) {
    // Переполненное хранилище: буфер остаётся в памяти
    preferMemory = true
  }

  notify()

  return true
}

/**
 * Новая копия содержимого буфера для вставки, null — буфер пуст.
 * Хранилище читается первым: там последнее копирование из любой вкладки сайта.
 */
export function readEditorClipboard(
  storage: ClipboardStorage | null = getStorage()
): RedactorComponentObject | null {
  let stored: RedactorComponentObject | null = null

  try {
    stored = parseClipboard(storage?.getItem(EDITOR_CLIPBOARD_STORAGE_KEY))
  } catch (_error) {
    stored = null
  }

  const source = preferMemory ? memory : stored ?? memory

  return source ? cloneComponent(source) : null
}

export function hasEditorClipboard(
  storage: ClipboardStorage | null = getStorage()
): boolean {
  return !!readEditorClipboard(storage)
}

/**
 * Только для тестов
 */
export function resetEditorClipboardMemory() {
  memory = null
  preferMemory = false
}

const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((listener) => listener())
}

/**
 * Изменение буфера в этой вкладке (кнопка «Вставить» становится доступной)
 */
export function subscribeEditorClipboard(listener: () => void): () => void {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}
