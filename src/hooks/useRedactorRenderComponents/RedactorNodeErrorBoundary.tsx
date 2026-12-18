import React from 'react'

type RedactorNodeErrorBoundaryProps = {
  /**
   * Узел шаблона: при его замене (правка в редакторе) ошибка сбрасывается
   */
  object: unknown
  inEditMode: boolean | undefined
}

type RedactorNodeErrorBoundaryState = {
  error: Error | null
  object: unknown
}

/**
 * Ошибка одного узла шаблона не должна ронять всю страницу.
 * В просмотре сломанный узел не выводится, в редакторе выводится заглушка с текстом ошибки.
 *
 * Работает только в браузере: renderToString в React 17 не поддерживает error boundaries,
 * поэтому известные причины падений на сервере проверяются в самих компонентах (HtmlTag).
 */
export class RedactorNodeErrorBoundary extends React.Component<
  RedactorNodeErrorBoundaryProps,
  RedactorNodeErrorBoundaryState
> {
  state: RedactorNodeErrorBoundaryState = {
    error: null,
    object: this.props.object,
  }

  static getDerivedStateFromError(
    error: unknown
  ): Partial<RedactorNodeErrorBoundaryState> {
    return {
      error: error instanceof Error ? error : new Error(String(error)),
    }
  }

  static getDerivedStateFromProps(
    props: RedactorNodeErrorBoundaryProps,
    state: RedactorNodeErrorBoundaryState
  ): Partial<RedactorNodeErrorBoundaryState> | null {
    if (props.object !== state.object) {
      return { object: props.object, error: null }
    }

    return null
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo): void {
    // eslint-disable-next-line no-console
    console.error('Redactor node render failed', error, info.componentStack)
  }

  render(): React.ReactNode {
    const { error } = this.state

    if (!error) {
      return this.props.children
    }

    if (!this.props.inEditMode) {
      return null
    }

    return (
      <div
        data-redactor-node-error
        style={{
          padding: 8,
          border: '1px dashed #d32f2f',
          color: '#d32f2f',
          fontSize: 12,
          fontFamily: 'monospace',
        }}
      >
        Ошибка отображения блока: {error.message}
      </div>
    )
  }
}
