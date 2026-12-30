import { useEffect } from 'react';
import {
  Cloud,
  CloudOff,
  ExternalLink,
  LogIn,
  LogOut,
  RefreshCw,
  Wallet,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { getFirebaseUpgradeHintUrl } from '../services/firebase';

export type SyncStatus = 'local' | 'connecting' | 'synced' | 'offline' | 'error' | 'quota';

interface AccountSyncDrawerProps {
  open: boolean;
  user: User | null;
  authReady: boolean;
  syncStatus: SyncStatus;
  signingIn: boolean;
  merging: boolean;
  expenseCount: number;
  lastError: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onMergeLocal: () => void;
  onOpenExpenses: () => void;
  onClose: () => void;
}

export function AccountSyncDrawer({
  open,
  user,
  authReady,
  syncStatus,
  signingIn,
  merging,
  expenseCount,
  lastError,
  onSignIn,
  onSignOut,
  onMergeLocal,
  onOpenExpenses,
  onClose,
}: AccountSyncDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const statusText = (() => {
    if (!user) return '目前為本機離線模式（僅存此瀏覽器）';
    switch (syncStatus) {
      case 'connecting':
        return '正在同步雲端資料…';
      case 'synced':
        return '已與雲端即時同步（離線也可寫入）';
      case 'offline':
        return '目前離線，變更會暫存於裝置並於連網後補傳';
      case 'quota':
        return '今日免費雲端讀寫額度已達上限';
      case 'error':
        return lastError || '同步暫時失敗，請稍後再試';
      default:
        return '已連線';
    }
  })();

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0e1522]/45 backdrop-blur-[2px] md:items-stretch md:justify-end"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sync-drawer-title"
        className="flex w-full flex-col rounded-t-2xl border-t border-rule bg-surface shadow-2xl animate-panel pb-safe md:h-full md:max-w-sm md:rounded-none md:rounded-l-2xl md:border-l md:border-t-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-rule px-5 py-4">
          <div>
            <h3 id="sync-drawer-title" className="font-editorial text-lg font-semibold text-ink">
              雲端同步與帳戶
            </h3>
            <p className="text-xs text-ink-muted">Firebase 跨裝置即時同步</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉帳戶視窗"
            className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Account Card */}
          <div className="rounded-xl border border-rule bg-paper p-4">
            {!authReady ? (
              <p className="text-xs text-ink-muted">正在檢查登入狀態…</p>
            ) : user ? (
              <div className="flex items-center gap-3">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || '使用者頭像'}
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 rounded-full border border-rule object-cover shrink-0"
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brass-soft font-semibold text-brass shrink-0">
                    {(user.displayName || user.email || 'U').slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-ink">
                    {user.displayName || '已登入使用者'}
                  </div>
                  <div className="truncate text-xs text-ink-muted">{user.email}</div>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <CloudOff className="h-4 w-4 text-ink-muted" />
                  尚未登入雲端同步
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                  使用 Google 帳戶登入後，你的待辦勾選、自訂清單、已造訪景點、口袋收藏、訂位備忘錄與旅費記帳會在手機與電腦間即時同步。
                </p>
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={onSignIn}
                  className="mt-4 inline-flex w-full min-h-[42px] items-center justify-center gap-2 rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brass disabled:opacity-60"
                >
                  <LogIn className="h-4 w-4" />
                  {signingIn ? '登入中…' : '使用 Google 登入'}
                </button>
              </div>
            )}

            <div className="mt-3 flex items-start gap-2 border-t border-rule pt-3 text-xs text-ink-secondary">
              {user && syncStatus !== 'offline' && syncStatus !== 'error' && syncStatus !== 'quota' ? (
                <Cloud className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
              ) : (
                <CloudOff className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-muted" />
              )}
              <span className="leading-relaxed">{statusText}</span>
            </div>

            {syncStatus === 'quota' && (
              <a
                href={getFirebaseUpgradeHintUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-london underline underline-offset-2"
              >
                查看 Firestore 配額資訊
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>

          {/* Sync Scope Info */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-ink-muted">同步內容</h4>
            <ul className="space-y-1.5 text-xs text-ink-secondary">
              <li>• 行前待辦勾選與自訂清單項目</li>
              <li>• 每日行程已造訪站點標記</li>
              <li>• 口袋美食收藏清單</li>
              <li>• 搶票與訂位確認備忘錄</li>
              <li>• 旅費記帳明細、匯率快照與總預算目標</li>
            </ul>
          </div>

          {/* Quick Actions */}
          <div className="space-y-2.5 border-t border-rule pt-4">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenExpenses();
              }}
              className="flex w-full items-center justify-between rounded-xl border border-rule bg-surface px-4 py-3 text-left transition-colors hover:border-brass"
            >
              <span className="inline-flex items-center gap-2 text-sm font-medium text-ink">
                <Wallet className="h-4 w-4 text-brass" />
                打開旅費記帳
              </span>
              <span className="font-data text-xs text-ink-muted tabular-nums">
                {expenseCount} 筆
              </span>
            </button>

            {user && (
              <button
                type="button"
                disabled={merging}
                onClick={onMergeLocal}
                className="inline-flex w-full min-h-[40px] items-center justify-center gap-2 rounded-lg border border-rule bg-surface px-4 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-brass hover:text-brass disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${merging ? 'animate-spin' : ''}`} />
                {merging ? '合併上傳中…' : '將本機現有資料合併至雲端'}
              </button>
            )}

            {user && (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex w-full min-h-[40px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-paris"
              >
                <LogOut className="h-3.5 w-3.5" />
                登出 Google 帳戶
              </button>
            )}
          </div>

          <p className="text-[11px] leading-relaxed text-ink-muted">
            部署到 GitHub Pages 時，請確認已在 Firebase Console 的 Authentication → Settings → Authorized domains 加入你的 github.io 網域。
          </p>
        </div>
      </div>
    </div>
  );
}
