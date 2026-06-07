import { Component, type ErrorInfo, type ReactNode } from "react";
import { Link } from "react-router-dom";

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[ErrorBoundary]", error.message, error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-2xl border border-[#8b1a1a]/15 bg-white p-8 text-center my-8">
          <p className="font-display text-lg font-bold text-[#4A2511] mb-2">
            {this.props.fallbackTitle ?? "Something went wrong"}
          </p>
          <p className="font-body text-sm text-[#4A2511]/70 mb-4">
            This section could not be displayed. Please try again.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              className="px-5 py-2.5 rounded-xl border border-[#8b1a1a]/20 text-sm font-body font-semibold text-[#8b1a1a]"
            >
              Retry
            </button>
            <Link
              to="/"
              className="px-5 py-2.5 rounded-xl bg-[#8b1a1a] text-white text-sm font-body font-semibold"
            >
              Go home
            </Link>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
