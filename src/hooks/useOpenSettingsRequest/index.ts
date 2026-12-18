import { useEffect } from 'react'
import {
  RedactorComponentOpenSettingsEventDetail,
  REDACTOR_OPEN_SETTINGS_EVENT,
} from '../../FrontEditor/Context'

/**
 * Открывает окно настроек компонента по кнопке «Настройки» в его тулбаре.
 * Компонент с окном настроек должен передать hasSettings в useRedactorComponentInit.
 */
export const useOpenSettingsRequest = (
  element: HTMLElement | null | undefined,
  open: () => void
) => {
  useEffect(() => {
    if (!element) {
      return
    }

    const onRequest = (event: Event) => {
      const { detail } =
        event as CustomEvent<RedactorComponentOpenSettingsEventDetail>

      if (detail.element === element) {
        open()
      }
    }

    document.addEventListener(REDACTOR_OPEN_SETTINGS_EVENT, onRequest)

    return () => {
      document.removeEventListener(REDACTOR_OPEN_SETTINGS_EVENT, onRequest)
    }
  }, [element, open])
}
