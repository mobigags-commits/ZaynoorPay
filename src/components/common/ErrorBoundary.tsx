import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering issue occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ZaynoorPay ErrorBoundary]', error, info);
  }

  handleRecover = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.hash = '/';
  };

  handleHardReset = () => {
    try {
      localStorage.removeItem('zaynoor_user');
      localStorage.removeItem('zaynoor_txs');
      localStorage.removeItem('zaynoor_ben');
      localStorage.removeItem('zaynoor_owner_wallet');
    } catch {
      // ignore storage errors
    }
    this.setState({ hasError: false, errorMessage: '' });
    window.location.hash = '/';
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B1224] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#101A33] border border-slate-700 rounded-3xl p-8 text-center space-y-5 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7 text-rose-400" />
            </div>
            <div className="space-y-2">
              <h1 className="text-xl font-extrabold tracking-tight">Something Went Wrong</h1>
              <p className="text-xs text-slate-300 leading-relaxed">
                {this.state.errorMessage}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={this.handleRecover}
                className="flex-1 py-2.5 px-4 bg-[#D6B36A] hover:bg-[#c5a259] text-[#101A33] font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Return Home</span>
              </button>
              <button
                onClick={this.handleHardReset}
                className="flex-1 py-2.5 px-4 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reset & Reload</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
