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
  // A column and an ordinary section look identical outside their parent.
  column?: boolean
}

type ClipboardStorage = Pick<Storage, 'getItem' | 'setItem'>

let preferMemory = false
let memory: ClipboardPayload | null = null

/**
 * Общий (сохранённый) блок не копируется, как и не дублируется: копия с тем же
 * id неотличима от оригинала при удалении и перестановке
 */
export function canCopyComponent(object: TreeObject | null | undefined): boolean {
  return !!object && !object.id
}

export function serializeClipboard(component: TreeObject, column = false): string {
  const payload: ClipboardPayload = {
    version: CLIPBOARD_VERSION,
    component,
    column: column || undefined,
  }

  return JSON.stringify(payload)
}

/**
 * null — пусто, чужая версия или испорченные данные
 */
export function parseClipboard(
  value: string | null | undefined
): ClipboardPayload | null {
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

    return { version: CLIPBOARD_VERSION, component, column: payload.column === true }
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
  storage: ClipboardStorage | null = getStorage(),
  column = false
): boolean {
  if (!canCopyComponent(object)) {
    return false
  }

  const value = serializeClipboard(object, column)

  memory = JSON.parse(value) as ClipboardPayload

  try {
    storage?.setItem(EDITOR_CLIPBOARD_STORAGE_KEY, value)
    preferMemory = !storage
  } catch (_error) {
    // Переполненное хранилище: буфер остаётся в памяти
    preferMemory = true
  }

  return true
}

/**
 * Новая копия содержимого буфера для вставки, null — буфер пуст.
 * Хранилище читается первым: там последнее копирование из любой вкладки сайта.
 */
export function readEditorClipboardEntry(
  storage: ClipboardStorage | null = getStorage()
): ClipboardPayload | null {
  if (!preferMemory) {
    try {
      const stored = parseClipboard(storage?.getItem(EDITOR_CLIPBOARD_STORAGE_KEY))
      if (stored) return stored
    } catch (_error) {
      // Storage may be disabled. Fall back to the in-memory copy.
    }
  }
  return memory ? cloneComponent(memory) : null
}

/**
 * Только для тестов
 */
export function resetEditorClipboardMemory() {
  memory = null
  preferMemory = false
}
