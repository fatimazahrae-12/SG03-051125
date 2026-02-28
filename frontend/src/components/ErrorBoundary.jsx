import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
    this.handleReset = this.handleReset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary', error, info);
  }

  handleReset() {
    this.setState({ hasError: false, error: null });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-cream">
          <div className="bg-white rounded-xl shadow-lg p-6 max-w-md w-full text-center">
            <div className="text-5xl mb-2">⚠️</div>
            <h1 className="text-xl font-bold text-navy mb-2">Une erreur est survenue</h1>
            <p className="text-sm text-violet-deep mb-4">Veuillez réessayer. Si le problème persiste, contactez le support.</p>
            <button onClick={this.handleReset} className="px-4 py-2 bg-primary text-white rounded-lg">Réessayer</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
