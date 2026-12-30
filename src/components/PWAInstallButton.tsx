import { useEffect, useState } from 'react';
import { Download, PlusSquare, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    if (!showIOSGuide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowIOSGuide(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showIOSGuide]);

  // Suppress automatically when already installed / running in standalone mode
  if (isInstalled) {
    return null;
  }

  // Chromium / Android / Desktop native install prompt
  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        aria-label="安裝離線 App"
        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-brass/50 bg-brass-soft px-2.5 py-1.5 text-xs font-semibold text-brass transition-colors hover:bg-brass hover:text-white whitespace-nowrap shrink-0 sm:px-3"
      >
        <Download className="h-3.5 w-3.5 shrink-0" />
        <span className="hidden sm:inline">安裝 App</span>
      </button>
    );
  }

  // iOS Safari fallback guided modal
  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="加入主畫面離線使用"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-brass/50 bg-brass-soft px-2.5 py-1.5 text-xs font-semibold text-brass transition-colors hover:bg-brass hover:text-white whitespace-nowrap shrink-0 sm:px-3"
        >
          <Download className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden sm:inline">安裝 App</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#0e1522]/55 p-4 backdrop-blur-[2px] sm:items-center"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="ios-install-title"
              className="w-full max-w-sm rounded-2xl border border-rule bg-surface p-6 text-ink shadow-2xl animate-panel"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="./apple-touch-icon.png"
                    alt="2027 英法行程 App 圖示"
                    className="h-11 w-11 rounded-xl border border-rule shadow-xs"
                  />
                  <div>
                    <h3 id="ios-install-title" className="text-base font-semibold text-ink">
                      加入 iPhone 主畫面
                    </h3>
                    <p className="text-xs text-ink-muted">離線也能查行程與小抄</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="關閉教學視窗"
                  className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <ol className="mt-5 space-y-3 text-sm text-ink-secondary">
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brass-soft font-data text-xs font-semibold text-brass">
                    1
                  </span>
                  <span className="pt-0.5 leading-relaxed">
                    點擊 Safari 工具列的
                    <span className="mx-1 inline-flex items-center gap-1 font-semibold text-london">
                      <Share className="h-3.5 w-3.5" />
                      分享
                    </span>
                    按鈕。
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brass-soft font-data text-xs font-semibold text-brass">
                    2
                  </span>
                  <span className="pt-0.5 leading-relaxed">
                    往下滑動選單，點選
                    <span className="mx-1 inline-flex items-center gap-1 font-semibold text-ink">
                      <PlusSquare className="h-3.5 w-3.5" />
                      加入主畫面
                    </span>
                    。
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brass-soft font-data text-xs font-semibold text-brass">
                    3
                  </span>
                  <span className="pt-0.5 leading-relaxed">
                    點擊右上角「<strong>新增</strong>」，之後就能像 App 一樣全螢幕開啟。
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full rounded-lg bg-ink py-2.5 text-sm font-medium text-white transition-colors hover:bg-london"
              >
                我知道了
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
