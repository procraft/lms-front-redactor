import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as monacoEditor from 'monaco-editor/esm/vs/editor/editor.api'

import loader from '@monaco-editor/loader'
import { MonacoEditorProps } from './interfaces'
import { HtmlTextarea } from './HtmlTextarea'

export const Editor: React.FC<MonacoEditorProps> = ({
  language,
  value,
  onChange,
  onClose,
  onEditorInit,
}) => {
  const [editorContainer, setEditorContainer] = useState<HTMLDivElement | null>(null)

  const editorContainerRef = useCallback((el: HTMLDivElement) => {
    setEditorContainer(el)
  }, [])

  /**
   * Флаг того, что редактор инициализирован.
   * Проблема просто в том, что редактор загружается из CDN не сразу,
   * а когда мы начинаем редактирование. На слобом интернете задержка очень ощутимая,
   * долгое время редактор выглядит пустым.
   */
  const [inited, setInited] = useState(false)
  const [offline, setOffline] = useState(false)
  const editingFallback = useRef(false)
  const changeFallback = useCallback((next: string) => {
    // Don't replace a textarea in use if Monaco arrives after typing started.
    editingFallback.current = true
    setOffline(true)
    onChange(next)
  }, [onChange])

  /**
   * Очень важно: если извне передаются переменные, обновляемые при каждом изменении в редакторе,
   * то контент редактора перерисовывается повторно и возникают проблемы (курсор сбрасывается, контент не изменяется).
   * Поэтому надо четко следить за каждым изменением
   */
  useEffect(() => {
    if (!editorContainer) {
      return
    }

    let editorInstance: monacoEditor.editor.IStandaloneCodeEditor | null = null
    let model: monacoEditor.editor.ITextModel | null = null

    let closed = false
    const timeout = setTimeout(() => setOffline(true), 5000)

    // Инициализация строго один раз!
    loader.init().then((monaco: typeof monacoEditor) => {
      if (closed || editingFallback.current) return
      clearTimeout(timeout)
      editorInstance = monaco.editor.create(editorContainer, {
        value,
        language,
        formatOnPaste: true,
        // formatOnType: true,
        automaticLayout: true,
        insertSpaces: true,
        tabSize: 2,
        wordWrap: 'on',
        minimap: { enabled: false },
      })

      model = editorInstance.getModel()
      onEditorInit && onEditorInit(editorInstance)
      setInited(true)
    }).catch(() => {
      if (!closed) setOffline(true)
    })

    // При закрытии редактора
    return () => {
      closed = true
      clearTimeout(timeout)
      onClose && onClose()
      editorInstance?.dispose()
      model?.dispose()
    }
  }, [editorContainer])

  return useMemo(() => {
    return (
      <div ref={editorContainerRef} style={{ height: '100%', minHeight: 180 }}>
        {/* Пока редактор не загрузился, выводим фолбечный редактор (вдруг так и не загрузится) */}
        {!inited && (
          <>
            <div>{offline ? 'Режим без подсветки синтаксиса' : 'Можно редактировать код, пока загружается подсветка.'}</div>
            <HtmlTextarea value={value} onChange={changeFallback} />
          </>
        )}
      </div>
    )
  }, [editorContainerRef, inited, offline, value, changeFallback])
}

export default Editor
