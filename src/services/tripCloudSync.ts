import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { ChecklistItem, ReservationMemo } from '../data/itineraryData';
import {
  clampString,
  isMemberId,
  sanitizeExpenseId,
  sanitizeSplitMembers,
  SCHEMA_LIMITS,
  type ExpenseCategory,
  type ExpenseCurrency,
  type PaymentMethod,
  type TripExpenseItem,
} from '../types/expense';
import { db, handleFirestoreError, OperationType } from './firebase';

export interface CloudTripState {
  checkedIds: string[];
  visitedStopKeys: string[];
  favoritePocketIds: string[];
  updatedAtMs: number;
}

export interface CloudMemoOverlay {
  id: string;
  provider: string;
  code: string;
  notes: string;
  updatedAtMs: number;
}

export interface CloudTripSettings {
  budgetTwd: number;
  updatedAtMs: number;
}

function toMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  return 0;
}

function sanitizeIdList(ids: string[], maxLen: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of ids) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim().slice(0, 128);
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
    if (out.length >= maxLen) break;
  }
  return out;
}

export function subscribeTripState(
  uid: string,
  onData: (state: CloudTripState | null) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = `users/${uid}/tripState/main`;
  const ref = doc(db, 'users', uid, 'tripState', 'main');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data();
      onData({
        checkedIds: Array.isArray(d.checkedIds) ? (d.checkedIds as string[]) : [],
        visitedStopKeys: Array.isArray(d.visitedStopKeys) ? (d.visitedStopKeys as string[]) : [],
        favoritePocketIds: Array.isArray(d.favoritePocketIds)
          ? (d.favoritePocketIds as string[])
          : [],
        updatedAtMs: toMs(d.updatedAt),
      });
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function saveTripState(
  uid: string,
  checkedIds: string[],
  visitedStopKeys: string[],
  favoritePocketIds: string[]
): Promise<void> {
  const path = `users/${uid}/tripState/main`;
  const ref = doc(db, 'users', uid, 'tripState', 'main');
  const cleanChecked = sanitizeIdList(checkedIds, SCHEMA_LIMITS.checkedIdsMaxItems);
  const cleanVisited = sanitizeIdList(visitedStopKeys, SCHEMA_LIMITS.visitedStopKeysMaxItems);
  const cleanFavs = sanitizeIdList(favoritePocketIds, SCHEMA_LIMITS.favoritePocketIdsMaxItems);

  try {
    await setDoc(
      ref,
      {
        ownerId: uid,
        checkedIds: cleanChecked,
        visitedStopKeys: cleanVisited,
        favoritePocketIds: cleanFavs,
        updatedAt: serverTimestamp(),
      },
      { merge: false }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeCustomChecks(
  uid: string,
  onData: (items: ChecklistItem[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = `users/${uid}/customChecks`;
  const q = query(collection(db, path), where('ownerId', '==', uid), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const items: { item: ChecklistItem; ts: number }[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        if (typeof d.text === 'string') {
          items.push({
            item: { id: docSnap.id, text: d.text, custom: true },
            ts: toMs(d.createdAt),
          });
        }
      });
      items.sort((a, b) => a.ts - b.ts);
      onData(items.map((x) => x.item));
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createCustomCheck(uid: string, id: string, text: string): Promise<void> {
  const safeId = sanitizeExpenseId(id);
  const cleanText = clampString(text, SCHEMA_LIMITS.customCheckMaxLength);
  if (!cleanText) return;
  const path = `users/${uid}/customChecks/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'customChecks', safeId), {
      ownerId: uid,
      text: cleanText,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCustomCheck(uid: string, id: string): Promise<void> {
  const safeId = sanitizeExpenseId(id);
  const path = `users/${uid}/customChecks/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'customChecks', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeMemos(
  uid: string,
  onData: (overlays: CloudMemoOverlay[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = `users/${uid}/memos`;
  const q = query(collection(db, path), where('ownerId', '==', uid), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const list: CloudMemoOverlay[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        list.push({
          id: docSnap.id,
          provider: typeof d.provider === 'string' ? d.provider : '',
          code: typeof d.code === 'string' ? d.code : '',
          notes: typeof d.notes === 'string' ? d.notes : '',
          updatedAtMs: toMs(d.updatedAt),
        });
      });
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveMemo(uid: string, memo: ReservationMemo): Promise<void> {
  const safeId = sanitizeExpenseId(memo.id);
  const path = `users/${uid}/memos/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'memos', safeId), {
      ownerId: uid,
      provider: memo.provider.slice(0, SCHEMA_LIMITS.memoProviderMaxLength),
      code: memo.code.slice(0, SCHEMA_LIMITS.memoCodeMaxLength),
      notes: memo.notes.slice(0, SCHEMA_LIMITS.memoNotesMaxLength),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeExpenses(
  uid: string,
  onData: (items: TripExpenseItem[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = `users/${uid}/expenses`;
  const q = query(collection(db, path), where('ownerId', '==', uid), limit(300));
  return onSnapshot(
    q,
    (snap) => {
      const list: TripExpenseItem[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        list.push({
          id: docSnap.id,
          day: typeof d.day === 'number' ? d.day : 1,
          title: typeof d.title === 'string' ? d.title : '',
          category: (d.category as ExpenseCategory) || 'other',
          currency: (d.currency as ExpenseCurrency) || 'GBP',
          amount: typeof d.amount === 'number' ? d.amount : 0,
          rateToTwd: typeof d.rateToTwd === 'number' ? d.rateToTwd : 1,
          amountTwd: typeof d.amountTwd === 'number' ? d.amountTwd : 0,
          paymentMethod: (d.paymentMethod as PaymentMethod) || 'card',
          paidBy: isMemberId(d.paidBy) ? d.paidBy : 'me',
          splitBetween: sanitizeSplitMembers(d.splitBetween),
          note: typeof d.note === 'string' ? d.note : '',
          createdAtMs: toMs(d.createdAt),
          updatedAtMs: toMs(d.updatedAt),
        });
      });
      list.sort((a, b) => b.day - a.day || b.createdAtMs - a.createdAtMs);
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

function buildExpensePayload(uid: string, item: Omit<TripExpenseItem, 'id' | 'createdAtMs' | 'updatedAtMs'>) {
  const day = Math.min(15, Math.max(1, Math.round(item.day)));
  const title = clampString(item.title, SCHEMA_LIMITS.expenseTitleMaxLength) || '未命名消費';
  const amount = Math.min(SCHEMA_LIMITS.maxAmount, Math.max(0.01, Number(item.amount) || 0.01));
  const rateToTwd = Math.min(
    SCHEMA_LIMITS.maxRateToTwd,
    Math.max(0.01, item.currency === 'TWD' ? 1 : Number(item.rateToTwd) || 1)
  );
  const amountTwd = Math.min(500000000, Math.max(0, Math.round(amount * rateToTwd)));
  const note = clampString(item.note || '', SCHEMA_LIMITS.expenseNoteMaxLength);

  return {
    ownerId: uid,
    day,
    title,
    category: item.category,
    currency: item.currency,
    amount: Math.round(amount * 100) / 100,
    rateToTwd: Math.round(rateToTwd * 10000) / 10000,
    amountTwd,
    paymentMethod: item.paymentMethod,
    paidBy: isMemberId(item.paidBy) ? item.paidBy : 'me',
    splitBetween: sanitizeSplitMembers(item.splitBetween),
    note,
  };
}

export async function createExpense(
  uid: string,
  item: TripExpenseItem
): Promise<void> {
  const safeId = sanitizeExpenseId(item.id);
  const path = `users/${uid}/expenses/${safeId}`;
  const payload = buildExpensePayload(uid, item);
  try {
    await setDoc(doc(db, 'users', uid, 'expenses', safeId), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateExpense(
  uid: string,
  item: TripExpenseItem
): Promise<void> {
  const safeId = sanitizeExpenseId(item.id);
  const path = `users/${uid}/expenses/${safeId}`;
  const payload = buildExpensePayload(uid, item);
  try {
    await updateDoc(doc(db, 'users', uid, 'expenses', safeId), {
      day: payload.day,
      title: payload.title,
      category: payload.category,
      currency: payload.currency,
      amount: payload.amount,
      rateToTwd: payload.rateToTwd,
      amountTwd: payload.amountTwd,
      paymentMethod: payload.paymentMethod,
      paidBy: payload.paidBy,
      splitBetween: payload.splitBetween,
      note: payload.note,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteExpense(uid: string, id: string): Promise<void> {
  const safeId = sanitizeExpenseId(id);
  const path = `users/${uid}/expenses/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'expenses', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeTripSettings(
  uid: string,
  onData: (settings: CloudTripSettings | null) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = `users/${uid}/tripMeta/settings`;
  const ref = doc(db, 'users', uid, 'tripMeta', 'settings');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data();
      onData({
        budgetTwd: typeof d.budgetTwd === 'number' ? d.budgetTwd : 0,
        updatedAtMs: toMs(d.updatedAt),
      });
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function saveTripBudget(uid: string, budgetTwd: number): Promise<void> {
  const safeBudget = Math.min(SCHEMA_LIMITS.maxBudgetTwd, Math.max(0, Math.round(budgetTwd) || 0));
  const path = `users/${uid}/tripMeta/settings`;
  try {
    await setDoc(doc(db, 'users', uid, 'tripMeta', 'settings'), {
      ownerId: uid,
      budgetTwd: safeBudget,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface LocalSyncBundle {
  checkedMap: Record<string, boolean>;
  visitedStops: Record<string, boolean>;
  favoritePocketIds: Record<string, boolean>;
  customItems: ChecklistItem[];
  memos: ReservationMemo[];
  expenses: TripExpenseItem[];
  budgetTwd: number;
}

/**
 * Merges local state into Firestore (only fills cloud docs that are missing or unions IDs)
 * when explicitly triggered or on first cloud sign-in for a brand-new account.
 */
export async function mergeLocalBundleToCloud(
  uid: string,
  local: LocalSyncBundle,
  onlyIfCloudEmpty = false
): Promise<{ uploaded: boolean; mergedCount: number }> {
  const statePath = `users/${uid}/tripState/main`;
  try {
    const stateRef = doc(db, 'users', uid, 'tripState', 'main');
    const stateSnap = await getDoc(stateRef);
    const [checksSnap, memosSnap, expensesSnap, settingsSnap] = await Promise.all([
      getDocs(query(collection(db, `users/${uid}/customChecks`), where('ownerId', '==', uid), limit(100))),
      getDocs(query(collection(db, `users/${uid}/memos`), where('ownerId', '==', uid), limit(50))),
      getDocs(query(collection(db, `users/${uid}/expenses`), where('ownerId', '==', uid), limit(300))),
      getDoc(doc(db, 'users', uid, 'tripMeta', 'settings')),
    ]);

    const cloudIsEmpty =
      !stateSnap.exists() && checksSnap.empty && memosSnap.empty && expensesSnap.empty;

    if (onlyIfCloudEmpty && !cloudIsEmpty) {
      return { uploaded: false, mergedCount: 0 };
    }

    const existingChecked = stateSnap.exists()
      ? ((stateSnap.data().checkedIds as string[]) ?? [])
      : [];
    const existingVisited = stateSnap.exists()
      ? ((stateSnap.data().visitedStopKeys as string[]) ?? [])
      : [];
    const existingFavs = stateSnap.exists()
      ? ((stateSnap.data().favoritePocketIds as string[]) ?? [])
      : [];

    const localChecked = Object.keys(local.checkedMap).filter((k) => local.checkedMap[k]);
    const localVisited = Object.keys(local.visitedStops).filter((k) => local.visitedStops[k]);
    const localFavs = Object.keys(local.favoritePocketIds).filter((k) => local.favoritePocketIds[k]);

    const existingCheckIds = new Set(checksSnap.docs.map((d) => d.id));
    const existingMemoIds = new Set(memosSnap.docs.map((d) => d.id));
    const existingExpenseIds = new Set(expensesSnap.docs.map((d) => d.id));

    const batch = writeBatch(db);
    let mergedCount = 0;

    batch.set(stateRef, {
      ownerId: uid,
      checkedIds: sanitizeIdList([...existingChecked, ...localChecked], SCHEMA_LIMITS.checkedIdsMaxItems),
      visitedStopKeys: sanitizeIdList(
        [...existingVisited, ...localVisited],
        SCHEMA_LIMITS.visitedStopKeysMaxItems
      ),
      favoritePocketIds: sanitizeIdList(
        [...existingFavs, ...localFavs],
        SCHEMA_LIMITS.favoritePocketIdsMaxItems
      ),
      updatedAt: serverTimestamp(),
    });
    mergedCount += 1;

    for (const item of local.customItems.slice(0, 50)) {
      const safeId = sanitizeExpenseId(item.id);
      if (existingCheckIds.has(safeId)) continue;
      const cleanText = clampString(item.text, SCHEMA_LIMITS.customCheckMaxLength);
      if (!cleanText) continue;
      batch.set(doc(db, 'users', uid, 'customChecks', safeId), {
        ownerId: uid,
        text: cleanText,
        createdAt: serverTimestamp(),
      });
      mergedCount += 1;
    }

    for (const memo of local.memos.slice(0, 30)) {
      const safeId = sanitizeExpenseId(memo.id);
      if (existingMemoIds.has(safeId)) continue;
      if (!memo.code.trim() && !memo.notes.trim()) continue;
      batch.set(doc(db, 'users', uid, 'memos', safeId), {
        ownerId: uid,
        provider: memo.provider.slice(0, SCHEMA_LIMITS.memoProviderMaxLength),
        code: memo.code.slice(0, SCHEMA_LIMITS.memoCodeMaxLength),
        notes: memo.notes.slice(0, SCHEMA_LIMITS.memoNotesMaxLength),
        updatedAt: serverTimestamp(),
      });
      mergedCount += 1;
    }

    for (const exp of local.expenses.slice(0, 150)) {
      const safeId = sanitizeExpenseId(exp.id);
      if (existingExpenseIds.has(safeId)) continue;
      const payload = buildExpensePayload(uid, exp);
      batch.set(doc(db, 'users', uid, 'expenses', safeId), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      mergedCount += 1;
    }

    if (!settingsSnap.exists() && local.budgetTwd > 0) {
      batch.set(doc(db, 'users', uid, 'tripMeta', 'settings'), {
        ownerId: uid,
        budgetTwd: Math.min(SCHEMA_LIMITS.maxBudgetTwd, Math.round(local.budgetTwd)),
        updatedAt: serverTimestamp(),
      });
      mergedCount += 1;
    }

    await batch.commit();
    return { uploaded: true, mergedCount };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, statePath);
  }
}

// ---------- Shared 4-Member Trip Ledger (John, Sharon, Hailyn, Arthur) ----------
export const SHARED_TRIP_ID = 'uk-fr-2027';

export interface SharedTripSettingsData {
  budgetTwd: number;
  extraMemberEmails: string[];
  updatedAtMs: number;
}

function buildSharedExpensePayload(
  uid: string,
  email: string,
  item: Omit<TripExpenseItem, 'id' | 'createdAtMs' | 'updatedAtMs'>
) {
  const day = Math.min(15, Math.max(1, Math.round(item.day)));
  const title = clampString(item.title, SCHEMA_LIMITS.expenseTitleMaxLength) || '未命名消費';
  const amount = Math.min(SCHEMA_LIMITS.maxAmount, Math.max(0.01, Number(item.amount) || 0.01));
  const rateToTwd = Math.min(
    SCHEMA_LIMITS.maxRateToTwd,
    Math.max(0.01, item.currency === 'TWD' ? 1 : Number(item.rateToTwd) || 1)
  );
  const amountTwd = Math.min(500000000, Math.max(0, Math.round(amount * rateToTwd)));
  const note = clampString(item.note || '', SCHEMA_LIMITS.expenseNoteMaxLength);

  return {
    tripId: SHARED_TRIP_ID,
    createdByUid: uid,
    createdByEmail: email.trim().toLowerCase().slice(0, 120),
    day,
    title,
    category: item.category,
    currency: item.currency,
    amount: Math.round(amount * 100) / 100,
    rateToTwd: Math.round(rateToTwd * 10000) / 10000,
    amountTwd,
    paymentMethod: item.paymentMethod,
    paidBy: isMemberId(item.paidBy) ? item.paidBy : 'me',
    splitBetween: sanitizeSplitMembers(item.splitBetween),
    note,
  };
}

export function subscribeSharedExpenses(
  onData: (items: TripExpenseItem[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = `sharedTrips/${SHARED_TRIP_ID}/expenses`;
  const q = query(collection(db, path), where('tripId', '==', SHARED_TRIP_ID), limit(300));
  return onSnapshot(
    q,
    (snap) => {
      const list: TripExpenseItem[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        list.push({
          id: docSnap.id,
          day: typeof d.day === 'number' ? d.day : 1,
          title: typeof d.title === 'string' ? d.title : '',
          category: (d.category as ExpenseCategory) || 'other',
          currency: (d.currency as ExpenseCurrency) || 'GBP',
          amount: typeof d.amount === 'number' ? d.amount : 0,
          rateToTwd: typeof d.rateToTwd === 'number' ? d.rateToTwd : 1,
          amountTwd: typeof d.amountTwd === 'number' ? d.amountTwd : 0,
          paymentMethod: (d.paymentMethod as PaymentMethod) || 'card',
          paidBy: isMemberId(d.paidBy) ? d.paidBy : 'me',
          splitBetween: sanitizeSplitMembers(d.splitBetween),
          note: typeof d.note === 'string' ? d.note : '',
          createdAtMs: toMs(d.createdAt),
          updatedAtMs: toMs(d.updatedAt),
        });
      });
      list.sort((a, b) => b.day - a.day || b.createdAtMs - a.createdAtMs);
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createSharedExpense(
  uid: string,
  email: string,
  item: TripExpenseItem
): Promise<void> {
  const safeId = sanitizeExpenseId(item.id);
  const path = `sharedTrips/${SHARED_TRIP_ID}/expenses/${safeId}`;
  const payload = buildSharedExpensePayload(uid, email, item);
  try {
    await setDoc(doc(db, 'sharedTrips', SHARED_TRIP_ID, 'expenses', safeId), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateSharedExpense(
  uid: string,
  email: string,
  item: TripExpenseItem
): Promise<void> {
  const safeId = sanitizeExpenseId(item.id);
  const path = `sharedTrips/${SHARED_TRIP_ID}/expenses/${safeId}`;
  const payload = buildSharedExpensePayload(uid, email, item);
  try {
    await updateDoc(doc(db, 'sharedTrips', SHARED_TRIP_ID, 'expenses', safeId), {
      day: payload.day,
      title: payload.title,
      category: payload.category,
      currency: payload.currency,
      amount: payload.amount,
      rateToTwd: payload.rateToTwd,
      amountTwd: payload.amountTwd,
      paymentMethod: payload.paymentMethod,
      paidBy: payload.paidBy,
      splitBetween: payload.splitBetween,
      note: payload.note,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSharedExpense(id: string): Promise<void> {
  const safeId = sanitizeExpenseId(id);
  const path = `sharedTrips/${SHARED_TRIP_ID}/expenses/${safeId}`;
  try {
    await deleteDoc(doc(db, 'sharedTrips', SHARED_TRIP_ID, 'expenses', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeSharedSettings(
  onData: (settings: SharedTripSettingsData | null) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = `sharedTrips/${SHARED_TRIP_ID}/meta/settings`;
  const ref = doc(db, 'sharedTrips', SHARED_TRIP_ID, 'meta', 'settings');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data();
      const rawEmails = Array.isArray(d.extraMemberEmails) ? d.extraMemberEmails : [];
      const extraMemberEmails = rawEmails
        .filter((e): e is string => typeof e === 'string' && e.trim().length >= 3)
        .map((e) => e.trim().toLowerCase())
        .slice(0, 5);
      onData({
        budgetTwd: typeof d.budgetTwd === 'number' ? d.budgetTwd : 0,
        extraMemberEmails,
        updatedAtMs: toMs(d.updatedAt),
      });
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function saveSharedBudget(
  uid: string,
  budgetTwd: number,
  currentExtraEmails: string[],
  isOwner: boolean
): Promise<void> {
  const safeBudget = Math.min(SCHEMA_LIMITS.maxBudgetTwd, Math.max(0, Math.round(budgetTwd) || 0));
  const path = `sharedTrips/${SHARED_TRIP_ID}/meta/settings`;
  const ref = doc(db, 'sharedTrips', SHARED_TRIP_ID, 'meta', 'settings');
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        tripId: SHARED_TRIP_ID,
        budgetTwd: safeBudget,
        extraMemberEmails: isOwner ? currentExtraEmails.slice(0, 5) : [],
        updatedByUid: uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        budgetTwd: safeBudget,
        updatedByUid: uid,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSharedExtraMembers(
  uid: string,
  currentBudgetTwd: number,
  emails: string[]
): Promise<void> {
  const cleanEmails = Array.from(
    new Set(
      emails
        .map((e) => e.trim().toLowerCase())
        .filter((e) => e.length >= 3 && e.length <= 120 && e.includes('@'))
    )
  ).slice(0, 5);
  const path = `sharedTrips/${SHARED_TRIP_ID}/meta/settings`;
  const ref = doc(db, 'sharedTrips', SHARED_TRIP_ID, 'meta', 'settings');
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        tripId: SHARED_TRIP_ID,
        budgetTwd: Math.min(SCHEMA_LIMITS.maxBudgetTwd, Math.max(0, Math.round(currentBudgetTwd) || 0)),
        extraMemberEmails: cleanEmails,
        updatedByUid: uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        extraMemberEmails: cleanEmails,
        updatedByUid: uid,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function mergeExpensesToShared(
  uid: string,
  email: string,
  localExpenses: TripExpenseItem[],
  localBudgetTwd: number,
  onlyIfSharedEmpty = false
): Promise<{ uploaded: boolean; mergedCount: number }> {
  const path = `sharedTrips/${SHARED_TRIP_ID}/expenses`;
  try {
    const existingSnap = await getDocs(
      query(collection(db, path), where('tripId', '==', SHARED_TRIP_ID), limit(300))
    );
    if (onlyIfSharedEmpty && !existingSnap.empty) {
      return { uploaded: false, mergedCount: 0 };
    }
    const existingIds = new Set(existingSnap.docs.map((d) => d.id));
    const batch = writeBatch(db);
    let mergedCount = 0;

    for (const exp of localExpenses.slice(0, 150)) {
      const safeId = sanitizeExpenseId(exp.id);
      if (existingIds.has(safeId)) continue;
      const payload = buildSharedExpensePayload(uid, email, exp);
      batch.set(doc(db, 'sharedTrips', SHARED_TRIP_ID, 'expenses', safeId), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      mergedCount += 1;
    }

    const settingsRef = doc(db, 'sharedTrips', SHARED_TRIP_ID, 'meta', 'settings');
    const settingsSnap = await getDoc(settingsRef);
    if (!settingsSnap.exists() && localBudgetTwd > 0) {
      batch.set(settingsRef, {
        tripId: SHARED_TRIP_ID,
        budgetTwd: Math.min(SCHEMA_LIMITS.maxBudgetTwd, Math.round(localBudgetTwd)),
        extraMemberEmails: [],
        updatedByUid: uid,
        updatedAt: serverTimestamp(),
      });
      mergedCount += 1;
    }

    if (mergedCount === 0) {
      return { uploaded: false, mergedCount: 0 };
    }

    await batch.commit();
    return { uploaded: true, mergedCount };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

