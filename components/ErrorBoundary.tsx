import React from 'react';

/** Shows a way out instead of a blank page if a screen fails to render. */
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  declare props: Readonly<{ children: React.ReactNode }>;
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.error(error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center gap-4">
        <h1 className="text-3xl font-bold">Something went wrong</h1>
        <a href="/" className="text-blue-600 dark:text-blue-400 underline">Reload the home page</a>
      </div>
    );
  }
}

export default ErrorBoundary;
