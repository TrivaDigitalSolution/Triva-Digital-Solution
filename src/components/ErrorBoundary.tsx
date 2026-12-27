import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#FBFBF8] px-6 text-center text-[#0F1A17]">
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Terjadi kendala saat memuat halaman
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#4A5954]">
            Periksa koneksi internet atau akses akun Anda, lalu muat ulang halaman ini untuk melanjutkan.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-lg bg-[#0F6B54] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0B5442] whitespace-nowrap shrink-0"
          >
            Muat ulang
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
