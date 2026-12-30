import type { CityCode } from '../data/itineraryData';

export interface DailyForecast {
  minC: number;
  maxC: number;
  precipProb: number;
  weatherCode: number;
  sunset: string; // HH:mm local city time
}

export interface CityWeather {
  city: CityCode;
  currentTempC: number;
  currentCode: number;
  daily: Record<string, DailyForecast>;
}

export interface WeatherBundle {
  uk: CityWeather | null;
  fr: CityWeather | null;
  fetchedAt: number;
}

const WEATHER_LS_KEY = 'uk_fr_2027_weather_v1';
const WEATHER_TTL_MS = 30 * 60 * 1000; // 30 minutes

const CITY_COORDS: Record<CityCode, { lat: number; lng: number; tz: string; name: string }> = {
  uk: { lat: 51.5074, lng: -0.1278, tz: 'Europe/London', name: '倫敦' },
  fr: { lat: 48.8566, lng: 2.3522, tz: 'Europe/Paris', name: '巴黎' },
};

export const SEASONAL_REF: Record<CityCode, { range: string; note: string }> = {
  uk: { range: '11–18°C', note: '9 月底秋涼多變' },
  fr: { range: '11–19°C', note: '早晚偏涼微風' },
};

export function describeWeatherCode(code: number): {
  label: string;
  kind: 'sun' | 'cloud' | 'rain' | 'storm' | 'snow';
} {
  if (code === 0) return { label: '晴朗', kind: 'sun' };
  if (code <= 2) return { label: '多雲', kind: 'cloud' };
  if (code === 3) return { label: '陰天', kind: 'cloud' };
  if (code === 45 || code === 48) return { label: '起霧', kind: 'cloud' };
  if (code >= 51 && code <= 57) return { label: '毛雨', kind: 'rain' };
  if (code >= 61 && code <= 67) return { label: '有雨', kind: 'rain' };
  if (code >= 71 && code <= 77) return { label: '降雪', kind: 'snow' };
  if (code >= 80 && code <= 82) return { label: '陣雨', kind: 'rain' };
  if (code >= 85 && code <= 86) return { label: '陣雪', kind: 'snow' };
  if (code >= 95) return { label: '雷雨', kind: 'storm' };
  return { label: '多雲', kind: 'cloud' };
}

/**
 * Pure offline solar sunset calculation (NOAA approximation) so sunset times
 * for Sep–Oct 2027 are accurate even before the 16-day forecast window opens.
 */
export function estimateSunsetLocal(city: CityCode, isoDate: string): string {
  const { lat, lng } = CITY_COORDS[city];
  const [y, m, d] = isoDate.split('-').map(Number);
  const target = new Date(Date.UTC(y, m - 1, d));
  const startOfYear = new Date(Date.UTC(y, 0, 1));
  const dayOfYear = Math.floor((target.getTime() - startOfYear.getTime()) / 86400000) + 1;

  // Fractional year & solar equation
  const rad = Math.PI / 180;
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1);
  const eqtime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const latRad = lat * rad;
  const cosHa =
    Math.cos(90.833 * rad) / (Math.cos(latRad) * Math.cos(decl)) -
    Math.tan(latRad) * Math.tan(decl);
  const clamped = Math.max(-1, Math.min(1, cosHa));
  const haDeg = Math.acos(clamped) / rad;

  // Sunset in UTC minutes from midnight
  const sunsetUtcMin = 720 - 4 * (lng - haDeg) - eqtime;

  // London is BST (UTC+1) and Paris is CEST (UTC+2) throughout late Sep – mid Oct
  const utcOffsetMin = city === 'uk' ? 60 : 120;
  const localMin = Math.round(((sunsetUtcMin + utcOffsetMin) % 1440 + 1440) % 1440);
  const hh = String(Math.floor(localMin / 60)).padStart(2, '0');
  const mm = String(localMin % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function readCachedWeather(): WeatherBundle | null {
  try {
    const raw = localStorage.getItem(WEATHER_LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as WeatherBundle;
  } catch {
    return null;
  }
}

async function fetchCityWeather(city: CityCode): Promise<CityWeather | null> {
  const { lat, lng, tz } = CITY_COORDS[city];
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    `&current=temperature_2m,weather_code` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunset` +
    `&timezone=${encodeURIComponent(tz)}&forecast_days=16`;

  const res = await fetch(url);
  if (!res.ok) return null;
  const data = (await res.json()) as {
    current?: { temperature_2m?: number; weather_code?: number };
    daily?: {
      time?: string[];
      weather_code?: number[];
      temperature_2m_max?: number[];
      temperature_2m_min?: number[];
      precipitation_probability_max?: (number | null)[];
      sunset?: string[];
    };
  };

  if (!data.current || typeof data.current.temperature_2m !== 'number') return null;

  const daily: Record<string, DailyForecast> = {};
  const times = data.daily?.time ?? [];
  times.forEach((iso, i) => {
    const rawSunset = data.daily?.sunset?.[i] ?? '';
    const sunsetHm = rawSunset.includes('T') ? rawSunset.split('T')[1].slice(0, 5) : '';
    daily[iso] = {
      minC: Math.round(data.daily?.temperature_2m_min?.[i] ?? 0),
      maxC: Math.round(data.daily?.temperature_2m_max?.[i] ?? 0),
      precipProb: Math.round(data.daily?.precipitation_probability_max?.[i] ?? 0),
      weatherCode: data.daily?.weather_code?.[i] ?? 0,
      sunset: sunsetHm || estimateSunsetLocal(city, iso),
    };
  });

  return {
    city,
    currentTempC: Math.round(data.current.temperature_2m),
    currentCode: data.current.weather_code ?? 0,
    daily,
  };
}

export async function loadWeatherBundle(force = false): Promise<WeatherBundle | null> {
  const cached = readCachedWeather();
  if (!force && cached && Date.now() - cached.fetchedAt < WEATHER_TTL_MS && cached.uk && cached.fr) {
    return cached;
  }

  try {
    const [uk, fr] = await Promise.all([fetchCityWeather('uk'), fetchCityWeather('fr')]);
    if (!uk && !fr) return cached;
    const bundle: WeatherBundle = {
      uk: uk ?? cached?.uk ?? null,
      fr: fr ?? cached?.fr ?? null,
      fetchedAt: Date.now(),
    };
    try {
      localStorage.setItem(WEATHER_LS_KEY, JSON.stringify(bundle));
    } catch {
      // ignore quota error
    }
    return bundle;
  } catch {
    return cached;
  }
}
