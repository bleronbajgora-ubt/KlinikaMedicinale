import { Component } from "react";
import Button from "./ui/Button";

/**
 * Catches render errors in child components so the whole app does not go blank.
 * Wrap route content or the router tree from main.jsx.
 */
export default class ErrorBoundary extends Component {
  state = { hasError: false, message: "" };

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || "Something went wrong." };
  }

  componentDidCatch(error, info) {
    console.error("[ErrorBoundary]", error, info?.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-8 text-center">
          <h1 className="text-xl font-semibold text-slate-100">This screen hit an error</h1>
          <p className="max-w-md text-sm text-slate-400">{this.state.message}</p>
          <Button
            variant="primary"
            onClick={() => {
              this.setState({ hasError: false, message: "" });
              window.location.assign("/");
            }}
          >
            Go to dashboard
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}
