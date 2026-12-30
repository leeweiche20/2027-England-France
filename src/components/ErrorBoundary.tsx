import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RotateCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || '發生未預期的錯誤',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application Error:', error, errorInfo);
  }

  public render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-dvh items-center justify-center bg-paper px-6 py-12 text-ink">
        <div className="w-full max-w-md rounded-2xl border border-rule bg-surface p-6 text-center shadow-sm">
          <h1 className="font-editorial text-xl font-semibold text-ink">頁面暫時無法顯示</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            系統遇到暫時性錯誤，請重新載入頁面再試一次。你的離線與雲端資料不會受到影響。
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brass"
          >
            <RotateCw className="h-4 w-4" />
            重新載入
          </button>
        </div>
      </div>
    );
  }
}
