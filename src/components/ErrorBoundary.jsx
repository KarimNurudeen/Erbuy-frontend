import { Component } from 'react'

// Keeps one broken section or page from blanking the whole site.
export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidUpdate(prev) {
    if (prev.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false })
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="container page center-text">
        <h1>Something went wrong</h1>
        <p className="muted">This page couldn't load. Please refresh, or try again in a moment.</p>
      </div>
    )
  }
}
