import { useEffect, useRef } from 'react';
import L from 'leaflet';

export interface MapPin {
  id: number;
  order: number;
  lat: number;
  lng: number;
  time: string;
  title: string;
  station?: string;
  note?: string;
  color?: string;
  visited?: boolean;
}

interface LeafletMapProps {
  pins: MapPin[];
  routeColor?: string;
  runLoop?: [number, number][];
  runLoopColor?: string;
  runLoopLabel?: string;
  activePinId?: number | null;
  onPinClick?: (pinId: number) => void;
  resetSignal?: number;
  className?: string;
  heightClass?: string;
  markersOnly?: { lat: number; lng: number; color: string; popup: string }[];
}

export function LeafletMap({
  pins,
  routeColor = '#234E70',
  runLoop,
  runLoopColor = '#245345',
  runLoopLabel = '5km 晨跑路線示意',
  activePinId = null,
  onPinClick,
  resetSignal = 0,
  className = '',
  heightClass = 'h-[360px]',
  markersOnly,
}: LeafletMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const markerMapRef = useRef<Map<number, L.Marker>>(new Map());
  const boundsRef = useRef<L.LatLngBounds | null>(null);
  const onPinClickRef = useRef(onPinClick);

  useEffect(() => {
    onPinClickRef.current = onPinClick;
  }, [onPinClick]);

  // Initialize Leaflet map instance once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      scrollWheelZoom: false,
      zoomControl: true,
    });

    const esriStreet = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      { attribution: '&copy; Esri', maxZoom: 19 }
    );
    const esriTopo = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
      { attribution: '&copy; Esri', maxZoom: 19 }
    );
    const esriSat = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { attribution: '&copy; Esri', maxZoom: 19 }
    );
    const osmStd = L.tileLayer(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      { attribution: '&copy; OpenStreetMap', maxZoom: 19 }
    );

    esriStreet.addTo(map);
    let errCount = 0;
    let switchedFallback = false;
    esriStreet.on('tileerror', () => {
      errCount += 1;
      if (errCount >= 4 && !switchedFallback) {
        switchedFallback = true;
        map.removeLayer(esriStreet);
        osmStd.addTo(map);
      }
    });

    L.control
      .layers(
        {
          街道圖: esriStreet,
          地形綠地: esriTopo,
          衛星圖: esriSat,
          OpenStreetMap: osmStd,
        },
        undefined,
        { position: 'topright' }
      )
      .addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Re-draw markers and routes whenever data changes
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerGroupRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markerMapRef.current.clear();

    const latlngs: [number, number][] = [];

    if (runLoop && runLoop.length > 0) {
      L.polyline(runLoop, { color: runLoopColor, weight: 4.5, opacity: 0.85 })
        .addTo(layer)
        .bindPopup(`<div style="font-size:12.5px;font-weight:600;">${runLoopLabel}</div>`);
    }

    if (markersOnly && markersOnly.length > 0) {
      markersOnly.forEach((m) => {
        L.circleMarker([m.lat, m.lng], {
          radius: 7,
          color: m.color,
          weight: 2,
          fillColor: '#ffffff',
          fillOpacity: 1,
        })
          .addTo(layer)
          .bindPopup(`<div style="font-size:12.5px;">${m.popup}</div>`);
        latlngs.push([m.lat, m.lng]);
      });
    }

    pins.forEach((pin) => {
      const isActive = pin.id === activePinId;
      const icon = L.divIcon({
        className: '',
        html: `<div class="itinerary-pin ${isActive ? 'is-active' : ''} ${pin.visited ? 'is-visited' : ''}" style="background:${pin.color || '#1B2028'};">${pin.visited ? '✓' : pin.order}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -14],
      });

      const popupHtml = `
        <div style="font-size:12.5px;line-height:1.5;min-width:170px;color:#1B2028;">
          <div style="font-family:JetBrains Mono,monospace;font-size:11px;color:#6E7684;">第 ${pin.order} 站 · ${pin.time}</div>
          <div style="font-weight:700;margin-top:2px;">${pin.title}</div>
          ${pin.station ? `<div style="color:#234E70;font-size:11.5px;margin-top:3px;">${pin.station}</div>` : ''}
          ${pin.note ? `<div style="color:#6E7684;font-size:11.5px;margin-top:2px;">${pin.note}</div>` : ''}
        </div>
      `;

      const marker = L.marker([pin.lat, pin.lng], { icon })
        .addTo(layer)
        .bindPopup(popupHtml);

      marker.on('click', () => {
        onPinClickRef.current?.(pin.id);
      });

      markerMapRef.current.set(pin.id, marker);
      latlngs.push([pin.lat, pin.lng]);
    });

    if (latlngs.length > 1 && !markersOnly) {
      L.polyline(latlngs, {
        color: routeColor,
        weight: 3,
        opacity: 0.78,
        dashArray: '6, 7',
      }).addTo(layer);
    }

    const allBoundsPts: [number, number][] = [...latlngs];
    if (runLoop && runLoop.length > 0) {
      allBoundsPts.push(...runLoop);
    }

    if (allBoundsPts.length > 0) {
      const bounds = L.latLngBounds(allBoundsPts);
      boundsRef.current = bounds;
      map.invalidateSize();
      if (allBoundsPts.length === 1) {
        map.setView(allBoundsPts[0], 14);
      } else {
        map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 });
      }
    }
  }, [pins, routeColor, runLoop, runLoopColor, runLoopLabel, markersOnly, resetSignal]);

  // Smoothly update active pin styling and fly to it
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    pins.forEach((pin) => {
      const marker = markerMapRef.current.get(pin.id);
      if (!marker) return;
      const isActive = pin.id === activePinId;
      marker.setIcon(
        L.divIcon({
          className: '',
          html: `<div class="itinerary-pin ${isActive ? 'is-active' : ''} ${pin.visited ? 'is-visited' : ''}" style="background:${pin.color || '#1B2028'};">${pin.visited ? '✓' : pin.order}</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
          popupAnchor: [0, -14],
        })
      );
      if (isActive) {
        marker.setZIndexOffset(500);
        map.setView([pin.lat, pin.lng], Math.max(map.getZoom(), 15), { animate: true, duration: 0.35 });
        marker.openPopup();
      } else {
        marker.setZIndexOffset(0);
      }
    });
  }, [activePinId, pins]);

  return (
    <div
      ref={containerRef}
      className={`w-full bg-surface-muted ${heightClass} ${className}`}
      aria-label="路線地圖"
    />
  );
}
