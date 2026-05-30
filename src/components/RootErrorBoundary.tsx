import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

/** Catches fatal render errors so the app never stays on a blank screen. */
export default class RootErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || "Unknown error" };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Root render error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FDF9F6] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#8b1a1a]/15 bg-white p-8 text-center shadow-lg">
            <p className="font-display text-xl font-bold text-[#8b1a1a] mb-2">Something went wrong</p>
            <p className="font-body text-sm text-[#4A2511]/70 mb-4">
              The app could not load. Please refresh the page.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-xl bg-[#8b1a1a] text-white text-sm font-body font-semibold"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
