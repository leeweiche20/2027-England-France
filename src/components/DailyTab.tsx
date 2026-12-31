import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudRain,
  Copy,
  ExternalLink,
  Footprints,
  MapPin,
  RotateCcw,
  Sun,
  Sunset,
  TrainFront,
  Utensils,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import { itineraryData, pocketData, type PocketCategory } from '../data/itineraryData';
import { findSpotGuide, type SpotGuide } from '../data/spotGuides';
import {
  describeWeatherCode,
  estimateSunsetLocal,
  SEASONAL_REF,
  type WeatherBundle,
} from '../services/weather';
import { estimateStopLeg, type DistanceEstimate } from '../utils/distance';
import { getTodayStopStatuses } from '../utils/tripTime';
import { LeafletMap, type MapPin as LeafletPin } from './LeafletMap';
import { SpotGuideDrawer } from './SpotGuideDrawer';

interface DailyTabProps {
  currentDay: number;
  todayTripDay: number | null;
  now: Date;
  weather: WeatherBundle | null;
  dayExpenseTwd: number;
  onSelectDay: (day: number) => void;
  focusEventIndex?: number | null;
  onClearFocusEvent: () => void;
  visitedStops: Record<string, boolean>;
  onToggleVisited: (stopKey: string) => void;
  favoritePocketIds: Record<string, boolean>;
  onOpenPocket: (cat: PocketCategory) => void;
  onOpenExpenses: (day: number) => void;
  onNotify: (msg: string) => void;
}

function buildGoogleMapsRouteUrl(stops: { lat: number; lng: number }[]): string {
  if (!stops.length) return '#';
  const pts = stops.map((s) => `${s.lat},${s.lng}`);
  if (pts.length === 1) return `https://www.google.com/maps/search/?api=1&query=${pts[0]}`;
  let url = `https://www.google.com/maps/dir/?api=1&origin=${pts[0]}&destination=${pts[pts.length - 1]}&travelmode=transit`;
  if (pts.length > 2) {
    url += `&waypoints=${encodeURIComponent(pts.slice(1, -1).join('|'))}`;
  }
  return url;
}

function buildSingleStopUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

function buildGoogleMapsPlaceUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function DailyTab({
  currentDay,
  todayTripDay,
  now,
  weather,
  dayExpenseTwd,
  onSelectDay,
  focusEventIndex,
  onClearFocusEvent,
  visitedStops,
  onToggleVisited,
  favoritePocketIds,
  onOpenPocket,
  onOpenExpenses,
  onNotify,
}: DailyTabProps) {
  const [activeEventIdx, setActiveEventIdx] = useState<number | null>(null);
  const [mobileView, setMobileView] = useState<'timeline' | 'map'>('timeline');
  const [notesOpen, setNotesOpen] = useState(false);
  const [nearbyOpen, setNearbyOpen] = useState(false);
  const [mapResetSignal, setMapResetSignal] = useState(0);
  const [activeGuide, setActiveGuide] = useState<SpotGuide | null>(null);

  const railRef = useRef<HTMLDivElement | null>(null);
  const notesRef = useRef<HTMLDivElement | null>(null);
  const eventRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const lastAutoFocusRef = useRef<string | null>(null);

  const day = useMemo(
    () => itineraryData.find((d) => d.day === currentDay) ?? itineraryData[0],
    [currentDay]
  );

  const isViewingToday = todayTripDay !== null && day.day === todayTripDay;

  const liveSchedule = useMemo(() => {
    if (!isViewingToday) {
      return {
        statusByIdx: new Map<number, 'done' | 'active' | 'next'>(),
        focusIdx: null as number | null,
        focusKind: null as 'active' | 'next' | null,
      };
    }
    return getTodayStopStatuses(day.events, now);
  }, [day.events, isViewingToday, now]);

  const mapPins = useMemo<LeafletPin[]>(() => {
    let order = 0;
    return day.events
      .map((ev, idx) => ({ ev, idx }))
      .filter(
        (x): x is { ev: typeof x.ev & { lat: number; lng: number }; idx: number } =>
          typeof x.ev.lat === 'number' && typeof x.ev.lng === 'number'
      )
      .map(({ ev, idx }) => {
        order += 1;
        return {
          id: idx,
          order,
          lat: ev.lat,
          lng: ev.lng,
          time: ev.time,
          title: ev.title,
          station: ev.station,
          note: ev.note,
          color: ev.pinColor || '#1B2028',
          visited: !!visitedStops[`d${day.day}-${idx}`],
        };
      });
  }, [day, visitedStops]);

  const pinOrderByEventIdx = useMemo(() => {
    const map = new Map<number, number>();
    mapPins.forEach((p) => map.set(p.id, p.order));
    return map;
  }, [mapPins]);

  // Compute adjacent leg distance from the previous geocoded stop to each geocoded stop
  const legBeforeEvent = useMemo(() => {
    const legs = new Map<number, DistanceEstimate>();
    let prevLat: number | null = null;
    let prevLng: number | null = null;

    day.events.forEach((ev, idx) => {
      if (typeof ev.lat === 'number' && typeof ev.lng === 'number') {
        if (prevLat !== null && prevLng !== null) {
          const est = estimateStopLeg(prevLat, prevLng, ev.lat, ev.lng);
          if (est) legs.set(idx, est);
        }
        prevLat = ev.lat;
        prevLng = ev.lng;
      }
    });

    return legs;
  }, [day]);

  const nearbyFood = useMemo(
    () =>
      pocketData.filter(
        (p) => p.cat !== 'attr' && !p.scheduled && p.fitDays && p.fitDays.includes(day.day)
      ),
    [day.day]
  );

  const completedCount = useMemo(
    () => day.events.filter((_, idx) => visitedStops[`d${day.day}-${idx}`]).length,
    [day, visitedStops]
  );

  useEffect(() => {
    setActiveEventIdx(null);
    setNotesOpen(false);
    setNearbyOpen(false);
    setActiveGuide(null);
    setMapResetSignal((s) => s + 1);
    lastAutoFocusRef.current = null;

    const activeBtn = railRef.current?.querySelector(
      `[data-day-btn="${currentDay}"]`
    ) as HTMLElement | null;
    activeBtn?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [currentDay]);

  useEffect(() => {
    if (typeof focusEventIndex === 'number') {
      setActiveEventIdx(focusEventIndex);
      lastAutoFocusRef.current = `explicit-${currentDay}-${focusEventIndex}`;
      setTimeout(() => {
        eventRefs.current[focusEventIndex]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
      onClearFocusEvent();
    }
  }, [focusEventIndex, currentDay, onClearFocusEvent]);

  // Auto-expand and scroll to active/next stop when viewing today's itinerary
  useEffect(() => {
    if (!isViewingToday || typeof focusEventIndex === 'number') return;
    if (liveSchedule.focusIdx === null) return;

    const autoKey = `today-${day.day}-${liveSchedule.focusIdx}-${liveSchedule.focusKind}`;
    if (lastAutoFocusRef.current === autoKey) return;
    if (lastAutoFocusRef.current?.startsWith(`explicit-${day.day}-`)) return;

    lastAutoFocusRef.current = autoKey;
    setActiveEventIdx(liveSchedule.focusIdx);

    const t = window.setTimeout(() => {
      eventRefs.current[liveSchedule.focusIdx!]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 180);
    return () => window.clearTimeout(t);
  }, [isViewingToday, day.day, focusEventIndex, liveSchedule.focusIdx, liveSchedule.focusKind]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowLeft' && currentDay > 1) {
        onSelectDay(currentDay - 1);
      } else if (e.key === 'ArrowRight' && currentDay < 15) {
        onSelectDay(currentDay + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentDay, onSelectDay]);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify(`已複製：${text.slice(0, 26)}${text.length > 26 ? '…' : ''}`);
    } catch {
      onNotify('瀏覽器未允許剪貼簿存取');
    }
  };

  const handlePinClickFromMap = (eventIdx: number) => {
    setActiveEventIdx(eventIdx);
    eventRefs.current[eventIdx]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const fullRouteUrl = buildGoogleMapsRouteUrl(mapPins);

  const subtleAccentDot = (type: string) => {
    switch (type) {
      case 'run':
        return 'bg-forest';
      case 'meal':
      case 'coffee':
        return 'bg-brass';
      case 'show':
        return 'bg-paris';
      default:
        return 'bg-london';
    }
  };

  return (
    <div className="space-y-5 animate-panel">
      {/* Compact Single-Line Day Scroller */}
      <div className="rounded-xl border border-rule bg-surface p-1.5 no-print">
        <div ref={railRef} className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {itineraryData.map((d) => {
            const isSelected = d.day === currentDay;
            const isToday = d.day === todayTripDay;
            return (
              <button
                key={d.day}
                type="button"
                data-day-btn={d.day}
                aria-label={isToday ? `Day ${d.day}（今日）` : `Day ${d.day}`}
                onClick={() => onSelectDay(d.day)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 font-data text-xs transition-colors whitespace-nowrap tabular-nums ${
                  isSelected
                    ? 'bg-ink font-semibold text-white'
                    : isToday
                    ? 'bg-brass-soft font-semibold text-brass hover:bg-brass/20'
                    : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                }`}
              >
                <span className={isSelected ? 'text-[#e8d5b2]' : isToday ? 'text-brass' : 'text-ink-muted'}>
                  D{d.day}
                </span>
                <span>{d.date.split('（')[0]}</span>
                {isToday && (
                  <span
                    className={`font-sans text-[10px] font-semibold ${
                      isSelected ? 'text-[#e8d5b2]' : 'text-brass'
                    }`}
                  >
                    今日
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Minimal Day Header */}
      <div className="flex flex-col gap-3 border-b border-rule pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-ink-muted">
            <span className={`font-semibold ${day.city === 'uk' ? 'text-london' : 'text-paris'}`}>
              {day.city === 'uk' ? '倫敦' : '巴黎'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-data tabular-nums">
              Day {day.day} · {day.date}
            </span>
            {isViewingToday && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-brass">今日</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{day.paceLabel}</span>
            {completedCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-data text-forest tabular-nums">
                  已走 {completedCount}/{day.events.length}
                </span>
              </>
            )}
          </div>
          <h1 className="mt-1 font-editorial text-2xl font-semibold leading-snug text-ink [text-wrap:balance] md:text-[26px]">
            {day.theme}
          </h1>

          {/* Compact Weather & Sunset Line */}
          {(() => {
            const cityWeather = weather?.[day.city] ?? null;
            const forecast = cityWeather?.daily[day.isoDate] ?? null;
            const cityName = day.city === 'uk' ? '倫敦' : '巴黎';
            const sunsetTime = forecast?.sunset || estimateSunsetLocal(day.city, day.isoDate);

            if (forecast) {
              const desc = describeWeatherCode(forecast.weatherCode);
              const showRainHint = forecast.precipProb >= 50 && !!day.rain;
              return (
                <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ink-secondary tabular-nums">
                  <span className="inline-flex items-center gap-1 font-medium text-ink">
                    {desc.kind === 'rain' || desc.kind === 'storm' ? (
                      <CloudRain className="h-3.5 w-3.5 text-london" />
                    ) : desc.kind === 'sun' ? (
                      <Sun className="h-3.5 w-3.5 text-brass" />
                    ) : (
                      <Cloud className="h-3.5 w-3.5 text-ink-muted" />
                    )}
                    {cityName}預報 · {desc.label} {forecast.minC}–{forecast.maxC}°C
                  </span>
                  <span aria-hidden="true" className="text-ink-muted">·</span>
                  <span className={showRainHint ? 'font-semibold text-london' : ''}>
                    降雨 {forecast.precipProb}%
                  </span>
                  <span aria-hidden="true" className="text-ink-muted">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Sunset className="h-3.5 w-3.5 text-brass" />
                    日落 {sunsetTime}
                  </span>
                  {showRainHint && (
                    <button
                      type="button"
                      onClick={() => {
                        setNotesOpen(true);
                        setTimeout(() => {
                          notesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }, 60);
                      }}
                      className="font-semibold text-london underline underline-offset-2 hover:text-brass"
                    >
                      看雨備
                    </button>
                  )}
                </div>
              );
            }

            const seasonal = SEASONAL_REF[day.city];
            return (
              <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ink-muted tabular-nums">
                <span>
                  同季參考 {seasonal.range}（{seasonal.note}）
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-ink-secondary">
                  <Sunset className="h-3.5 w-3.5 text-brass" />
                  預估日落 {sunsetTime}
                </span>
                {cityWeather && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      目前{cityName} {cityWeather.currentTempC}°C{' '}
                      {describeWeatherCode(cityWeather.currentCode).label}
                    </span>
                  </>
                )}
              </div>
            );
          })()}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-auto no-print">
          {todayTripDay !== null && currentDay !== todayTripDay && (
            <button
              type="button"
              onClick={() => onSelectDay(todayTripDay)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-rule bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-brass hover:text-brass whitespace-nowrap"
            >
              回到今日 (D{todayTripDay})
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpenExpenses(day.day)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-rule bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-brass hover:text-brass whitespace-nowrap tabular-nums"
          >
            <Wallet className="h-3.5 w-3.5 text-brass" />
            {dayExpenseTwd > 0 ? `NT$ ${dayExpenseTwd.toLocaleString('en-US')}` : '記帳'}
          </button>
          <a
            href={fullRouteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border border-brass bg-brass-soft px-3.5 py-1.5 text-xs font-semibold text-brass transition-colors hover:bg-brass hover:text-white whitespace-nowrap"
          >
            整日路線導航
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Mobile View Switcher */}
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-surface-muted p-1 lg:hidden no-print">
        <button
          type="button"
          onClick={() => setMobileView('timeline')}
          className={`min-h-[40px] rounded-md text-xs font-semibold transition-colors ${
            mobileView === 'timeline' ? 'bg-surface text-ink shadow-xs' : 'text-ink-secondary'
          }`}
        >
          時間軸（{day.events.length}）
        </button>
        <button
          type="button"
          onClick={() => setMobileView('map')}
          className={`min-h-[40px] rounded-md text-xs font-semibold transition-colors ${
            mobileView === 'map' ? 'bg-surface text-ink shadow-xs' : 'text-ink-secondary'
          }`}
        >
          地圖（{mapPins.length} 站）
        </button>
      </div>

      {/* Desktop Split Screen: Clean Expandable Timeline + Sticky Map */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(420px,46%)] lg:items-start">
        {/* Left: Minimal Click-to-Expand Timeline with Distance Connectors */}
        <div className={mobileView === 'map' ? 'hidden lg:block' : 'block'}>
          <div>
            {day.events.map((ev, idx) => {
              const stopKey = `d${day.day}-${idx}`;
              const isVisited = !!visitedStops[stopKey];
              const pinOrder = pinOrderByEventIdx.get(idx);
              const hasCoords = typeof ev.lat === 'number' && typeof ev.lng === 'number';
              const isExpanded = activeEventIdx === idx;
              const leg = legBeforeEvent.get(idx);
              const spotGuide = findSpotGuide(ev.title);
              const liveStatus = liveSchedule.statusByIdx.get(idx);
              const isLiveFocus = liveStatus === 'active' || liveStatus === 'next';

              return (
                <div
                  key={stopKey}
                  ref={(el) => {
                    eventRefs.current[idx] = el;
                  }}
                >
                  {/* Adjacent Stop Distance Connector */}
                  {leg && (
                    <div className="flex items-center gap-2 py-1.5 pl-6 text-[11.5px]">
                      <span
                        aria-hidden="true"
                        className="h-4 w-px bg-rule"
                      />
                      <span
                        className={`inline-flex items-center gap-1.5 tabular-nums ${
                          leg.mode === 'transit'
                            ? 'font-medium text-london'
                            : leg.mode === 'long'
                            ? 'font-medium text-brass'
                            : 'text-ink-muted'
                        }`}
                      >
                        {leg.mode === 'walk' ? (
                          <Footprints className="h-3 w-3 shrink-0" />
                        ) : (
                          <TrainFront className="h-3 w-3 shrink-0" />
                        )}
                        {leg.label}
                      </span>
                    </div>
                  )}

                  {/* Minimal Gap when no leg indicator */}
                  {!leg && idx > 0 && <div className="h-2.5" />}

                  {/* Stop Card: Compact by default, Expandable on click */}
                  <div
                    className={`rounded-xl border transition-all duration-150 print-card ${
                      liveStatus === 'active'
                        ? 'border-brass bg-brass-soft/30 ring-1 ring-brass/35 shadow-xs'
                        : liveStatus === 'next'
                        ? 'border-london bg-london-soft/30 ring-1 ring-london/30 shadow-xs'
                        : isExpanded
                        ? 'border-brass bg-surface shadow-xs'
                        : 'border-rule bg-surface hover:border-brass/60'
                    } ${isVisited ? 'opacity-60' : liveStatus === 'done' && !isExpanded ? 'opacity-70' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveEventIdx(isExpanded ? null : idx)}
                      aria-expanded={isExpanded}
                      className="flex w-full items-start gap-3 px-4 py-3.5 text-left"
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-2 h-2 w-2 shrink-0 rounded-full ${
                          liveStatus === 'active'
                            ? 'bg-brass animate-pulse'
                            : liveStatus === 'next'
                            ? 'bg-london'
                            : isVisited
                            ? 'bg-forest'
                            : subtleAccentDot(ev.type)
                        }`}
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-data text-xs font-medium text-ink-muted tabular-nums">
                            {ev.time}
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            {isLiveFocus && (
                              <span
                                className={`text-[11px] font-semibold ${
                                  liveStatus === 'active' ? 'text-brass' : 'text-london'
                                }`}
                              >
                                {liveStatus === 'active' ? '進行中' : '下一站'}
                              </span>
                            )}
                            {isVisited && (
                              <span className="text-[11px] font-medium text-forest">已走</span>
                            )}
                            {hasCoords && pinOrder && (
                              <span
                                className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 font-data text-[10.5px] font-semibold text-white ${
                                  isExpanded || isLiveFocus ? 'bg-brass' : 'bg-ink/85'
                                }`}
                              >
                                {pinOrder}
                              </span>
                            )}
                          </div>
                        </div>

                        <div
                          className={`mt-1 text-[14.5px] font-semibold leading-snug text-ink ${
                            isVisited ? 'line-through decoration-ink-muted/60' : ''
                          }`}
                        >
                          {ev.title}
                        </div>

                        {ev.station && !isExpanded && (
                          <div className="mt-0.5 truncate text-xs text-ink-muted">
                            {ev.station}
                          </div>
                        )}
                      </div>
                    </button>

                    {/* Progressive Disclosure Details */}
                    {isExpanded && (
                      <div className="border-t border-rule/80 bg-paper/55 px-4 py-3 pl-9 text-xs animate-panel">
                        <div className="flex flex-wrap items-center gap-x-2 text-ink-muted">
                          <span>{ev.tag}</span>
                          {ev.station && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-london">{ev.station}</span>
                            </>
                          )}
                        </div>

                        {ev.note && (
                          <p className="mt-1.5 leading-relaxed text-ink-secondary">{ev.note}</p>
                        )}

                        <div className="mt-3 flex flex-wrap items-center gap-2 no-print">
                          {spotGuide && (
                            <button
                              type="button"
                              onClick={() => setActiveGuide(spotGuide)}
                              className="inline-flex items-center gap-1 rounded-md border border-brass/50 bg-brass-soft px-2.5 py-1.5 font-semibold text-brass transition-colors hover:bg-brass hover:text-white"
                            >
                              {spotGuide.kind === 'food' ? (
                                <UtensilsCrossed className="h-3.5 w-3.5" />
                              ) : (
                                <BookOpen className="h-3.5 w-3.5" />
                              )}
                              {spotGuide.kind === 'food' ? '必點小抄' : '歷史小抄'}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onToggleVisited(stopKey)}
                            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 font-medium transition-colors ${
                              isVisited
                                ? 'border-forest bg-forest-soft text-forest'
                                : 'border-rule bg-surface text-ink-secondary hover:border-forest hover:text-forest'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" />
                            {isVisited ? '已造訪' : '標記已走'}
                          </button>

                          {hasCoords && ev.lat !== undefined && ev.lng !== undefined && (
                            <>
                              <a
                                href={buildSingleStopUrl(ev.lat, ev.lng)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-md border border-rule bg-surface px-2.5 py-1.5 font-medium text-ink-secondary transition-colors hover:border-brass hover:text-brass"
                              >
                                <MapPin className="h-3.5 w-3.5" />
                                單點導航
                              </a>
                              <button
                                type="button"
                                onClick={() => {
                                  if (window.innerWidth < 1024) setMobileView('map');
                                }}
                                className="inline-flex items-center gap-1 rounded-md border border-rule bg-surface px-2.5 py-1.5 font-medium text-ink-secondary lg:hidden"
                              >
                                在地圖看
                              </button>
                            </>
                          )}

                          {(ev.type === 'meal' || ev.type === 'coffee') && (
                            <a
                              href={buildGoogleMapsPlaceUrl(
                                `${ev.title} ${day.city === 'fr' ? 'Paris' : 'London'}`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-md border border-rule bg-surface px-2.5 py-1.5 font-medium text-ink-secondary transition-colors hover:border-brass hover:text-brass"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              評論／菜單
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => handleCopy(ev.title)}
                            className="inline-flex items-center gap-1 rounded-md border border-rule bg-surface px-2.5 py-1.5 font-medium text-ink-secondary transition-colors hover:border-ink hover:text-ink"
                          >
                            <Copy className="h-3.5 w-3.5" />
                            複製名稱
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Collapsible Notes & Rain Backup Drawer */}
          <div
            ref={notesRef}
            className="mt-5 overflow-hidden rounded-xl border border-rule bg-surface print-card"
          >
            <button
              type="button"
              onClick={() => setNotesOpen((v) => !v)}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-semibold text-ink transition-colors hover:bg-surface-muted/60"
            >
              <span className="inline-flex items-center gap-2">
                {day.rain && <CloudRain className="h-3.5 w-3.5 text-london" />}
                {day.rain ? '當日備註與雨天備案' : '當日備註'}
              </span>
              <ChevronDown
                className={`h-4 w-4 text-ink-muted transition-transform duration-150 ${
                  notesOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {notesOpen && (
              <div className="space-y-2 border-t border-rule bg-brass-soft/45 px-4 py-3 text-xs leading-relaxed text-ink-secondary">
                <p>{day.guide}</p>
                {day.rain && (
                  <p className="border-t border-brass/20 pt-2 text-london">
                    <strong className="font-semibold">雨備：</strong>
                    {day.rain}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Collapsible Nearby Backup Food Drawer */}
          {nearbyFood.length > 0 && (
            <div className="mt-3 overflow-hidden rounded-xl border border-rule bg-surface no-print">
              <button
                type="button"
                onClick={() => setNearbyOpen((v) => !v)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-semibold text-ink transition-colors hover:bg-surface-muted/60"
              >
                <span className="inline-flex items-center gap-2">
                  <Utensils className="h-3.5 w-3.5 text-brass" />
                  順路備選咖啡與餐廳（{nearbyFood.length}）
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-ink-muted transition-transform duration-150 ${
                    nearbyOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {nearbyOpen && (
                <div className="divide-y divide-rule border-t border-rule bg-paper/50">
                  {nearbyFood.map((f) => {
                    const isFav = !!favoritePocketIds[f.id];
                    return (
                      <div key={f.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
                        <div className="min-w-0">
                          <span className="font-semibold text-ink">
                            {f.name}
                            {isFav ? '（已收藏）' : ''}
                          </span>
                          <span className="ml-2 text-ink-muted">{f.typeLabel}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenPocket(f.cat)}
                          className="shrink-0 font-medium text-london hover:underline"
                        >
                          查看 →
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Sticky Map on Desktop */}
        <aside
          className={`lg:sticky lg:top-20 ${
            mobileView === 'timeline' ? 'hidden lg:block' : 'block'
          } no-print`}
        >
          <div className="overflow-hidden rounded-xl border border-rule bg-surface">
            <div className="flex items-center justify-between gap-2 border-b border-rule px-4 py-2.5 text-xs">
              <span className="font-semibold text-ink tabular-nums">
                路線地圖 · {mapPins.length} 站
              </span>
              <button
                type="button"
                onClick={() => {
                  setActiveEventIdx(null);
                  setMapResetSignal((s) => s + 1);
                }}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                重設視野
              </button>
            </div>
            <LeafletMap
              pins={mapPins}
              routeColor={day.city === 'uk' ? '#234E70' : '#853543'}
              runLoop={day.runLoop}
              runLoopColor="#245345"
              runLoopLabel={day.city === 'uk' ? 'Regent’s Canal 5km 示意' : 'Parc Monceau 5km 示意'}
              activePinId={activeEventIdx}
              onPinClick={handlePinClickFromMap}
              resetSignal={mapResetSignal}
              heightClass="h-[420px] lg:h-[calc(100vh-185px)] lg:min-h-[420px] lg:max-h-[620px]"
            />
          </div>
        </aside>
      </div>

      {/* Footer Prev/Next Bar */}
      <div className="flex items-center justify-between gap-3 border-t border-rule pt-5 no-print">
        <button
          type="button"
          disabled={currentDay === 1}
          onClick={() => {
            onSelectDay(currentDay - 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-rule bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-35 whitespace-nowrap"
        >
          <ChevronLeft className="h-4 w-4" />
          前一天
        </button>

        <span className="font-data text-xs text-ink-muted tabular-nums">
          D{day.day} / 15
        </span>

        <button
          type="button"
          disabled={currentDay === 15}
          onClick={() => {
            onSelectDay(currentDay + 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-rule bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-35 whitespace-nowrap"
        >
          下一天
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Responsive Bottom Sheet / Right Slide-Over Spot Guide Drawer */}
      <SpotGuideDrawer
        guide={activeGuide}
        dayLabel={`Day ${day.day} · ${day.date}`}
        mapsUrl={
          activeGuide?.kind === 'food'
            ? buildGoogleMapsPlaceUrl(
                `${activeGuide.title} ${day.city === 'fr' ? 'Paris' : 'London'}`
              )
            : undefined
        }
        onClose={() => setActiveGuide(null)}
        onNotify={onNotify}
      />
    </div>
  );
}
