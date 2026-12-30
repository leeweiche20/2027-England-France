import { useEffect, useState } from 'react';
import {
  Cloud,
  CloudOff,
  ExternalLink,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  Trash2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { getFirebaseUpgradeHintUrl } from '../services/firebase';
import { isTripOwnerEmailClient } from '../types/expense';

export type SyncStatus = 'local' | 'connecting' | 'synced' | 'offline' | 'error' | 'quota';

interface AccountSyncDrawerProps {
  open: boolean;
  user: User | null;
  authReady: boolean;
  syncStatus: SyncStatus;
  signingIn: boolean;
  merging: boolean;
  isSharedMember: boolean;
  extraMemberEmails: string[];
  expenseCount: number;
  lastError: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onMergeLocal: () => void;
  onSaveExtraMembers: (emails: string[]) => Promise<void>;
  onOpenExpenses: () => void;
  onClose: () => void;
}

const BOOTSTRAPPED_LABELS = [
  { name: 'John', email: 'leeweiche20@gmail.com' },
  { name: 'Sharon', email: 'moiestpour@gmail.com' },
  { name: 'Hailyn', email: 'hailyn.hau@gmail.com' },
];

export function AccountSyncDrawer({
  open,
  user,
  authReady,
  syncStatus,
  signingIn,
  merging,
  isSharedMember,
  extraMemberEmails,
  expenseCount,
  lastError,
  onSignIn,
  onSignOut,
  onMergeLocal,
  onSaveExtraMembers,
  onOpenExpenses,
  onClose,
}: AccountSyncDrawerProps) {
  const [newEmail, setNewEmail] = useState('');
  const [savingMembers, setSavingMembers] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const isOwner = isTripOwnerEmailClient(user?.email);

  const statusText = (() => {
    if (!user) return '目前為本機離線模式（僅存此瀏覽器）';
    switch (syncStatus) {
      case 'connecting':
        return '正在同步雲端資料…';
      case 'synced':
        return isSharedMember
          ? '已連線：個人行程同步＋四人共用帳本即時同步'
          : '已連線個人同步（此帳號尚未加入共用帳本白名單）';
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

  const handleAddEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newEmail.trim().toLowerCase();
    if (!cleaned || !cleaned.includes('@') || !cleaned.includes('.')) {
      setEmailError('請輸入正確的 Gmail 信箱');
      return;
    }
    if (BOOTSTRAPPED_LABELS.some((m) => m.email === cleaned) || extraMemberEmails.includes(cleaned)) {
      setEmailError('這個信箱已在名單內');
      return;
    }
    if (extraMemberEmails.length >= 5) {
      setEmailError('最多可再新增 5 個信箱');
      return;
    }
    setEmailError(null);
    setSavingMembers(true);
    try {
      await onSaveExtraMembers([...extraMemberEmails, cleaned]);
      setNewEmail('');
    } finally {
      setSavingMembers(false);
    }
  };

  const handleRemoveEmail = async (target: string) => {
    setSavingMembers(true);
    try {
      await onSaveExtraMembers(extraMemberEmails.filter((e) => e !== target));
    } finally {
      setSavingMembers(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0e1522]/45 backdrop-blur-[2px] md:items-stretch md:justify-end"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sync-drawer-title"
        className="flex max-h-[90dvh] w-full flex-col rounded-t-2xl border-t border-rule bg-surface shadow-2xl animate-panel pb-safe md:h-full md:max-h-none md:max-w-sm md:rounded-none md:rounded-l-2xl md:border-l md:border-t-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-rule px-5 py-4 shrink-0">
          <div>
            <h3 id="sync-drawer-title" className="font-editorial text-lg font-semibold text-ink">
              雲端同步與帳戶
            </h3>
            <p className="text-xs text-ink-muted">個人行程同步 · 四人共用帳本</p>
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
                  使用 Google 登入後，可跨裝置同步自己的待辦清單與備忘，並與 John、Sharon、Hailyn、Arthur 即時共用同一份旅費帳本。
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

          {/* Shared Ledger Members (Visible when signed in as member) */}
          {user && isSharedMember && (
            <div className="space-y-2.5 rounded-xl border border-rule bg-surface p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                <Users className="h-3.5 w-3.5 text-brass" />
                共用帳本成員
              </div>
              <ul className="space-y-1.5 text-xs text-ink-secondary">
                {BOOTSTRAPPED_LABELS.map((m) => (
                  <li key={m.email} className="flex items-center justify-between gap-2">
                    <span className="font-medium text-ink">{m.name}</span>
                    <span className="truncate font-data text-[11px] text-ink-muted">{m.email}</span>
                  </li>
                ))}
                {extraMemberEmails.map((email) => (
                  <li key={email} className="flex items-center justify-between gap-2">
                    <span className="truncate font-data text-[11px] text-ink">{email}</span>
                    {isOwner && (
                      <button
                        type="button"
                        disabled={savingMembers}
                        onClick={() => void handleRemoveEmail(email)}
                        aria-label={`移除 ${email}`}
                        className="rounded p-1 text-ink-muted transition-colors hover:bg-paris-soft hover:text-paris disabled:opacity-50"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>

              {isOwner ? (
                <form onSubmit={(e) => void handleAddEmail(e)} className="border-t border-rule pt-3">
                  <label className="text-[11px] font-medium text-ink-muted">
                    允許新成員加入
                  </label>
                  <div className="mt-1.5 flex gap-1.5">
                    <input
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="輸入成員 Gmail"
                      className="min-w-0 flex-1 rounded-lg border border-rule bg-paper px-2.5 py-1.5 text-xs text-ink outline-none focus:border-brass"
                    />
                    <button
                      type="submit"
                      disabled={savingMembers}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brass disabled:opacity-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      加入
                    </button>
                  </div>
                  {emailError && <p className="mt-1 text-[11px] text-paris">{emailError}</p>}
                </form>
              ) : (
                extraMemberEmails.length === 0 && (
                  <p className="border-t border-rule pt-2 text-[11px] text-ink-muted">
                    如需加入新成員，請由 John 在帳戶設定中新增。
                  </p>
                )
              )}
            </div>
          )}

          {user && !isSharedMember && (
            <div className="rounded-xl border border-brass/30 bg-brass-soft/35 p-3.5 text-xs leading-relaxed text-ink-secondary">
              目前這個 Google 帳號尚未加入四人共用帳本名單，因此記帳只會存於你自己的空間。請 John 在他的「雲端同步與帳戶」輸入你的 Gmail 即可加入共用！
            </div>
          )}

          {/* Sync Scope Info */}
          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold text-ink-muted">同步範圍說明</h4>
            <ul className="space-y-1 text-xs text-ink-secondary">
              <li>• <strong className="font-medium text-ink">四人即時共用</strong>：旅費記帳明細、預算目標、結算結果</li>
              <li>• <strong className="font-medium text-ink">個人帳號獨立</strong>：待辦勾選、自訂清單、已造訪景點、口袋收藏、訂位備忘錄</li>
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
                打開{isSharedMember ? '四人共用帳本' : '旅費記帳'}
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
                {merging ? '合併上傳中…' : '將本機資料合併至雲端'}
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
        </div>
      </div>
    </div>
  );
}
