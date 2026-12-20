import type { RedactorUploadSiteFile } from '../Context'

/**
 * Куда уходит файл, выбранный «с компьютера» в форме картинки, кнопки, видео
 * или ссылки: в файлы сайта, если приложение дало загрузчик (тогда файл виден в
 * медиатеке «Файлы сайта»), иначе — в хранилище lms-back, как раньше.
 * Возвращает адрес файла для элемента.
 */
export function uploadFileFromComputer({
  file,
  uploadSiteFile,
  uploadToLms,
}: {
  file: File
  uploadSiteFile?: RedactorUploadSiteFile
  uploadToLms: (file: File) => Promise<string>
}): Promise<string> {
  return uploadSiteFile ? uploadSiteFile(file) : uploadToLms(file)
}
