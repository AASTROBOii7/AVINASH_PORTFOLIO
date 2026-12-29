import { Component } from 'react'

/** Shows the fallback in place of children that could not be drawn. */
export default class Guard extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail?.() }
  render() { return this.state.failed ? (this.props.fallback ?? null) : this.props.children }
}
