/**
 * Нажатие пальцем или устройство без наведения (телефон, планшет). В оболочке
 * v2 там нет рамки наведения, а касание текста не открывает его правку на месте:
 * текст правится в листе приложения.
 */
export function isTouchInteraction(event?: Event): boolean {
  if (
    event &&
    'pointerType' in event &&
    (event as PointerEvent).pointerType === 'touch'
  ) {
    return true
  }

  if (typeof window === 'undefined' || !window.matchMedia) {
    return false
  }

  return window.matchMedia('(hover: none)').matches
}
