import { Component, type ReactNode } from "react";

interface State {
  error: Error | null;
}

/** Shows a friendly screen instead of a blank page if something breaks. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div className="shell">
        <div className="screen">
          <h1 className="ttl">Oops, something broke</h1>
          <p className="sub">Your scores are safe. Tap below to go back to the start.</p>
          <pre className="note err">{String(error.stack ?? error.message).slice(0, 600)}</pre>
          <button className="btn" onClick={() => this.setState({ error: null })}>
            Back to start
          </button>
        </div>
      </div>
    );
  }
}
