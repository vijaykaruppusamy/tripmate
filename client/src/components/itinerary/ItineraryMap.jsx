import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin } from 'lucide-react';

const DAY_COLORS = ['#D95D39', '#1E6B7B', '#C48322', '#6D4C41', '#2E7D32'];

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function createPinIcon(label, bgColor, isFocused = false) {
  const ring = isFocused ? 'box-shadow:0 0 0 4px rgba(217,93,57,0.35),0 4px 12px rgba(0,0,0,0.35);transform:scale(1.12);' : 'box-shadow:0 3px 10px rgba(0,0,0,0.3);';
  return L.divIcon({
    className: 'tripmate-map-pin',
    html: `<div style="width:28px;height:28px;border-radius:9999px;background:${bgColor};color:#fff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px solid #fff;${ring}">${escapeHtml(label)}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

export function ItineraryMap({ destination, days = [], selectedStay, focusedSpotTitle }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);
  const [selectedDayFilter, setSelectedDayFilter] = useState('all');

  const visibleDays = useMemo(() => {
    if (selectedDayFilter === 'all') return days;
    return days.filter((d) => String(d.dayNumber) === String(selectedDayFilter));
  }, [days, selectedDayFilter]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter = [
      destination?.coordinates?.lat ?? 10.0889,
      destination?.coordinates?.lng ?? 77.0595,
    ];

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: 12,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();
    const boundsPoints = [];
    let focusedMarker = null;

    if (selectedStay?.coordinates?.lat && selectedStay?.coordinates?.lng) {
      const stayCoords = [selectedStay.coordinates.lat, selectedStay.coordinates.lng];
      boundsPoints.push(stayCoords);
      const stayMarker = L.marker(stayCoords, {
        icon: createPinIcon('H', '#1F1A17'),
      }).bindPopup(
        `<strong>Stay: ${escapeHtml(selectedStay.name)}</strong><br/>₹${Number(
          selectedStay.pricePerNight
        ).toLocaleString('en-IN')}/night`
      );
      stayMarker.addTo(layerGroup);
    }

    visibleDays.forEach((day) => {
      const color = DAY_COLORS[(day.dayNumber - 1) % DAY_COLORS.length];
      const dayCoords = [];

      (day.items || []).forEach((item, idx) => {
        if (!item.coordinates?.lat || !item.coordinates?.lng) return;
        const point = [item.coordinates.lat, item.coordinates.lng];
        dayCoords.push(point);
        boundsPoints.push(point);

        const isFocused = focusedSpotTitle && item.title === focusedSpotTitle;
        const marker = L.marker(point, {
          icon: createPinIcon(`D${day.dayNumber}`, color, isFocused),
        }).bindPopup(
          `<strong>${escapeHtml(item.title)}</strong><br/>Day ${day.dayNumber} · ${escapeHtml(
            item.startTime || ''
          )} (${escapeHtml(item.timeSlot || '')})<br/>${
            item.entryFee > 0 ? `Entry: ₹${item.entryFee}` : 'Free entry'
          }`
        );

        marker.addTo(layerGroup);
        if (isFocused) {
          focusedMarker = { marker, point };
        }
        if (idx === 0 && !focusedMarker) {
          // keep reference if needed
        }
      });

      if (dayCoords.length > 1) {
        L.polyline(dayCoords, {
          color,
          weight: 3,
          opacity: 0.75,
          dashArray: '6 6',
        }).addTo(layerGroup);
      }
    });

    if (focusedMarker) {
      map.setView(focusedMarker.point, 14, { animate: true });
      focusedMarker.marker.openPopup();
    } else if (boundsPoints.length > 1) {
      map.fitBounds(boundsPoints, { padding: [36, 36], maxZoom: 14 });
    } else if (boundsPoints.length === 1) {
      map.setView(boundsPoints[0], 13);
    } else if (destination?.coordinates?.lat && destination?.coordinates?.lng) {
      map.setView([destination.coordinates.lat, destination.coordinates.lng], 12);
    }
  }, [destination, visibleDays, selectedStay, focusedSpotTitle]);

  return (
    <section
      aria-label="Interactive OpenStreetMap route map"
      className="overflow-hidden rounded-2xl border border-sand-200 bg-white dark:border-obsidian-800 dark:bg-obsidian-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand-100 px-4 py-3 dark:border-obsidian-800">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink-900 dark:text-sand-100">
          <MapPin className="h-4 w-4 text-terracotta-600 dark:text-terracotta-500" aria-hidden="true" />
          <span>Route Map · OpenStreetMap</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedDayFilter('all')}
            aria-pressed={selectedDayFilter === 'all'}
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              selectedDayFilter === 'all'
                ? 'bg-ink-900 text-sand-50 dark:bg-sand-100 dark:text-obsidian-950'
                : 'bg-sand-100 text-ink-700 dark:bg-obsidian-800 dark:text-sand-300'
            }`}
          >
            All Days
          </button>
          {days.map((day) => (
            <button
              key={day.dayNumber}
              type="button"
              onClick={() => setSelectedDayFilter(String(day.dayNumber))}
              aria-pressed={String(selectedDayFilter) === String(day.dayNumber)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                String(selectedDayFilter) === String(day.dayNumber)
                  ? 'bg-terracotta-600 text-white dark:bg-terracotta-500 dark:text-obsidian-950'
                  : 'bg-sand-100 text-ink-700 dark:bg-obsidian-800 dark:text-sand-300'
              }`}
            >
              Day {day.dayNumber}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={containerRef}
        className="h-72 w-full sm:h-80"
        aria-label={`Map showing spots and stay in ${destination?.name || 'destination'}`}
      />
    </section>
  );
}
