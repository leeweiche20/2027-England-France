export interface DistanceEstimate {
  meters: number;
  label: string;
  mode: 'walk' | 'transit' | 'long';
}

const EARTH_RADIUS_M = 6371000;
const ROAD_DETOUR_FACTOR = 1.25;
const WALK_SPEED_M_PER_MIN = 78; // ~4.7 km/h relaxed sightseeing pace

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Estimates realistic street distance and transport cue between two lat/lng coordinates.
 * Uses haversine great-circle distance multiplied by a 1.25x urban detour factor.
 */
export function estimateStopLeg(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): DistanceEstimate | null {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const estimatedMeters = EARTH_RADIUS_M * c * ROAD_DETOUR_FACTOR;

  // Skip negligible distance (same building / spot)
  if (estimatedMeters < 40) return null;

  const formatDist = (m: number): string => {
    if (m < 1000) return `${Math.round(m / 10) * 10} m`;
    if (m < 10000) return `${(m / 1000).toFixed(1)} km`;
    return `${Math.round(m / 1000)} km`;
  };

  const distText = formatDist(estimatedMeters);

  if (estimatedMeters <= 1500) {
    const mins = Math.max(1, Math.round(estimatedMeters / WALK_SPEED_M_PER_MIN));
    return {
      meters: estimatedMeters,
      label: `約 ${distText} · 步行 ${mins} 分`,
      mode: 'walk',
    };
  }

  if (estimatedMeters <= 12000) {
    return {
      meters: estimatedMeters,
      label: `約 ${distText} · 建議搭車`,
      mode: 'transit',
    };
  }

  return {
    meters: estimatedMeters,
    label: `約 ${distText} · 長程移動`,
    mode: 'long',
  };
}
