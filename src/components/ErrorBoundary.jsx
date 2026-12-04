import { Component } from 'react'
import ErrorFallback from '../pages/errors/ErrorFallback.jsx'

/**
 * Altındaki bir bileşen hata fırlatırsa uygulamanın beyaz ekrana düşmesini engeller ve
 * genel hata sayfasını gösterir. resetKey değişince (ör. başka sayfaya geçilince) sıfırlanır.
 *
 * <ErrorBoundary resetKey={pathname}><Outlet /></ErrorBoundary>
 */
export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    // Supabase / izleme aracı gelince buradan raporlanacak
    if (import.meta.env.DEV) console.error('ErrorBoundary yakaladı:', error, info.componentStack)
  }

  componentDidUpdate(previousProps) {
    if (this.state.error && previousProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null })
    }
  }

  retry = () => this.setState({ error: null })

  render() {
    if (this.state.error) return <ErrorFallback onRetry={this.retry} />
    return this.props.children
  }
}
