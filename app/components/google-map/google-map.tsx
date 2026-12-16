'use client';

import { useEffect, useState } from 'react';
import Map, { Marker, NavigationControl } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { ExternalLink, MapPin } from 'lucide-react';

type Props = {
  lat?: number | string | null;
  lng?: number | string | null;
  zoom?: number;
  venue?: string;
  mapUrl?: string | null;
};

function isValidCoordinate(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180 &&
    !(lat === 0 && lng === 0)
  );
}

function supportsWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export default function LocationMap({
  lat,
  lng,
  zoom = 14,
  venue,
  mapUrl,
}: Props) {
  const parsedLat = lat !== undefined && lat !== null && lat !== '' ? Number(lat) : NaN;
  const parsedLng = lng !== undefined && lng !== null && lng !== '' ? Number(lng) : NaN;
  const hasCoords = isValidCoordinate(parsedLat, parsedLng);

  const [useIframeFallback, setUseIframeFallback] = useState(false);

  useEffect(() => {
    if (!supportsWebGL()) {
      setUseIframeFallback(true);
    }
  }, []);

  if (!hasCoords && !venue) {
    return null;
  }

  const externalMapHref =
    mapUrl && (mapUrl.startsWith('http://') || mapUrl.startsWith('https://'))
      ? mapUrl
      : hasCoords
      ? `https://www.google.com/maps?q=${parsedLat},${parsedLng}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue || '')}`;

  const embedQuery = hasCoords
    ? `${parsedLat},${parsedLng}`
    : encodeURIComponent(venue || '');
  const iframeSrc = `https://www.google.com/maps?q=${embedQuery}&z=${zoom}&output=embed`;

  return (
    <div className="space-y-2">
      <div className="relative w-full h-[360px] sm:h-[400px] overflow-hidden rounded-2xl bg-[#18181c] shadow-[0_18px_50px_rgba(0,0,0,0.45)]">
        {hasCoords && !useIframeFallback ? (
          <Map
            key={`${parsedLat}-${parsedLng}`}
            initialViewState={{
              latitude: parsedLat,
              longitude: parsedLng,
              zoom,
            }}
            mapStyle="https://tiles.openfreemap.org/styles/liberty"
            style={{
              width: '100%',
              height: '100%',
            }}
            onError={() => setUseIframeFallback(true)}
          >
            <NavigationControl position="top-right" />

            <Marker
              latitude={parsedLat}
              longitude={parsedLng}
              anchor="bottom"
            >
              <div className="relative flex items-center justify-center" title={venue || 'Event location'}>
                <div className="absolute h-10 w-10 rounded-full bg-blue-500/20 animate-ping" />
                <div className="relative flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-white bg-blue-600 shadow-xl">
                  <div className="h-2.5 w-2.5 rounded-full bg-white" />
                </div>
              </div>
            </Marker>
          </Map>
        ) : (
          <iframe
            title={venue ? `Map of ${venue}` : 'Event location map'}
            src={iframeSrc}
            width="100%"
            height="100%"
            loading="lazy"
            className="border-0 w-full h-full"
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-zinc-400 px-1">
        {venue ? (
          <span className="flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-zinc-400" />
            <span className="truncate">{venue}</span>
          </span>
        ) : (
          <span />
        )}
        <a
          href={externalMapHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-zinc-300 hover:text-white underline underline-offset-4 shrink-0"
        >
          <span>Open in Maps</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}
