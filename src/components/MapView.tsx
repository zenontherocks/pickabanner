import { useState } from 'react';
import { MapContainer, TileLayer, useMapEvents } from 'react-leaflet';
import type { Banner } from '../lib/types';
import BannerMarker from './BannerMarker';
import DemographicsLayer from './DemographicsLayer';
import { blendColors, worldByIso2, type Selection } from '../lib/demographics';

interface MapViewProps {
  banners: Banner[];
  demoMode: boolean;
  demoSelections: Selection[];
}

function spreadRadius(zoom: number) {
  return 3 / Math.pow(2, zoom - 2);
}

function spreadBanners(banners: Banner[], zoom: number): { banner: Banner; lat: number; lng: number }[] {
  const radius = spreadRadius(zoom);
  const groups = new Map<string, Banner[]>();
  for (const b of banners) {
    const key = `${b.lat},${b.lng}`;
    const group = groups.get(key) ?? [];
    group.push(b);
    groups.set(key, group);
  }
  return banners.map((b) => {
    const key = `${b.lat},${b.lng}`;
    const group = groups.get(key)!;
    if (group.length === 1) return { banner: b, lat: b.lat, lng: b.lng };
    const idx = group.indexOf(b);
    const angle = (2 * Math.PI * idx) / group.length;
    return {
      banner: b,
      lat: b.lat + radius * Math.cos(angle),
      lng: b.lng + radius * Math.sin(angle),
    };
  });
}

function Markers({ banners, demoMode, demoSelections }: {
  banners: Banner[];
  demoMode: boolean;
  demoSelections: Selection[];
}) {
  const [zoom, setZoom] = useState(2);
  useMapEvents({ zoomend: (e) => setZoom(e.target.getZoom()) });
  const spread = spreadBanners(banners, zoom);
  const activeSelections = demoSelections.filter(s => s.enabled);

  return (
    <>
      {spread.map(({ banner, lat, lng }) => {
        let colorOverride: string | undefined;
        // In demo mode, recolor country pins (cc-XX) by world demographics
        if (demoMode && banner.id.startsWith('cc-') && activeSelections.length > 0) {
          const iso2 = banner.id.slice(3);
          const data = worldByIso2[iso2];
          if (data) {
            const color = blendColors(
              data as unknown as Record<string, number | null | undefined>,
              activeSelections
            );
            colorOverride = color === '#cccccc' ? undefined : color;
          }
        }
        return (
          <BannerMarker
            key={banner.id}
            banner={banner}
            lat={lat}
            lng={lng}
            colorOverride={colorOverride}
          />
        );
      })}
    </>
  );
}

export default function MapView({ banners, demoMode, demoSelections }: MapViewProps) {
  return (
    <div className="absolute inset-0 top-14">
      <MapContainer
        center={[20, 0]}
        zoom={2}
        style={{ height: '100%', width: '100%' }}
        worldCopyJump
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {demoMode && <DemographicsLayer selections={demoSelections} />}
        <Markers banners={banners} demoMode={demoMode} demoSelections={demoSelections} />
      </MapContainer>
    </div>
  );
}
