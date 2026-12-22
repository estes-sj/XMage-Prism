import { reportError } from '../lib/clientErrors'
import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback: (error: Error, reset: () => void) => ReactNode
}

/** Catches a crash below it and shows `fallback` instead of a blank page. */
export class ErrorBoundary extends Component<Props, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: unknown) {
    return { error: error instanceof Error ? error : new Error(String(error)) }
  }

  componentDidCatch(error: unknown) {
    reportError(error)
  }

  render() {
    return this.state.error ? this.props.fallback(this.state.error, () => this.setState({ error: null })) : this.props.children
  }
}

/** What a crash shows: what happened, the ways out, and the error itself folded away. */
export function CrashCard({ title, text, error, children }: { title: string; text: string; error: Error; children: ReactNode }) {
  return (
    <div className="crash" role="alert">
      <h2>{title}</h2>
      <p className="muted">{text}</p>
      <div className="row">{children}</div>
      <details>
        <summary>Details</summary>
        <code>{error.message}</code>
      </details>
    </div>
  )
}
