import { MapContainer, TileLayer, GeoJSON, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useEffect, useState, type ReactNode } from 'react';
import { SG_GEOJSON, MY_GEOJSON, SG_MY_BOUNDS, type LatLng } from '@future-aistorage/shared';

const facilityIcon = L.divIcon({
  className: '',
  html: `<div style="background:#7C5CFF;color:#fff;border:2px solid #fff;border-radius:50%;width:28px;height:28px;display:grid;place-items:center;box-shadow:0 4px 14px rgba(124,92,255,.45);font-size:14px">\u25A2</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

const driverIcon = L.divIcon({
  className: '',
  html: `<div style="background:#3DD9C9;color:#0c2b29;border:2px solid #fff;border-radius:50%;width:32px;height:32px;display:grid;place-items:center;box-shadow:0 4px 14px rgba(61,217,201,.55);font-size:16px">EV</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const pinIcon = L.divIcon({
  className: '',
  html: `<div style="background:#FF8A5C;color:#fff;border:2px solid #fff;border-radius:50%;width:24px;height:24px;display:grid;place-items:center;box-shadow:0 4px 14px rgba(255,138,92,.45);font-size:12px">!</div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

export interface MapMarker {
  id: string;
  position: LatLng;
  type: 'facility' | 'driver' | 'pin';
  popup?: ReactNode;
}

export interface MapQuickJump {
  id: string;
  label: string;
  centre: LatLng;
  zoom?: number;
}

export const QUICK_JUMP_PRESETS: MapQuickJump[] = [
  { id: 'sg', label: 'Singapore', centre: { lat: 1.3521, lng: 103.8198 }, zoom: 11 },
  { id: 'jb', label: 'Johor Bahru', centre: { lat: 1.4927, lng: 103.7414 }, zoom: 12 },
];

export interface MapViewProps {
  height?: number | string;
  markers?: MapMarker[];
  routes?: LatLng[][];
  fitTo?: LatLng[];
  centre?: LatLng;
  zoom?: number;
  quickJumps?: MapQuickJump[];
}

const FitBounds = ({ pts }: { pts: LatLng[] }) => {
  const map = useMap();
  useEffect(() => {
    if (pts.length === 0) return;
    const bounds = L.latLngBounds(pts.map((p) => [p.lat, p.lng]));
    map.fitBounds(bounds.pad(0.25), { animate: true });
  }, [pts, map]);
  return null;
};

/**
 * Floating "quick jump" control rendered as a Leaflet overlay in the top-right.
 * Tracks which preset is currently selected by comparing centre proximity, so
 * the active button stays highlighted until the user pans away.
 */
const QuickJumpControls = ({ jumps }: { jumps: MapQuickJump[] }) => {
  const map = useMap();
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const onMove = () => {
      const c = map.getCenter();
      const close = jumps.find(
        (j) =>
          Math.abs(c.lat - j.centre.lat) < 0.05 && Math.abs(c.lng - j.centre.lng) < 0.05,
      );
      setActiveId(close?.id ?? null);
    };
    onMove();
    map.on('moveend', onMove);
    return () => {
      map.off('moveend', onMove);
    };
  }, [map, jumps]);

  return (
    <div
      className="leaflet-top leaflet-right"
      style={{ pointerEvents: 'auto', zIndex: 500 }}
    >
      <div
        className="leaflet-control leaflet-bar"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          padding: 6,
          margin: 12,
          background: 'rgba(255,255,255,0.96)',
          backdropFilter: 'blur(8px)',
          borderRadius: 12,
          boxShadow: '0 6px 24px rgba(13,9,36,0.18)',
          border: 'none',
        }}
      >
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: 0.6,
            color: '#7C5CFF',
            textTransform: 'uppercase',
            padding: '2px 8px 0',
          }}
        >
          Jump to
        </span>
        {jumps.map((j) => {
          const active = activeId === j.id;
          return (
            <button
              key={j.id}
              type="button"
              aria-label={`Centre map on ${j.label}`}
              onClick={() => map.flyTo([j.centre.lat, j.centre.lng], j.zoom ?? 11, { duration: 0.8 })}
              style={{
                cursor: 'pointer',
                border: 'none',
                fontWeight: 600,
                fontSize: 13,
                padding: '8px 14px',
                borderRadius: 8,
                color: active ? '#fff' : '#1A1736',
                background: active ? '#7C5CFF' : '#F4F1FF',
                transition: 'background .15s, color .15s, transform .1s',
                whiteSpace: 'nowrap',
              }}
              onMouseDown={(e) => (e.currentTarget.style.transform = 'scale(0.97)')}
              onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            >
              {j.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const iconFor = (t: MapMarker['type']) =>
  t === 'driver' ? driverIcon : t === 'facility' ? facilityIcon : pinIcon;

export function MapView(props: MapViewProps) {
  const centre = props.centre ?? { lat: 1.36, lng: 103.82 };
  return (
    <MapContainer
      center={[centre.lat, centre.lng]}
      zoom={props.zoom ?? 11}
      maxBounds={SG_MY_BOUNDS}
      maxBoundsViscosity={0.9}
      style={{ height: props.height ?? 480, width: '100%', borderRadius: 16 }}
      scrollWheelZoom
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <GeoJSON data={SG_GEOJSON as never} style={{ color: '#7C5CFF', weight: 1.5, fillOpacity: 0.04 }} />
      <GeoJSON data={MY_GEOJSON as never} style={{ color: '#3DD9C9', weight: 1.5, fillOpacity: 0.04 }} />
      {(props.markers ?? []).map((m) => (
        <Marker key={m.id} position={[m.position.lat, m.position.lng]} icon={iconFor(m.type)}>
          {m.popup && <Popup>{m.popup}</Popup>}
        </Marker>
      ))}
      {(props.routes ?? []).map((r, i) => (
        <Polyline
          key={i}
          positions={r.map((p) => [p.lat, p.lng] as [number, number])}
          pathOptions={{ color: '#7C5CFF', weight: 4, opacity: 0.7 }}
        />
      ))}
      {props.fitTo && props.fitTo.length > 0 && <FitBounds pts={props.fitTo} />}
      {props.quickJumps && props.quickJumps.length > 0 && <QuickJumpControls jumps={props.quickJumps} />}
    </MapContainer>
  );
}
