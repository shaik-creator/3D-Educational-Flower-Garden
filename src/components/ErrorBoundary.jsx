import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="error-fallback" role="alert">
          <div className="error-card">
            <h2>Something went wrong in the garden</h2>
            <p>{this.state.error?.message || 'An unexpected rendering error occurred.'}</p>
            <button className="pill primary" onClick={() => window.location.reload()}>
              Reload Garden
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
