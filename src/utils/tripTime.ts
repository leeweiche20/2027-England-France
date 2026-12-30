import { itineraryData, type ItineraryEvent } from '../data/itineraryData';

export type StopLiveStatus = 'done' | 'active' | 'next';

/**
 * Returns local calendar date string YYYY-MM-DD based on device timezone.
 */
export function getLocalIsoDate(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns trip day number (1..15) if the device's local date falls within
 * 2027-09-25 through 2027-10-09; otherwise returns null.
 */
export function getTripDayNumber(now: Date = new Date()): number | null {
  const todayIso = getLocalIsoDate(now);
  const match = itineraryData.find((d) => d.isoDate === todayIso);
  return match ? match.day : null;
}

/**
 * Parses explicit time range strings such as "09:00–12:00", "約 11:00–11:45",
 * or "15:50 後～21:55" into minute offsets from midnight.
 */
export function parseEventTimeRange(timeStr: string): { startMin: number; endMin: number } | null {
  const matches = [...timeStr.matchAll(/(\d{1,2}):(\d{2})/g)];
  if (matches.length < 2) return null;

  const startMin = Number(matches[0][1]) * 60 + Number(matches[0][2]);
  const endMin = Number(matches[1][1]) * 60 + Number(matches[1][2]);

  if (Number.isNaN(startMin) || Number.isNaN(endMin) || endMin <= startMin) {
    return null;
  }

  return { startMin, endMin };
}

/**
 * Evaluates each stop on today's itinerary against the current device time.
 * Highlights the active stop if one is in progress; otherwise highlights the next upcoming stop.
 */
export function getTodayStopStatuses(
  events: ItineraryEvent[],
  now: Date = new Date()
): { statusByIdx: Map<number, StopLiveStatus>; focusIdx: number | null; focusKind: 'active' | 'next' | null } {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const statusByIdx = new Map<number, StopLiveStatus>();
  let activeIdx: number | null = null;
  let nextIdx: number | null = null;
  let earliestNextStart = Infinity;

  events.forEach((ev, idx) => {
    const range = parseEventTimeRange(ev.time);
    if (!range) return;

    if (nowMin >= range.endMin) {
      statusByIdx.set(idx, 'done');
    } else if (nowMin >= range.startMin && nowMin < range.endMin) {
      if (activeIdx === null) {
        activeIdx = idx;
      }
      statusByIdx.set(idx, 'active');
    } else if (range.startMin > nowMin && range.startMin < earliestNextStart) {
      earliestNextStart = range.startMin;
      nextIdx = idx;
    }
  });

  if (activeIdx !== null) {
    return { statusByIdx, focusIdx: activeIdx, focusKind: 'active' };
  }

  if (nextIdx !== null) {
    statusByIdx.set(nextIdx, 'next');
    return { statusByIdx, focusIdx: nextIdx, focusKind: 'next' };
  }

  return { statusByIdx, focusIdx: null, focusKind: null };
}
